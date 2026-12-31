import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  createTelegramLink,
  getTelegramConnection,
  disconnectTelegram,
} from '../services/telegramLinkService.js';

export const createLink = asyncHandler(async (req, res) => {
  sendSuccess(res, await createTelegramLink(req.user.id), 'Link created', 201);
});

export const getConnection = asyncHandler(async (req, res) => {
  sendSuccess(res, await getTelegramConnection(req.user.id));
});

export const disconnect = asyncHandler(async (req, res) => {
  sendSuccess(res, await disconnectTelegram(req.user.id), 'Disconnected');
});