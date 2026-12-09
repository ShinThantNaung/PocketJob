import { z } from 'zod';

const notificationId = z.string({ error: 'A valid notification ID is required' })
  .trim()
  .min(1, 'A valid notification ID is required')
  .max(191, 'A valid notification ID is required');

export const notificationIdParams = z.strictObject({ notificationId });
