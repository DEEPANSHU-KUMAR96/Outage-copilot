import { Router } from 'express';
import { createDraft } from '../controllers/ai.controller.js';

const router = Router();

router.post('/draft', createDraft);

export default router;