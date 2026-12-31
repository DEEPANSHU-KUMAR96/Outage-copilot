import { Router } from 'express';
import { createLink, getConnection, disconnect } from '../controllers/telegram.controller.js';
import { telegramLimiter } from '../middlewares/rateLimiters.js';

const router = Router();

router.get('/', getConnection);
router.post('/link', telegramLimiter, createLink);
router.delete('/', disconnect);

export default router;