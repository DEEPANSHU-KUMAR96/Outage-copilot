import { Router } from 'express';
import { getHealth } from '../controllers/health.controller.js';
import authRoutes from './auth.routes.js';
import statusRoutes from './status.routes.js';
import emailRoutes from './email.routes.js';
import aiRoutes from './ai.routes.js';
import { protect } from '../middlewares/auth.js';
import telegramRoutes from './telegram.routes.js';


const router = Router();

router.get('/health', getHealth);
router.use('/auth', authRoutes);
router.use('/status', statusRoutes);
router.use('/emails', protect, emailRoutes);
router.use('/ai', protect, aiRoutes);
router.use('/telegram', protect, telegramRoutes);

export default router;