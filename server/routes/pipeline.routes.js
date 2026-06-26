import { Router } from 'express';
import { body, query } from 'express-validator';
import { start, status, summary, send } from '../controllers/pipeline.controller.js';
import { validate } from '../middleware/validate.middleware.js';

const router = Router();

const domainValidator = body('domain')
  .trim()
  .matches(/^(?!:\/\/)([a-zA-Z0-9-_]+\.)+[a-zA-Z]{2,}$/)
  .withMessage('A valid company domain is required');

const pipelineIdQueryValidator = query('pipelineId').isMongoId().withMessage('A valid pipelineId query parameter is required');
const pipelineIdBodyValidator = body('pipelineId').isMongoId().withMessage('A valid pipelineId is required');

router.post('/start', domainValidator, validate, start);
router.get('/status', pipelineIdQueryValidator, validate, status);
router.get('/summary', pipelineIdQueryValidator, validate, summary);
router.post('/send', pipelineIdBodyValidator, validate, send);

export default router;
