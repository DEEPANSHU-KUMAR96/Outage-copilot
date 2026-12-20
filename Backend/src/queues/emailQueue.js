import { Queue } from 'bullmq';
import { redis } from '../config/redis.js';
import { QUEUE_NAMES } from '../constants/queueNames.js';

export const emailQueue = new Queue(QUEUE_NAMES.EMAIL, {
  connection: redis,
  defaultJobOptions: {
    attempts: 6,
    backoff: { type: 'exponential', delay: 10000 },
    removeOnComplete: { age: 60 * 60, count: 1000 },   // watch the last 1000 completed jobs for 1 hour
    removeOnFail: { age: 7 * 24 * 60 * 60 },           // remove failed jobs after 7 days
  },
});