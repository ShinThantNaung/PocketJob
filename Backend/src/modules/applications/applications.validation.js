import { z } from 'zod';

const id = z.string({ error: 'A valid resource ID is required' })
  .trim()
  .min(1, 'A valid resource ID is required')
  .max(191, 'A valid resource ID is required');

export const jobPostIdParams = z.strictObject({ jobPostId: id });
export const applicationIdParams = z.strictObject({ applicationId: id });

export const applicationStatusPatch = z.strictObject({
  status: z.enum(['PENDING', 'ACCEPTED', 'REJECTED']),
});
