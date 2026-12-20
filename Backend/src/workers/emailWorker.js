import { Worker, UnrecoverableError } from 'bullmq';
import { redis } from '../config/redis.js';
import { QUEUE_NAMES } from '../constants/queueNames.js';
import { sendEmail } from '../services/emailService.js';
import { logger } from '../utils/logger.js';

const TEMPORARY_CLIENT_ERRORS = [408, 429];

const isPermanentFailure = (error) =>
  error.statusCode >= 400 &&
  error.statusCode < 500 &&
  !TEMPORARY_CLIENT_ERRORS.includes(error.statusCode);

const processEmailJob = async (job) => {
  try {
    return await sendEmail(job.data);
  } catch (error) {
    if (isPermanentFailure(error)) throw new UnrecoverableError(error.message);
    throw error;
  }
};

export const startEmailWorker = () => {
  const worker = new Worker(QUEUE_NAMES.EMAIL, processEmailJob, {
    connection: redis,
    concurrency: 5,
  });

  worker.on('completed', (job) => logger.info(`Email job ${job.id} completed`));

  worker.on('failed', (job, error) =>
    logger.error(
      `Email job ${job?.id} failed (attempt ${job?.attemptsMade}/${job?.opts.attempts}): ${error.message}`
    )
  );

  worker.on('error', (error) => logger.error(`Email worker error: ${error.message}`));

  logger.info('Email worker started');
  return worker;
};