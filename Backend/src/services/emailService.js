import { sendWithBrevo } from '../providers/brevo.provider.js';
import { emailQueue } from '../queues/emailQueue.js';
import { JOB_NAMES } from '../constants/queueNames.js';
import { AppError } from '../utils/AppError.js';
import { isValidEmail, isNonEmptyString, toSafeDisplayName } from '../utils/validators.js';
import { logger } from '../utils/logger.js';

const validateEmail = ({ to, subject, html, text, replyTo }) => {
  if (!isValidEmail(to)) throw new AppError('Invalid recipient email', 400);
  if (replyTo && !isValidEmail(replyTo)) throw new AppError('Invalid reply-to email', 400);
  if (!isNonEmptyString(subject)) throw new AppError('Subject is required', 400);
  if (!isNonEmptyString(html) && !isNonEmptyString(text)) {
    throw new AppError('Email body (html or text) is required', 400);
  }
};

// this function is called by the worker to send the email
export const sendEmail = async (email) => {
  validateEmail(email);

  const result = await sendWithBrevo({ ...email, to: email.to.trim() });

  logger.info(`Email sent via ${result.provider} to ${email.to} (id: ${result.messageId})`);
  return result;
};

// this function is called by the controller to queue the email for sending
// Adds the email to the queue. Controllers call this.
export const queueEmail = async ({ to, subject, html, text, replyTo, senderName, userId }) => {
  const email = { to, subject, html, text, replyTo };
  validateEmail(email);

  const job = await emailQueue.add(JOB_NAMES.SEND_EMAIL, {
    ...email,
    to: to.trim(),
    senderName: toSafeDisplayName(senderName),
    userId,
  });

  logger.info(`Email queued for ${email.to} (job: ${job.id})`);
  return job;
};

export const getEmailJobStatus = async (jobId, userId) => {
  const job = await emailQueue.getJob(jobId);

  // Same 404 for "missing" and "not yours", so job ids of other users can't be probed
  if (!job || job.data.userId !== userId) throw new AppError('Email job not found', 404);

  return {
    id: job.id,
    state: await job.getState(),
    attemptsMade: job.attemptsMade,
    failedReason: job.failedReason || null,
  };
};