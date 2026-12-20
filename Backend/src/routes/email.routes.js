import { Router } from 'express';
import { createEmail, getEmailStatus } from '../controllers/email.controller.js';

const router = Router();

router.post('/', createEmail);
router.get('/:id', getEmailStatus);

export default router;