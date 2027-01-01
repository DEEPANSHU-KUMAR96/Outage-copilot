import { randomUUID } from 'node:crypto';
import { redis } from '../config/redis.js';
import { getTelegramUpdates, isTelegramConfigured } from '../providers/telegram.provider.js';
import { handleTelegramMessage } from '../services/telegramLinkService.js';
import { sleep } from '../utils/retry.js';
import { logger } from '../utils/logger.js';

const INITIAL_ERROR_DELAY_MS = 5000;
const MAX_ERROR_DELAY_MS = 60000;
const LOCK_KEY = 'outage-copilot:telegram-poller:lock';
const LOCK_TTL_MS = 45000;
const LOCK_RETRY_DELAY_MS = 5000;
const RENEW_LOCK_SCRIPT = `
  if redis.call('get', KEYS[1]) == ARGV[1] then
    return redis.call('pexpire', KEYS[1], ARGV[2])
  end
  return 0
`;
const RELEASE_LOCK_SCRIPT = `
  if redis.call('get', KEYS[1]) == ARGV[1] then
    return redis.call('del', KEYS[1])
  end
  return 0
`;

export const startTelegramPoller = () => {
  if (!isTelegramConfigured()) {
    logger.warn('Telegram bot token missing, poller not started');
    return { close: async () => {} };
  }

  const lockOwner = randomUUID();
  let isRunning = true;
  let ownsLock = false;
  let lockContentionLogged = false;
  let offset = 0;
  let consecutiveFailures = 0;

  const claimLock = async () => {
    if (ownsLock) {
      const renewed = await redis.eval(
        RENEW_LOCK_SCRIPT,
        1,
        LOCK_KEY,
        lockOwner,
        LOCK_TTL_MS
      );
      if (Number(renewed) === 1) return true;
      ownsLock = false;
    }

    ownsLock = (await redis.set(LOCK_KEY, lockOwner, 'PX', LOCK_TTL_MS, 'NX')) === 'OK';
    return ownsLock;
  };

  const releaseLock = async () => {
    if (!ownsLock) return;

    ownsLock = false;
    try {
      await redis.eval(RELEASE_LOCK_SCRIPT, 1, LOCK_KEY, lockOwner);
    } catch (error) {
      logger.error(`Telegram poller lock release failed: ${error.message}`);
    }
  };

  const loop = async () => {
    try {
      while (isRunning) {
        try {
          if (!(await claimLock())) {
            if (!lockContentionLogged) {
              logger.warn('Telegram poller is already active in another backend instance');
              lockContentionLogged = true;
            }
            await sleep(LOCK_RETRY_DELAY_MS);
            continue;
          }
          lockContentionLogged = false;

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
          const isConflict = /conflict: terminated by other getupdates request/i.test(error.message);
          const delay = isConflict
            ? MAX_ERROR_DELAY_MS
            : Math.min(INITIAL_ERROR_DELAY_MS * 2 ** consecutiveFailures, MAX_ERROR_DELAY_MS);
          consecutiveFailures += 1;

          if (isConflict) {
            logger.warn(
              `Telegram polling conflict: another client is using getUpdates; retrying in ${delay}ms`
            );
          } else {
            logger.error(`Telegram polling failed: ${error.message}; retrying in ${delay}ms`);
          }
          await sleep(delay);
        }
      }
    } finally {
      await releaseLock();
    }
  };

  loop();
  logger.info('Telegram poller started');

  return { close: async () => { isRunning = false; } };
};