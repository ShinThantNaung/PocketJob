import { Router } from 'express';
import { validateRequest } from '../../shared/validate-request.js';
import { requireRole, requireSession } from '../auth/auth.middleware.js';
import {
  createApplication,
  downloadApplicationCv,
  getOwnApplication,
  listJobPostApplications,
  updateApplicationStatus,
} from './applications.service.js';
import { applicationIdParams, applicationStatusPatch, jobPostIdParams } from './applications.validation.js';

export const jobPostApplicationsRouter = Router({ mergeParams: true });

jobPostApplicationsRouter.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

jobPostApplicationsRouter.route('/')
  .get(
    requireSession,
    requireRole('RECRUITER'),
    validateRequest({ params: jobPostIdParams }),
    async (req, res) => {
      const applications = await listJobPostApplications(req.auth.user.id, req.validated.params.jobPostId);
      res.json({ applications });
    },
  )
  .post(
    requireSession,
    requireRole('FINDER'),
    validateRequest({ params: jobPostIdParams }),
    async (req, res) => {
      const application = await createApplication(req.auth.user.id, req.validated.params.jobPostId);
      res.status(201).json({ application });
    },
  );

export const applicationsRouter = Router();

applicationsRouter.get(
  '/:applicationId',
  requireSession,
  requireRole('FINDER'),
  validateRequest({ params: applicationIdParams }),
  async (req, res) => {
    const application = await getOwnApplication(req.auth.user.id, req.validated.params.applicationId);
    res.json({ application });
  },
);

applicationsRouter.use(requireSession, requireRole('RECRUITER'));
applicationsRouter.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
applicationsRouter.patch(
  '/:applicationId/status',
  validateRequest({ params: applicationIdParams, body: applicationStatusPatch }),
  async (req, res) => {
    const application = await updateApplicationStatus(
      req.auth.user.id,
      req.validated.params.applicationId,
      req.validated.body.status,
    );
    res.json({ application });
  },
);
applicationsRouter.get(
  '/:applicationId/cv',
  validateRequest({ params: applicationIdParams }),
  async (req, res) => {
    const cv = await downloadApplicationCv(req.auth.user.id, req.validated.params.applicationId);
    res.attachment(cv.name).type(cv.type).set('X-Content-Type-Options', 'nosniff').send(cv.bytes);
  },
);
