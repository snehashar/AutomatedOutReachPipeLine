import http from 'http';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/error.middleware.js';
import pipelineRoutes from './routes/pipeline.routes.js';
import logger from './utils/logger.js';

const app = express();
const server = http.createServer(app);

app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json({ limit: '1mb' }));

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Automated Outreach Pipeline API is healthy' });
});

app.use('/api/pipeline', pipelineRoutes);
app.use(notFound);
app.use(errorHandler);

const bootstrap = async () => {
  const isDatabaseConnected = await connectDB();
  server.listen(env.port, () => {
    logger.info(`Server running on port ${env.port}`);
    if (!isDatabaseConnected) {
      logger.warn('Server started without MongoDB. Add a valid MONGODB_URI in .env for database-backed pipeline APIs.');
    }
  });
};

bootstrap().catch((error) => {
  logger.error(`Server failed to start: ${error.message}`);
  process.exit(1);
});

export { app, server };
