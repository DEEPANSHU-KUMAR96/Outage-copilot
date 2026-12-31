import { afterEach, describe, expect, jest, test } from '@jest/globals';

const getTelegramUpdates = jest.fn();
const isTelegramConfigured = jest.fn();
const handleTelegramMessage = jest.fn();
const sleep = jest.fn();
const logger = { error: jest.fn(), info: jest.fn(), warn: jest.fn() };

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

afterEach(() => {
  jest.resetAllMocks();
});

describe('startTelegramPoller', () => {
  test('backs off after consecutive polling failures and stops cleanly', async () => {
    isTelegramConfigured.mockReturnValue(true);
    getTelegramUpdates
      .mockRejectedValueOnce(new Error('Telegram getUpdates failed: fetch failed (ECONNRESET)'))
      .mockRejectedValueOnce(new Error('Telegram getUpdates failed: fetch failed (ECONNRESET)'))
      .mockImplementationOnce(() => new Promise(() => {}));
    sleep.mockImplementation(() => new Promise((resolve) => setTimeout(resolve, 0)));
    const poller = startTelegramPoller();

    for (let attempt = 0; attempt < 20 && getTelegramUpdates.mock.calls.length < 3; attempt += 1) {
      await new Promise((resolve) => setImmediate(resolve));
    }

    await poller.close();

    expect(sleep.mock.calls.map(([delay]) => delay)).toEqual([5000, 10000]);
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining('fetch failed (ECONNRESET); retrying in 5000ms')
    );
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining('fetch failed (ECONNRESET); retrying in 10000ms')
    );
  });
});
