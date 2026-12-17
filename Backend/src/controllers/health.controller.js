import mongoose from 'mongoose';
import { sendSuccess } from '../utils/apiResponse.js';

export const getHealth = (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;

  sendSuccess(
    res,
    {
      uptime: Math.round(process.uptime()),
      database: isDbConnected ? 'connected' : 'disconnected',
    },
    'Server is healthy'
  );
};