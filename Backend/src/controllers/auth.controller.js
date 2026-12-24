import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { registerUser, loginUser } from '../services/authService.js';

export const register = asyncHandler(async (req, res) => {
  sendSuccess(res, await registerUser(req.body), 'Registered', 201);
});

export const login = asyncHandler(async (req, res) => {
  sendSuccess(res, await loginUser(req.body), 'Logged in');
});

export const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, req.user);
});