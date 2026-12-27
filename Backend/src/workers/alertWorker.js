import { Worker, UnrecoverableError } from 'bullmq';
import { redis } from '../config/redis.js';
import { QUEUE_NAMES } from '../constants/queueNames.js';
import { deliverAlert } from '../services/alertService.js';
import { isPermanentFailure } from '../utils/queueErrors.js';
import { logger } from '../utils/logger.js';

const processAlertJob = async (job) => {
  try {
    await deliverAlert(job.data);
  } catch (error) {
    if (isPermanentFailure(error)) throw new UnrecoverableError(error.message);
    throw error;
  }
};

export const startAlertWorker = () => {
  const worker = new Worker(QUEUE_NAMES.ALERT, processAlertJob, {
    connection: redis,
    concurrency: 3,
  });

  worker.on('completed', (job) => logger.info(`Alert job ${job.id} delivered`));

  worker.on('failed', (job, error) =>
    logger.error(
      `Alert job ${job?.id} failed (attempt ${job?.attemptsMade}/${job?.opts.attempts}): ${error.message}`
    )
  );

  worker.on('error', (error) => logger.error(`Alert worker error: ${error.message}`));

  logger.info('Alert worker started');
  return worker;
};