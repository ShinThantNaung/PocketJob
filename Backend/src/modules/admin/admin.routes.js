import { Router } from 'express';
import { notImplemented } from '../../shared/not-implemented.js';
import { requireRole, requireSession } from '../auth/auth.middleware.js';

const router = Router();

router.use(requireSession, requireRole('ADMIN'));

router.get('/reports', notImplemented);
router.get('/reports/:reportId', notImplemented);
router.post('/reports/:reportId/reviews', notImplemented);

export default router;
