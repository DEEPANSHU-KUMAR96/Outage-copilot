import { Router } from 'express';
import { createDraft } from '../controllers/ai.controller.js';
import { emailLimiter } from '../middlewares/rateLimiters.js';

const router = Router();

router.post('/draft', emailLimiter, createDraft);

export default router;