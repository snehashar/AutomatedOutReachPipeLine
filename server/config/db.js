import mongoose from 'mongoose';
import { env } from './env.js';
import logger from '../utils/logger.js';

export const connectDB = async () => {
  try {
    mongoose.set('strictQuery', true);
    const connection = await mongoose.connect(env.mongoUri);
    logger.info(`MongoDB connected: ${connection.connection.host}`);
    return true;
  } catch (error) {
    logger.warn(`MongoDB connection failed: ${error.message}`);
    return false;
  }
};
