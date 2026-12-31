import mongoose from 'mongoose';
import app from './src/app.js';
import { config } from './src/config/config.js';
import { connectDB } from './src/config/database.js';
import { connectRedis, redis } from './src/config/redis.js';
import { initSocket } from './src/sockets/socket.js';
import { startEmailWorker } from './src/workers/emailWorker.js';
import { startStatusWorker } from './src/workers/statusWorker.js';
import { startAlertWorker } from './src/workers/alertWorker.js';
import { scheduleStatusChecks } from './src/queues/statusQueue.js';
import { startTelegramPoller } from './src/workers/telegramPoller.js';
import { logger } from './src/utils/logger.js';

const SHUTDOWN_TIMEOUT_MS = 10000;

const registerShutdown = ({ io, workers }) => {
  let isShuttingDown = false;

  const shutdown = async (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    logger.info(`${signal} received, shutting down`);

    setTimeout(() => {
      logger.error('Shutdown timed out, forcing exit');
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS).unref();

    try {
      // Closes the sockets and the HTTP server, so no new requests come in
      await new Promise((resolve) => io.close(resolve));
      await Promise.all(workers.map((worker) => worker.close()));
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

  const server = app.listen(config.PORT, () =>
    logger.info(`Server is running on port ${config.PORT}`)
  );
  const io = initSocket(server);

  // Workers start after the socket server so they can notify clients right away
  const workers = [startEmailWorker(), startStatusWorker(), startAlertWorker(), startTelegramPoller()];
  await scheduleStatusChecks();

  registerShutdown({ io, workers });
};

process.on('unhandledRejection', (reason) => logger.error('Unhandled promise rejection', reason));

startServer().catch((error) => {
  logger.error('Failed to start server', error);
  process.exit(1);
});