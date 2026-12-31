import { rateLimit } from 'express-rate-limit';
import { sendError } from '../utils/apiResponse.js';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

const createLimiter = ({ windowMs, limit, message, keyGenerator }) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    ...(keyGenerator && { keyGenerator }),
    handler: (req, res) => sendError(res, message, 429),
  });

// Must run after the protect middleware, which sets req.user
const byUser = (req) => req.user.id;

export const apiLimiter = createLimiter({
  windowMs: MINUTE,
  limit: 120,
  message: 'Too many requests, please slow down',
});

export const authLimiter = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 10,
  message: 'Too many attempts, please try again in 15 minutes',
});

export const aiLimiter = createLimiter({
  windowMs: HOUR,
  limit: 15,
  keyGenerator: byUser,
  message: 'AI request limit reached, please try again later',
});

export const emailLimiter = createLimiter({
  windowMs: HOUR,
  limit: 20,
  keyGenerator: byUser,
  message: 'Email limit reached, please try again later',
});

export const telegramLimiter = createLimiter({
  windowMs: HOUR,
  limit: 10,
  keyGenerator: byUser,
  message: 'Too many Telegram link requests, please try again later',
});