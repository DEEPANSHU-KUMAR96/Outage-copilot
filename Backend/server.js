import mongoose from 'mongoose';
import app from './src/app.js';
import { config } from './src/config/config.js';
import { connectDB } from './src/config/database.js'
import { connectRedis, redis } from './src/config/redis.js';
import { startEmailWorker } from './src/workers/emailWorker.js';
import { startStatusWorker } from './src/workers/statusWorker.js';
import { startAlertWorker } from './src/workers/alertWorker.js';
import { scheduleStatusChecks } from './src/queues/statusQueue.js';
import { logger } from './src/utils/logger.js';

const SHUTDOWN_TIMEOUT_MS = 10000;

const registerShutdown = ({ server, workers }) => {
  let isShuttingDown = false;

  const shutdown = async (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    logger.info(`${signal} received, shutting down`);

    // Do not hang forever if something refuses to close
    setTimeout(() => {
      logger.error('Shutdown timed out, forcing exit');
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS).unref();

    try {
      await new Promise((resolve) => server.close(resolve)); // stop new requests
      await Promise.all(workers.map((worker) => worker.close())); // let running jobs finish
      await mongoose.disconnect();
      await redis.quit();
      logger.info('Shutdown complete');
      process.exit(0);
    } catch (error) {
      logger.error('Error during shutdown', error);
      process.exit(1);
    }
  };

  ['SIGTERM', 'SIGINT'].forEach((signal) => process.on(signal, () => shutdown(signal)));
};

const startServer = async () => {
  await connectDB();
  await connectRedis();

  const workers = [startEmailWorker(), startStatusWorker(), startAlertWorker()];
  await scheduleStatusChecks();

  const server = app.listen(config.PORT, () =>
    logger.info(`Server is running on port ${config.PORT}`)
  );

  registerShutdown({ server, workers });
};

process.on('unhandledRejection', (reason) => logger.error('Unhandled promise rejection', reason));

startServer().catch((error) => {
  logger.error('Failed to start server', error);
  process.exit(1);
});