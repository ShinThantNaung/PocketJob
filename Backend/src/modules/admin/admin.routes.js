import { Router } from 'express';
import { notImplemented } from '../../shared/not-implemented.js';

const router = Router();

router.get('/reports', notImplemented);
router.get('/reports/:reportId', notImplemented);
router.post('/reports/:reportId/reviews', notImplemented);

export default router;
