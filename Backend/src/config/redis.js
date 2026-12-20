import Redis from 'ioredis';
import { config } from './config.js';
import { logger } from '../utils/logger.js';

// console.log('Redis host:', config.REDIS_URL ? new URL(config.REDIS_URL).host : 'UNDEFINED');
export const redis = new Redis(config.REDIS_URL, {
  maxRetriesPerRequest: null,
  lazyConnect: true,
});

redis.on('error', (error) =>
  logger.error(`Redis error: ${error.code || error.name} ${error.message}`)
);

export const connectRedis = async () => {
  // if redis is already connected, no need to connect again
  if (redis.status === 'wait') await redis.connect();

  await redis.ping(); // Check if Redis is reachable
  logger.info('Redis Connected successfully');
};