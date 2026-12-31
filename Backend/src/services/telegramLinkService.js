import crypto from 'node:crypto';
import  TelegramLink  from '../models/telegramLink.js';
import User from '../models/user.js';
import { getBotUsername, sendTelegramMessage } from '../providers/telegram.provider.js';
import { AppError } from '../utils/AppError.js';
import { logger } from '../utils/logger.js';

const LINK_TTL_MS = 15 * 60 * 1000;

const HELP_TEXT =
  'Hi! To get outage alerts here, open Outage Copilot, press "Connect Telegram" and use the link it gives you.\n\nSend /stop to stop alerts in this chat.';

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

// ---- Called by the API (logged-in user) ----

export const createTelegramLink = async (userId) => {
  const token = crypto.randomBytes(24).toString('base64url'); // 32 URL-safe characters
  const expiresAt = new Date(Date.now() + LINK_TTL_MS);

  // Only the newest link works
  await TelegramLink.deleteMany({ userId });
  await TelegramLink.create({ tokenHash: hashToken(token), userId, expiresAt });

  const botUsername = await getBotUsername();
  return { url: `https://t.me/${botUsername}?start=${token}`, expiresAt };
};

export const getTelegramConnection = async (userId) => {
  const user = await User.findById(userId).select('telegramChatId');
  if (!user) throw new AppError('User not found', 404);
  return { connected: Boolean(user.telegramChatId) };
};

export const disconnectTelegram = async (userId) => {
  await User.updateOne({ _id: userId }, { $unset: { telegramChatId: 1 } });
  return { connected: false };
};

// ---- Called by the poller (messages sent to the bot) ----

const completeLink = async (chatId, token) => {
  // Deleting and reading in one step makes the link single-use
  const link = await TelegramLink.findOneAndDelete({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  });

  if (!link) {
    return sendTelegramMessage(
      chatId,
      'This link has expired or was already used. Open Outage Copilot and press "Connect Telegram" again.'
    );
  }

  const takenMessage = 'This Telegram account is already connected to another Outage Copilot account.';

  const owner = await User.findOne({ telegramChatId: chatId, _id: { $ne: link.userId } });
  if (owner) return sendTelegramMessage(chatId, takenMessage);

  try {
    await User.updateOne({ _id: link.userId }, { $set: { telegramChatId: chatId } });
  } catch (error) {
    if (error.code === 11000) return sendTelegramMessage(chatId, takenMessage);
    throw error;
  }

  logger.info(`Telegram connected for user ${link.userId}`);
  return sendTelegramMessage(
    chatId,
    '✅ Connected. You will get outage alerts here.\nSend /stop any time to stop them.'
  );
};

const disconnectChat = async (chatId) => {
  const result = await User.updateOne({ telegramChatId: chatId }, { $unset: { telegramChatId: 1 } });

  return sendTelegramMessage(
    chatId,
    result.modifiedCount > 0
      ? 'Disconnected. You will no longer get alerts here.'
      : 'This chat is not connected to any account.'
  );
};

export const handleTelegramMessage = async (message) => {
  // Alerts go to private chats only, never to groups
  if (message.chat?.type !== 'private' || typeof message.text !== 'string') return null;

  const chatId = String(message.chat.id);
  const [rawCommand, argument] = message.text.trim().split(/\s+/);
  const command = rawCommand.split('@')[0].toLowerCase();

  if (command === '/start' && argument) return completeLink(chatId, argument);
  if (command === '/stop') return disconnectChat(chatId);
  return sendTelegramMessage(chatId, HELP_TEXT);
};