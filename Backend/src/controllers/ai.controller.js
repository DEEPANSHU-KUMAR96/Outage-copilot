import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { draftEmail } from '../services/aiService.js';

export const createDraft = asyncHandler(async (req, res) => {
  const draft = await draftEmail(req.body);
  sendSuccess(res, draft, 'Draft generated');
});