import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { queueEmail, getEmailJobStatus } from '../services/emailService.js';

export const createEmail = asyncHandler(async (req, res) => {
  // userId comes after the spread so a client can't override it from the body
  const job = await queueEmail({ ...req.body, userId: req.user.id });
  sendSuccess(res, { jobId: job.id }, 'Email queued', 202);
});

export const getEmailStatus = asyncHandler(async (req, res) => {
  sendSuccess(res, await getEmailJobStatus(req.params.id, req.user.id));
});