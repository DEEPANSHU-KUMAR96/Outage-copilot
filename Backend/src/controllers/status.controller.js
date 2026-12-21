import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { getAllStatuses, getRecentIncidents } from '../services/statusService.js';

export const getStatuses = asyncHandler(async (req, res) => {
  sendSuccess(res, await getAllStatuses());
});

export const getIncidents = asyncHandler(async (req, res) => {
  sendSuccess(res, await getRecentIncidents());
});