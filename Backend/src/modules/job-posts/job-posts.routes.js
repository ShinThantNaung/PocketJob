import { Router } from 'express';
import { notImplemented } from '../../shared/not-implemented.js';
import { requireRole, requireSession } from '../auth/auth.middleware.js';

const router = Router();
const recruiterOnly = requireRole('RECRUITER');

router.use(requireSession, requireRole('FINDER', 'RECRUITER'));
router.route('/').get(notImplemented).post(recruiterOnly, notImplemented);
router.get('/mine', recruiterOnly, notImplemented);
router.route('/:jobPostId')
  .get(notImplemented)
  .patch(recruiterOnly, notImplemented)
  .delete(recruiterOnly, notImplemented);

export default router;
