import { OAuth2Client } from 'google-auth-library';
import { config } from '../config/config.js';
import { AppError } from '../utils/AppError.js';

const client = new OAuth2Client();

export const isGoogleConfigured = () => Boolean(config.GOOGLE_CLIENT_ID);

// Checks the signature, audience (our client ID), issuer and expiry
export const verifyGoogleIdToken = async (idToken) => {
  try {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: config.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    return {
      googleId: payload.sub,
      email: payload.email,
      emailVerified: payload.email_verified === true,
      name: payload.name,
    };
  } catch {
    // The real reason is not useful to the caller and can leak details
    throw new AppError('Invalid Google sign-in', 401);
  }
};