import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { queueEmail, getEmailJobStatus } from '../services/emailService.js';

export const createEmail = asyncHandler(async (req, res) => {
  // These come after the spread so a client can never override them from the body
  const job = await queueEmail({
    ...req.body,
    replyTo: req.user.email,
    senderName: req.user.name,
    userId: req.user.id,
  });
  sendSuccess(res, { jobId: job.id }, 'Email queued', 202);
});

export const getEmailStatus = asyncHandler(async (req, res) => {
  sendSuccess(res, await getEmailJobStatus(req.params.id, req.user.id));
});