import mongoose from "mongoose";
import { config } from './config.js';
import { logger } from '../utils/logger.js';

export const connectDB = async () => {
  try {
    await mongoose.connect(config.MONGO_URI);
    logger.info('MongoDB Connected successfully');
  } catch (error) {
    logger.error("Error connecting to MongoDB:", error);
    throw error;
  }
};

export default connectDB;