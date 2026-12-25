import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { registerUser, loginUser } from '../services/authService.js';
import jwt from 'jsonwebtoken';
import { config } from '../config/config.js';

const authCookieOptions = {
  httpOnly: true,
  secure: config.NODE_ENV === 'production',
  sameSite: config.NODE_ENV === 'production' ? 'none' : 'lax',
  path: '/',
};

const sendAuthSuccess = (res, result, message, statusCode = 200) => {
  const { user, token } = result;
  const expiresAt = jwt.decode(token)?.exp;

  res.cookie('token', token, {
    ...authCookieOptions,
    ...(expiresAt ? { maxAge: expiresAt * 1000 - Date.now() } : {}),
  });

  return sendSuccess(res, user, message, statusCode);
};

export const register = asyncHandler(async (req, res) => {
  sendAuthSuccess(res, await registerUser(req.body), 'Registered', 201);
});

export const login = asyncHandler(async (req, res) => {
  sendAuthSuccess(res, await loginUser(req.body), 'Logged in');
});

export const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, req.user);
});

export const logout = (req, res) => {
  res.clearCookie('token', authCookieOptions);
  sendSuccess(res, null, 'Logged out');
};