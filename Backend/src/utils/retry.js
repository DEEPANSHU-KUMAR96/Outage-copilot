import { logger } from './logger.js';

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const retry = async (
  task,
  { retries = 3, delayMs = 500, factor = 2, shouldRetry = () => true } = {}
) => {
  let attempt = 0;
  let delay = delayMs;

  while (true) {
    try {
      return await task(attempt);
    } catch (error) {
      attempt += 1;
      if (attempt > retries || !shouldRetry(error)) throw error;

      logger.warn(`Retry ${attempt}/${retries} in ${delay}ms: ${error.message}`);
      await sleep(delay);
      delay *= factor;
    }
  }
};