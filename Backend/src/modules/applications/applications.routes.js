import { Router } from 'express';
import { notImplemented } from '../../shared/not-implemented.js';

export const jobPostApplicationsRouter = Router({ mergeParams: true });

jobPostApplicationsRouter.route('/').get(notImplemented).post(notImplemented);

export const applicationsRouter = Router();

applicationsRouter.patch('/:applicationId/status', notImplemented);
applicationsRouter.get('/:applicationId/cv', notImplemented);
