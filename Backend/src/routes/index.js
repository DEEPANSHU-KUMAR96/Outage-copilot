import { Router } from 'express';
import { getHealth } from '../controllers/health.controller.js';
import emailRoutes from './email.routes.js';
import statusRoutes from './status.routes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/emails', emailRoutes);
router.use('/status', statusRoutes);

export default router;



