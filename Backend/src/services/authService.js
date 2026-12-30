import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config/config.js';
import User from '../models/user.js';
import { AppError } from '../utils/AppError.js';
import { isValidEmail, isStringWithin } from '../utils/validators.js';

const BCRYPT_ROUNDS = 12;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 72; // bcrypt ignores anything beyond 72 bytes

// Compared against when the email is unknown, so response time doesn't reveal which emails exist
const DUMMY_HASH = bcrypt.hashSync('dummy-password', BCRYPT_ROUNDS);

const normalizeEmail = (email) => email.trim().toLowerCase();

export const toPublicUser = (user) => ({ id: user.id, name: user.name, email: user.email });

export const signToken = (user) =>
  jwt.sign({ sub: user.id }, config.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: config.JWT_EXPIRES_IN,
  });

const isValidPassword = (password) =>
  typeof password === 'string' &&
  password.length >= MIN_PASSWORD_LENGTH &&
  password.length <= MAX_PASSWORD_LENGTH;

export const registerUser = async ({ name, email, password } = {}) => {
  if (!isStringWithin(name, 80)) throw new AppError('Name is required (max 80 characters)', 400);
  if (!isValidEmail(email)) throw new AppError('A valid email is required', 400);
  if (!isValidPassword(password)) {
    throw new AppError(
      `Password must be ${MIN_PASSWORD_LENGTH} to ${MAX_PASSWORD_LENGTH} characters`,
      400
    );
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  try {
    const user = await User.create({
      name: name.trim(),
      email: normalizeEmail(email),
      passwordHash,
    });
    return { user: toPublicUser(user), token: signToken(user) };
  } catch (error) {
    if (error.code === 11000) throw new AppError('Email is already registered', 409);
    throw error;
  }
};

export const loginUser = async ({ email, password } = {}) => {
  const invalid = new AppError('Invalid email or password', 401);
  if (!isValidEmail(email) || typeof password !== 'string') throw invalid;

  const user = await User.findOne({ email: normalizeEmail(email) }).select('+passwordHash');
  const isMatch = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

  if (!user || !isMatch) throw invalid;
  return { user: toPublicUser(user), token: signToken(user) };
};

export const getUserFromToken = async (token) => {
  let payload;
  try {
    payload = jwt.verify(token, config.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new AppError('Invalid or expired token', 401);
  }

  const user = await User.findById(payload.sub);
  if (!user) throw new AppError('User no longer exists', 401);
  return user;
};