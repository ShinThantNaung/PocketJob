import { z } from 'zod';

const notificationId = z.string({ error: 'A valid notification ID is required' })
  .trim()
  .min(1, 'A valid notification ID is required')
  .max(191, 'A valid notification ID is required');

export const notificationIdParams = z.strictObject({ notificationId });

const positiveInteger = z.string().regex(/^\d{1,6}$/).transform(Number)
  .pipe(z.number().int().min(1));
export const notificationListQuery = z.strictObject({
  page: positiveInteger.optional(),
  limit: positiveInteger.pipe(z.number().max(100)).optional(),
});
