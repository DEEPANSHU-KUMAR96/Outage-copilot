import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { registerUser, loginUser } from '../services/authService.js';
import jwt from 'jsonwebtoken';

import { loginWithGoogle } from '../services/googleAuthService.js';

const getAuthCookieOptions = (req) => {
  const forwardedProtocol = req.headers['x-forwarded-proto']?.split(',')[0]?.trim();
  const isSecure = req.secure || forwardedProtocol === 'https';

  return {
    httpOnly: true,
    secure: isSecure,
    sameSite: isSecure ? 'none' : 'lax',
    path: '/',
  };
};

const sendAuthSuccess = (req, res, result, message, statusCode = 200) => {
  const { user, token } = result;
  const expiresAt = jwt.decode(token)?.exp;

  res.cookie('token', token, {
    ...getAuthCookieOptions(req),
    ...(expiresAt ? { maxAge: expiresAt * 1000 - Date.now() } : {}),
  });

  return sendSuccess(res, user, message, statusCode);
};

export const register = asyncHandler(async (req, res) => {
  sendAuthSuccess(req, res, await registerUser(req.body), 'Registered', 201);
});

export const login = asyncHandler(async (req, res) => {
  sendAuthSuccess(req, res, await loginUser(req.body), 'Logged in');
});

export const googleLogin = asyncHandler(async (req, res) => {
  sendAuthSuccess(req, res, await loginWithGoogle(req.body), 'Logged in');
});

export const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, req.user);
});

export const logout = (req, res) => {
  res.clearCookie('token', getAuthCookieOptions(req));
  sendSuccess(res, null, 'Logged out');
};