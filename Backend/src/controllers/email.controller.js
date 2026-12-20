import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { queueEmail, getEmailJobStatus } from '../services/emailService.js';

export const createEmail = asyncHandler(async (req, res) => {
  const job = await queueEmail(req.body);
  sendSuccess(res, { jobId: job.id }, 'Email queued', 202);
});

export const getEmailStatus = asyncHandler(async (req, res) => {
  const status = await getEmailJobStatus(req.params.id);
  sendSuccess(res, status);
});