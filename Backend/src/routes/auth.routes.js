import { Router } from 'express';
import { register, login, logout, getMe, googleLogin } from '../controllers/auth.controller.js';
import { protect } from '../middlewares/auth.js';
import { authLimiter } from '../middlewares/rateLimiters.js';

const router = Router();

router.post('/google', authLimiter, googleLogin);
router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);

export default router;