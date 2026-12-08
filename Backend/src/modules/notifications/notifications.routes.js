import { Router } from 'express';
import { notImplemented } from '../../shared/not-implemented.js';
import { requireRole, requireSession } from '../auth/auth.middleware.js';

const router = Router();

router.use(requireSession, requireRole('FINDER', 'RECRUITER'));

router.get('/', notImplemented);
router.get('/unread-count', notImplemented);
router.patch('/read-all', notImplemented);
router.patch('/:notificationId/read', notImplemented);

export default router;
