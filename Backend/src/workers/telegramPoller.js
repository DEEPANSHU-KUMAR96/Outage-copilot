import { getTelegramUpdates, isTelegramConfigured } from '../providers/telegram.provider.js';
import { handleTelegramMessage } from '../services/telegramLinkService.js';
import { sleep } from '../utils/retry.js';
import { logger } from '../utils/logger.js';

const INITIAL_ERROR_DELAY_MS = 5000;
const MAX_ERROR_DELAY_MS = 60000;

export const startTelegramPoller = () => {
  if (!isTelegramConfigured()) {
    logger.warn('Telegram bot token missing, poller not started');
    return { close: async () => {} };
  }

  let isRunning = true;
  let offset = 0;
  let consecutiveFailures = 0;

  const loop = async () => {
    while (isRunning) {
      try {
        const updates = await getTelegramUpdates(offset);
        consecutiveFailures = 0;

        for (const update of updates) {
          offset = update.update_id + 1; // tells Telegram this update is done
          if (!update.message) continue;

          // One bad message must not stop the others
          await handleTelegramMessage(update.message).catch((error) =>
            logger.error(`Telegram message failed: ${error.message}`)
          );
        }
      } catch (error) {
        const delay = Math.min(INITIAL_ERROR_DELAY_MS * 2 ** consecutiveFailures, MAX_ERROR_DELAY_MS);
        consecutiveFailures += 1;
        logger.error(`Telegram polling failed: ${error.message}; retrying in ${delay}ms`);
        await sleep(delay);
      }
    }
  };

  loop();
  logger.info('Telegram poller started');

  return { close: async () => { isRunning = false; } };
};