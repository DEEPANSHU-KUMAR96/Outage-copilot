import Redis from 'ioredis';
import { config } from './config.js';
import { logger } from '../utils/logger.js';

// maxRetriesPerRequest: null BullMQ ke liye zaroori hai (Step 4 mein queue banayenge)
console.log('Redis host:', config.REDIS_URL ? new URL(config.REDIS_URL).host : 'UNDEFINED');
export const redis = new Redis(config.REDIS_URL, {
  maxRetriesPerRequest: null,
  lazyConnect: true,
});

redis.on('error', (error) =>
  logger.error(`Redis error: ${error.code || error.name} ${error.message}`)
);

export const connectRedis = async () => {
  await redis.connect();
  await redis.ping();
  logger.info('Redis Connected successfully');
};