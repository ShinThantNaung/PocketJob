import { Router } from 'express';
import { notImplemented } from '../../shared/not-implemented.js';
import { requireRole, requireSession } from '../auth/auth.middleware.js';

export const jobPostApplicationsRouter = Router({ mergeParams: true });

jobPostApplicationsRouter.route('/')
  .get(requireSession, requireRole('RECRUITER'), notImplemented)
  .post(requireSession, requireRole('FINDER'), notImplemented);

export const applicationsRouter = Router();

applicationsRouter.use(requireSession, requireRole('RECRUITER'));
applicationsRouter.patch('/:applicationId/status', notImplemented);
applicationsRouter.get('/:applicationId/cv', notImplemented);
