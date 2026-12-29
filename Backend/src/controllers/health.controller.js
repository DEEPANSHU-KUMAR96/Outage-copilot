import mongoose from 'mongoose';
import { redis } from '../config/redis.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getHealth = (req, res) => {
  const isDatabaseUp = mongoose.connection.readyState === 1;
  const isRedisUp = redis.status === 'ready';

  const data = {
    uptime: Math.round(process.uptime()),
    database: isDatabaseUp ? 'connected' : 'disconnected',
    redis: isRedisUp ? 'connected' : 'disconnected',
  };

  if (!isDatabaseUp || !isRedisUp) {
    return res.status(503).json({ success: false, message: 'Service unavailable', data });
  }

  sendSuccess(res, data, 'Server is healthy');
};