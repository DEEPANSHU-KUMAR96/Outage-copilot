import { sendWithBrevo } from '../providers/brevo.provider.js';
import { AppError } from '../utils/AppError.js';
import { isValidEmail, isNonEmptyString } from '../utils/validators.js';
import { logger } from '../utils/logger.js';

const validateEmail = ({ to, subject, html, text }) => {
  if (!isValidEmail(to)) throw new AppError('Invalid recipient email', 400);
  if (!isNonEmptyString(subject)) throw new AppError('Subject is required', 400);
  if (!isNonEmptyString(html) && !isNonEmptyString(text)) {
    throw new AppError('Email body (html or text) is required', 400);
  }
};

export const sendEmail = async (email) => {
  validateEmail(email);

  const result = await sendWithBrevo({ ...email, to: email.to.trim() });

  logger.info(`Email sent via ${result.provider} to ${email.to} (id: ${result.messageId})`);
  return result;
};