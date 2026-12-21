import { Queue } from 'bullmq';
import { redis } from '../config/redis.js';
import { config } from '../config/config.js';
import { QUEUE_NAMES, JOB_NAMES } from '../constants/queueNames.js';

export const statusQueue = new Queue(QUEUE_NAMES.STATUS, {
  connection: redis,
  defaultJobOptions: {
    removeOnComplete: { count: 20 },
    removeOnFail: { count: 50 },
  },
});

// Schedule a recurring job to check services 
export const scheduleStatusChecks = () =>
  statusQueue.upsertJobScheduler(
    'status-check-scheduler',
    { every: config.statusCheckIntervalMs },
    { name: JOB_NAMES.CHECK_SERVICES }
  );