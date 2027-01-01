import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';

const getTelegramUpdates = jest.fn();
const isTelegramConfigured = jest.fn();
const handleTelegramMessage = jest.fn();
const sleep = jest.fn();
const redis = { eval: jest.fn(), set: jest.fn() };
const logger = { error: jest.fn(), info: jest.fn(), warn: jest.fn() };

jest.unstable_mockModule('../src/config/redis.js', () => ({ redis }));
jest.unstable_mockModule('../src/providers/telegram.provider.js', () => ({
  getTelegramUpdates,
  isTelegramConfigured,
}));
jest.unstable_mockModule('../src/services/telegramLinkService.js', () => ({
  handleTelegramMessage,
}));
jest.unstable_mockModule('../src/utils/retry.js', () => ({ sleep }));
jest.unstable_mockModule('../src/utils/logger.js', () => ({ logger }));

const { startTelegramPoller } = await import('../src/workers/telegramPoller.js');

beforeEach(() => {
  isTelegramConfigured.mockReturnValue(true);
  redis.set.mockResolvedValue('OK');
  redis.eval.mockResolvedValue(1);
});

afterEach(() => {
  jest.resetAllMocks();
});

describe('startTelegramPoller', () => {
  test('backs off after consecutive polling failures and stops cleanly', async () => {
    let signalThirdPoll;
    const thirdPollStarted = new Promise((resolve) => {
      signalThirdPoll = resolve;
    });
    getTelegramUpdates
      .mockRejectedValueOnce(new Error('Telegram getUpdates failed: fetch failed (ECONNRESET)'))
      .mockRejectedValueOnce(new Error('Telegram getUpdates failed: fetch failed (ECONNRESET)'))
      .mockImplementationOnce(() => {
        signalThirdPoll();
        return new Promise(() => {});
      });
    sleep.mockImplementation(() => new Promise((resolve) => setTimeout(resolve, 0)));
    const poller = startTelegramPoller();

    await thirdPollStarted;
    await poller.close();

    expect(sleep.mock.calls.map(([delay]) => delay)).toEqual([5000, 10000]);
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining('fetch failed (ECONNRESET); retrying in 5000ms')
    );
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining('fetch failed (ECONNRESET); retrying in 10000ms')
    );
  });

  test('waits for the Redis lock instead of polling from a second backend instance', async () => {
    let signalPollStarted;
    const pollStarted = new Promise((resolve) => {
      signalPollStarted = resolve;
    });
    redis.set.mockResolvedValueOnce(null).mockResolvedValueOnce('OK');
    getTelegramUpdates.mockImplementationOnce(() => {
      signalPollStarted();
      return new Promise(() => {});
    });
    sleep.mockResolvedValue(undefined);

    const poller = startTelegramPoller();
    await pollStarted;
    await poller.close();

    expect(redis.set).toHaveBeenCalledTimes(2);
    expect(getTelegramUpdates).toHaveBeenCalledTimes(1);
    expect(logger.warn).toHaveBeenCalledWith(
      'Telegram poller is already active in another backend instance'
    );
  });

  test('backs off and reports a Telegram getUpdates conflict clearly', async () => {
    let signalSecondPoll;
    const secondPollStarted = new Promise((resolve) => {
      signalSecondPoll = resolve;
    });
    getTelegramUpdates
      .mockRejectedValueOnce(
        new Error(
          'Telegram getUpdates failed: Conflict: terminated by other getUpdates request'
        )
      )
      .mockImplementationOnce(() => {
        signalSecondPoll();
        return new Promise(() => {});
      });
    sleep.mockResolvedValue(undefined);

    const poller = startTelegramPoller();
    await secondPollStarted;
    await poller.close();

    expect(sleep).toHaveBeenCalledWith(60000);
    expect(logger.warn).toHaveBeenCalledWith(
      'Telegram polling conflict: another client is using getUpdates; retrying in 60000ms'
    );
  });
});
