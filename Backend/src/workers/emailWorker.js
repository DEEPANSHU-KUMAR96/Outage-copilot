import { Worker, UnrecoverableError } from 'bullmq';
import { notifyEmailJob } from '../sockets/socket.js';
import { redis } from '../config/redis.js';
import { QUEUE_NAMES } from '../constants/queueNames.js';
import { sendEmail } from '../services/emailService.js';
import { isPermanentFailure } from '../utils/queueErrors.js';
import { logger } from '../utils/logger.js';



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

  worker.on('completed', (job) => {
    logger.info(`Email job ${job.id} completed`);
    notifyEmailJob(job.data.userId, job.id);
  });

  worker.on('failed', (job, error) => {
    logger.error(
      `Email job ${job?.id} failed (attempt ${job?.attemptsMade}/${job?.opts.attempts}): ${error.message}`
    );
    if (job) notifyEmailJob(job.data.userId, job.id);
  });
  
  worker.on('error', (error) => logger.error(`Email worker error: ${error.message}`));

  logger.info('Email worker started');
  return worker;
};