import { env } from '../config/env.js';
import { createApiClient, withRetry } from '../utils/apiClient.js';

const fallbackContacts = (domain) => [
  {
    name: 'Jordan Lee',
    designation: 'Head of Growth',
    linkedinUrl: `https://www.linkedin.com/in/jordan-lee-${domain.replace(/\W/g, '-')}`
  },
  {
    name: 'Maya Patel',
    designation: 'VP Marketing',
    linkedinUrl: `https://www.linkedin.com/in/maya-patel-${domain.replace(/\W/g, '-')}`
  }
];

export const findDecisionMakers = async (domain) => {
  // Temporary fallback for internship demo.
  return fallbackContacts(domain);

  /*
  Original Prospeo integration retained below.

  if (!env.prospeoApiKey) {
    return fallbackContacts(domain);
  }

  const client = createApiClient({
    baseURL: 'https://api.prospeo.io',
    headers: {
      Authorization: `Bearer ${env.prospeoApiKey}`
    }
  });

  const response = await withRetry(
    () =>
      client.post('/company/people', {
        company_domain: domain,
        seniorities: ['founder', 'c_level', 'vp', 'head'],
        limit: 5
      }),
    { label: 'prospeo-contact-discovery' }
  );

  const people = response.data?.people || response.data?.contacts || [];

  return people
    .map((person) => ({
      name:
        person.name ||
        `${person.first_name || ''} ${person.last_name || ''}`.trim(),
      designation: person.title || person.designation,
      linkedinUrl: person.linkedin_url || person.linkedinUrl
    }))
    .filter((person) => person.name && person.linkedinUrl);
  */
};