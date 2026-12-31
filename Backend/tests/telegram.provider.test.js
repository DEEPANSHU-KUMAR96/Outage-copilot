import { beforeEach, describe, expect, jest, test } from '@jest/globals';

const config = { TELEGRAM_BOT_TOKEN: 'test-bot-token' };
const post = jest.fn();
class MockHttpError extends Error {}

jest.unstable_mockModule('../src/config/config.js', () => ({ config }));
jest.unstable_mockModule('../src/utils/httpClient.js', () => ({
  httpClient: { post },
  HttpError: MockHttpError,
}));

const { getTelegramUpdates } = await import('../src/providers/telegram.provider.js');

beforeEach(() => {
  jest.resetAllMocks();
});

describe('getTelegramUpdates', () => {
  test('includes the low-level network error code without exposing the bot token', async () => {
    const networkError = Object.assign(new Error('DNS lookup failed'), { code: 'ENOTFOUND' });
    post.mockRejectedValue(new TypeError('fetch failed', { cause: networkError }));

    await expect(getTelegramUpdates(0)).rejects.toMatchObject({
      message: 'Telegram getUpdates failed: fetch failed (ENOTFOUND)',
      statusCode: 500,
    });
    expect(post).toHaveBeenCalledWith(
      'https://api.telegram.org/bottest-bot-token/getUpdates',
      { offset: 0, timeout: 25, allowed_updates: ['message'] },
      { timeoutMs: 35000, retries: 0 }
    );
  });
});
