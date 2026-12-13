import { HttpException } from '../../shared/http-exception.js';
import { getPrisma } from '../../shared/prisma.js';

const notificationFields = {
  id: true,
  type: true,
  title: true,
  message: true,
  targetPath: true,
  isRead: true,
  createdAt: true,
};

/**
 * Internal helper for feature modules that need to notify a finder or recruiter.
 * Notifications are intentionally created server-side; users cannot create them
 * through the public API.
 */
export function createNotification(userId, { type, title, message, targetPath }, db = getPrisma()) {
  return db.notification.create({
    data: { userId, type, title, message, targetPath },
    select: notificationFields,
  });
}

export async function listNotifications(userId, { page = 1, limit = 20 } = {}, db = getPrisma()) {
  const rows = await db.notification.findMany({
    where: { userId },
    select: notificationFields,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit + 1,
    skip: (page - 1) * limit,
  });
  return { notifications: rows.slice(0, limit), page, hasMore: rows.length > limit };
}

export async function getUnreadNotificationCount(userId, db = getPrisma()) {
  const unreadCount = await db.notification.count({ where: { userId, isRead: false } });
  return unreadCount;
}

export async function markNotificationRead(userId, notificationId, db = getPrisma()) {
  const notification = await db.notification.findFirst({
    where: { id: notificationId, userId },
    select: { id: true },
  });
  if (!notification) throw new HttpException(404, 'Notification not found');

  return db.notification.update({
    where: { id: notificationId },
    data: { isRead: true },
    select: notificationFields,
  });
}

export async function markAllNotificationsRead(userId, db = getPrisma()) {
  const { count } = await db.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
  return count;
}
