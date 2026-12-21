import { Router } from 'express';
import { getStatuses, getIncidents } from '../controllers/status.controller.js';


const router = Router();

router.get('/', getStatuses);
router.get('/incidents', getIncidents);

export default router;