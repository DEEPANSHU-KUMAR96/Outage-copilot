import { Queue } from 'bullmq';
import { redis } from '../config/redis.js';
import { QUEUE_NAMES } from '../constants/queueNames.js';

export const alertQueue = new Queue(QUEUE_NAMES.ALERT, {
  connection: redis,
  defaultJobOptions: {
    attempts: 8,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: { count: 100 },
    removeOnFail: { age: 7 * 24 * 60 * 60 }, // keep failed alerts for 7 days to inspect
  },
});