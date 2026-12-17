import {config} from '../config/config.js';
import { logger } from '../utils/logger.js';
import { sendError } from '../utils/apiResponse.js';

export const notFound = (req, res) =>
  sendError(res, `Route not found: ${req.originalUrl}`, 404);

// we need to add the next parameter here, otherwise express will 
// not recognize this as an error handling middleware
export const errorHandler = (err, req, res, next) => {
  logger.error(err.message, err);

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 && config.isProduction ? 'Internal server error' : err.message;

  sendError(res, message, statusCode);
};