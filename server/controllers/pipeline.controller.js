import { startPipeline, getPipelineStatus, getPipelineSummary, sendPipelineEmails } from '../services/outreach.service.js';

export const start = async (req, res, next) => {
  try {
    const pipeline = await startPipeline(req.body.domain);
    res.status(202).json({
      success: true,
      data: {
        pipelineId: pipeline._id,
        status: pipeline.status,
        currentStage: pipeline.currentStage
      }
    });
  } catch (error) {
    next(error);
  }
};

export const status = async (req, res, next) => {
  try {
    const data = await getPipelineStatus(req.query.pipelineId);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const summary = async (req, res, next) => {
  try {
    const data = await getPipelineSummary(req.query.pipelineId);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const send = async (req, res, next) => {
  try {
    const data = await sendPipelineEmails(req.body.pipelineId);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};
