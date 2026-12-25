import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { getUserFromToken, toPublicUser } from '../services/authService.js';

export const protect = asyncHandler(async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  const authToken = req.cookies?.token || (scheme === 'Bearer' ? token : null);
  if (!authToken) throw new AppError('Authentication required', 401);

  req.user = toPublicUser(await getUserFromToken(authToken));
  next();
});