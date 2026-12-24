import { Router } from 'express';
import { createEmail, getEmailStatus } from '../controllers/email.controller.js';
import { emailLimiter } from '../middlewares/rateLimiters.js';

const router = Router();

router.post('/', emailLimiter, createEmail);
router.get('/:id', emailLimiter, getEmailStatus);

export default router;