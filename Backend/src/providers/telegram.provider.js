import { config } from '../config/config.js';
import { httpClient, HttpError } from '../utils/httpClient.js';
import { AppError } from '../utils/AppError.js';

export const isTelegramConfigured = () =>
  Boolean(config.TELEGRAM_BOT_TOKEN) && config.TELEGRAM_CHAT_IDS.length > 0;

export const sendTelegramMessage = async (chatId, text) => {
  const url = `https://api.telegram.org/bot${config.TELEGRAM_BOT_TOKEN}/sendMessage`;

  try {
    await httpClient.post(url, { chat_id: chatId, text, disable_web_page_preview: true });
  } catch (error) {
    // If the error is an instance of HttpError, we can extract the description from the response body if available.
    //  Otherwise, we fall back to the status code or the error message.
    const reason = error instanceof HttpError ? error.body?.description || `HTTP ${error.statusCode}` : error.message;
    throw new AppError(`Telegram failed for chat ${chatId}: ${reason}`, error.statusCode || 500);
  }
};