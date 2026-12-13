import { Router } from 'express';
import { validateRequest } from '../../shared/validate-request.js';
import { requireRole, requireSession } from '../auth/auth.middleware.js';
import {
  getUnreadNotificationCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from './notifications.service.js';
import { notificationIdParams, notificationListQuery } from './notifications.validation.js';

const router = Router();

router.use(requireSession, requireRole('FINDER', 'RECRUITER'));
router.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

router.get('/', validateRequest({ query: notificationListQuery }), async (req, res) => {
  res.json(await listNotifications(req.auth.user.id, req.validated.query));
});

router.get('/unread-count', async (req, res) => {
  const unreadCount = await getUnreadNotificationCount(req.auth.user.id);
  res.json({ unreadCount });
});

router.patch('/read-all', async (req, res) => {
  const updatedCount = await markAllNotificationsRead(req.auth.user.id);
  res.json({ updatedCount });
});

router.patch(
  '/:notificationId/read',
  validateRequest({ params: notificationIdParams }),
  async (req, res) => {
    const notification = await markNotificationRead(req.auth.user.id, req.validated.params.notificationId);
    res.json({ notification });
  },
);

export default router;
