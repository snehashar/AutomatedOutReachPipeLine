import { Company } from '../models/Company.js';
import { Contact } from '../models/Contact.js';
import { EmailLog } from '../models/EmailLog.js';
import { PipelineRun } from '../models/PipelineRun.js';
import { discoverSimilarCompanies } from './companyDiscovery.service.js';
import { findDecisionMakers } from './prospeo.service.js';
import { findVerifiedEmail } from './eazyreach.service.js';
import { sendEmail } from './brevo.service.js';
import { generatePersonalizedEmail } from '../utils/emailGenerator.js';
import { AppError } from '../middleware/error.middleware.js';

const normalizeDomain = (domain) => domain.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const updateStage = async (pipeline, currentStage, payload = {}) => {
  pipeline.currentStage = currentStage;
  pipeline.progress = payload.progress ?? pipeline.progress;
  pipeline.message = payload.message || pipeline.message;
  await pipeline.save();
};

export const startPipeline = async (inputDomain) => {
  const domain = normalizeDomain(inputDomain);
  const pipeline = await PipelineRun.create({ inputDomain: domain });

  setImmediate(async () => {
    try {
      await updateStage(pipeline, 'started', { progress: 5, message: `Pipeline started for ${domain}` });

      await updateStage(pipeline, 'company-discovery', { progress: 15, message: 'Discovering similar companies' });
      const discoveredCompanies = await discoverSimilarCompanies(domain);
      const companies = await Promise.all(
        discoveredCompanies.map((company) =>
          Company.findOneAndUpdate(
            { domain: normalizeDomain(company.domain) },
            { domain: normalizeDomain(company.domain), companyName: company.companyName },
            { upsert: true, new: true, setDefaultsOnInsert: true }
          )
        )
      );
      pipeline.companies = companies.map((company) => company._id);
      await pipeline.save();

      await updateStage(pipeline, 'contact-discovery', { progress: 35, message: 'Finding decision makers' });
      const contactDocuments = [];
      for (const company of companies) {
        const contacts = await findDecisionMakers(company.domain);
        for (const contact of contacts) {
          const contactDocument = await Contact.findOneAndUpdate(
            { linkedinUrl: contact.linkedinUrl },
            {
              companyDomain: company.domain,
              name: contact.name,
              designation: contact.designation,
              linkedinUrl: contact.linkedinUrl
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
          );
          contactDocuments.push(contactDocument);
        }
      }
      pipeline.contacts = contactDocuments.map((contact) => contact._id);
      await pipeline.save();

      await updateStage(pipeline, 'email-enrichment', { progress: 60, message: 'Finding verified work emails' });
      const enrichedContacts = [];
      for (const contact of contactDocuments) {
        const email = await findVerifiedEmail(contact.linkedinUrl);
        if (email && isValidEmail(email)) {
          contact.email = email;
          await contact.save();
          enrichedContacts.push(contact);
        }
      }

      await updateStage(pipeline, 'email-generation', { progress: 80, message: 'Generating personalized outreach emails' });
      const generatedEmails = enrichedContacts.map((contact) => {
        const company = companies.find((item) => item.domain === contact.companyDomain);
        const emailContent = generatePersonalizedEmail({
          companyName: company?.companyName || contact.companyDomain,
          companyDomain: contact.companyDomain,
          contactName: contact.name,
          designation: contact.designation
        });

        return {
          contact: contact._id,
          to: contact.email,
          ...emailContent
        };
      });

      pipeline.generatedEmails = generatedEmails;
      pipeline.status = 'review-ready';
      pipeline.currentStage = 'review-ready';
      pipeline.progress = 100;
      pipeline.message = 'Review is ready';
      await pipeline.save();
    } catch (error) {
      console.error(`Pipeline ${pipeline._id} failed: ${error.message}`);
      pipeline.status = 'failed';
      pipeline.currentStage = 'failed';
      pipeline.progress = 100;
      pipeline.message = error.message;
      pipeline.error = error.message;
      await pipeline.save();
    }
  });

  return pipeline;
};

export const getPipelineStatus = async (pipelineId) => {
  const pipeline = await PipelineRun.findById(pipelineId).select('inputDomain status currentStage progress message error createdAt updatedAt');
  if (!pipeline) {
    throw new AppError('Pipeline not found', 404);
  }
  return pipeline;
};

export const getPipelineSummary = async (pipelineId) => {
  const pipeline = await PipelineRun.findById(pipelineId)
    .populate('companies')
    .populate('contacts')
    .populate('generatedEmails.contact')
    .populate('emailLogs');

  if (!pipeline) {
    throw new AppError('Pipeline not found', 404);
  }

  return {
    pipeline,
    totals: {
      companiesFound: pipeline.companies.length,
      contactsFound: pipeline.contacts.length,
      verifiedEmailsFound: pipeline.generatedEmails.length
    }
  };
};

export const sendPipelineEmails = async (pipelineId) => {
  const pipeline = await PipelineRun.findById(pipelineId);
  if (!pipeline) {
    throw new AppError('Pipeline not found', 404);
  }

  if (pipeline.status !== 'review-ready' && pipeline.status !== 'completed') {
    throw new AppError('Pipeline is not ready for sending', 409);
  }

  pipeline.status = 'sending';
  pipeline.currentStage = 'email-sending';
  pipeline.progress = 25;
  pipeline.message = 'Sending reviewed outreach emails';
  await pipeline.save();

  const logs = [];
  for (let index = 0; index < pipeline.generatedEmails.length; index += 1) {
    const emailPayload = pipeline.generatedEmails[index];
    if (!isValidEmail(emailPayload.to)) {
      const invalid = await EmailLog.create({
        email: emailPayload.to,
        status: 'failed'
      });
      logs.push(invalid);
      continue;
    }

    const duplicate = await EmailLog.findOne({ email: emailPayload.to, status: 'success' });
    if (duplicate) {
      const skipped = await EmailLog.create({
        email: emailPayload.to,
        status: 'skipped'
      });
      logs.push(skipped);
      continue;
    }

    try {
      await sendEmail(emailPayload);
      const log = await EmailLog.create({
        email: emailPayload.to,
        status: 'success',
        sentAt: new Date()
      });
      logs.push(log);
    } catch (error) {
      const log = await EmailLog.create({
        email: emailPayload.to,
        status: 'failed',
        sentAt: new Date()
      });
      logs.push(log);
    }

    pipeline.progress = Math.min(95, 25 + Math.round(((index + 1) / pipeline.generatedEmails.length) * 70));
    pipeline.message = `Processed ${index + 1} of ${pipeline.generatedEmails.length} emails`;
    await pipeline.save();
  }

  pipeline.emailLogs = logs.map((log) => log._id);
  pipeline.status = 'completed';
  pipeline.currentStage = 'completed';
  pipeline.progress = 100;
  pipeline.message = 'Email sending completed';
  await pipeline.save();

  return {
    total: logs.length,
    successCount: logs.filter((log) => log.status === 'success').length,
    failureCount: logs.filter((log) => log.status === 'failed').length,
    skippedCount: logs.filter((log) => log.status === 'skipped').length,
    logs
  };
};
