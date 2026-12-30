import User from '../models/user.js';
import { AppError } from '../utils/AppError.js';
import { isValidEmail, toSafeDisplayName } from '../utils/validators.js';
import { isGoogleConfigured, verifyGoogleIdToken } from '../providers/google.provider.js';
import { signToken, toPublicUser } from './authService.js';

const MAX_CREDENTIAL_LENGTH = 4096;

const findExistingUser = ({ googleId, email }) =>
  User.findOne({ $or: [{ googleId }, { email }] });

const linkOrReturn = async (existing, googleId) => {
  if (existing.googleId && existing.googleId !== googleId) {
    throw new AppError('This email is linked to a different Google account', 409);
  }
  // Same verified email as a password account: link it instead of creating a duplicate
  if (!existing.googleId) {
    existing.googleId = googleId;
    await existing.save();
  }
  return existing;
};

const findOrCreateUser = async ({ googleId, email, name }) => {
  const existing = await findExistingUser({ googleId, email });
  if (existing) return linkOrReturn(existing, googleId);

  try {
    return await User.create({
      name: toSafeDisplayName(name, 80) || email.split('@')[0],
      email,
      googleId,
    });
  } catch (error) {
    // Two requests created the same user at once: use the one that won
    if (error.code === 11000) return linkOrReturn(await findExistingUser({ googleId, email }), googleId);
    throw error;
  }
};

export const loginWithGoogle = async ({ credential } = {}) => {
  if (!isGoogleConfigured()) throw new AppError('Google sign-in is not configured', 503);

  if (typeof credential !== 'string' || !credential || credential.length > MAX_CREDENTIAL_LENGTH) {
    throw new AppError('Google credential is required', 400);
  }

  const profile = await verifyGoogleIdToken(credential);

  if (!profile.emailVerified || !isValidEmail(profile.email)) {
    throw new AppError('Your Google email is not verified', 401);
  }

  const user = await findOrCreateUser({ ...profile, email: profile.email.trim().toLowerCase() });
  return { user: toPublicUser(user), token: signToken(user) };
};