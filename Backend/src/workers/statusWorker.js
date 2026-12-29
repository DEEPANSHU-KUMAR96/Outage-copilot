import { Worker } from 'bullmq';
import { redis } from '../config/redis.js';
import { QUEUE_NAMES } from '../constants/queueNames.js';
import { checkAllServices } from '../services/statusService.js';
import { sendIncidentAlerts } from '../services/alertService.js';
import { broadcastStatusUpdate } from '../sockets/socket.js';
import { logger } from '../utils/logger.js';

const processStatusJob = async () => {
  const events = await checkAllServices();

  events.forEach(({ type, service }) => {
    const log = type === 'opened' ? logger.warn : logger.info;
    log(`Incident ${type}: ${service.name} (${service.status})`);
  });

  await sendIncidentAlerts(events);
  broadcastStatusUpdate();

  return { changes: events.length };
};

export const startStatusWorker = () => {
  const worker = new Worker(QUEUE_NAMES.STATUS, processStatusJob, {
    connection: redis,
    concurrency: 1,
  });

  worker.on('failed', (job, error) => logger.error(`Status job failed: ${error.message}`));
  worker.on('error', (error) => logger.error(`Status worker error: ${error.message}`));

  logger.info('Status worker started');
  return worker;
};