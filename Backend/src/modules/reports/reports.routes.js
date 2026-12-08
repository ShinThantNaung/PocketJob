import { Router } from 'express';
import { notImplemented } from '../../shared/not-implemented.js';
import { requireRole, requireSession } from '../auth/auth.middleware.js';

const router = Router();

router.post('/', requireSession, requireRole('FINDER', 'RECRUITER'), notImplemented);

export default router;
