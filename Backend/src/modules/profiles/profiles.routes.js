import { Router } from 'express';
import { notImplemented } from '../../shared/not-implemented.js';
import { requireRole, requireSession } from '../auth/auth.middleware.js';

const router = Router();

router.use(requireSession, requireRole('FINDER', 'RECRUITER'));

router.route('/me').get(notImplemented).patch(notImplemented);
router.route('/me/cv').get(notImplemented).put(notImplemented).delete(notImplemented);
router.get('/:userId', notImplemented);

export default router;
