import { config } from '../config/config.js';
import { httpClient, HttpError } from '../utils/httpClient.js';
import { AppError } from '../utils/AppError.js';

export const isTelegramConfigured = () => Boolean(config.TELEGRAM_BOT_TOKEN && config.TELEGRAM_BOT_TOKEN !== 'YOUR_TELEGRAM_BOT_TOKEN');

// The bot token is part of the URL, so errors are rebuilt without it
const callTelegram = async (method, payload, options) => {
  const url = `https://api.telegram.org/bot${config.TELEGRAM_BOT_TOKEN}/${method}`;

  try {
    const data = await httpClient.post(url, payload, options);
    return data.result;
  } catch (error) {
    const networkCode = error.cause?.code;
    const reason =
      error instanceof HttpError
        ? error.body?.description || `HTTP ${error.statusCode}`
        : networkCode
          ? `${error.message} (${networkCode})`
          : error.message;
    throw new AppError(`Telegram ${method} failed: ${reason}`, error.statusCode || 500);
  }
};

export const sendTelegramMessage = (chatId, text) =>
  callTelegram(
    'sendMessage',
    { chat_id: chatId, text, disable_web_page_preview: true },
    { timeoutMs: 20000, retries: 3 }
  );

// Long polling: Telegram holds the request open for up to 25 seconds
export const getTelegramUpdates = (offset) =>
  callTelegram(
    'getUpdates',
    { offset, timeout: 25, allowed_updates: ['message'] },
    { timeoutMs: 35000, retries: 0 }
  );

let botUsername = null;

export const getBotUsername = async () => {
  if (!botUsername) {
    const bot = await callTelegram('getMe', {}, { timeoutMs: 10000, retries: 2 });
    botUsername = bot.username;
  }
  return botUsername;
};