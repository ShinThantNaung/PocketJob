import { Router } from 'express';
import adminRouter from './modules/admin/admin.routes.js';
import { applicationsRouter, jobPostApplicationsRouter } from './modules/applications/applications.routes.js';
import authRouter from './modules/auth/auth.routes.js';
import jobPostsRouter from './modules/job-posts/job-posts.routes.js';
import notificationsRouter from './modules/notifications/notifications.routes.js';
import profilesRouter from './modules/profiles/profiles.routes.js';
import reportsRouter from './modules/reports/reports.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

router.use('/auth', authRouter);
router.use('/profiles', profilesRouter);
router.use('/job-posts/:jobPostId/applications', jobPostApplicationsRouter);
router.use('/job-posts', jobPostsRouter);
router.use('/applications', applicationsRouter);
router.use('/notifications', notificationsRouter);
router.use('/reports', reportsRouter);
router.use('/admin', adminRouter);

export default router;
