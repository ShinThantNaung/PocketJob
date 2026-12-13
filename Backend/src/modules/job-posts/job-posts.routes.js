import { Router } from 'express';
import { z } from 'zod';
import { HttpException } from '../../shared/http-exception.js';
import { getPrisma } from '../../shared/prisma.js';
import { validateRequest } from '../../shared/validate-request.js';
import { requireRole, requireSession } from '../auth/auth.middleware.js';

const router = Router();
const recruiterOnly = requireRole('RECRUITER');
const shortText = z.string().trim().min(1).max(191);
const postParams = z.strictObject({ jobPostId: shortText });
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const schedule = z.strictObject({ dayOfWeek: z.number().int().min(0).max(6), startTime: time, endTime: time })
  .refine(row => row.endTime > row.startTime, 'End time must be after start time');
const postFields = z.strictObject({
  title: shortText,
  description: z.string().trim().min(1).max(10000),
  location: shortText,
  contact: shortText,
  wage: z.number().min(0).max(99999999.99).nullable(),
  wageUnit: shortText.nullable(),
  vacancyCount: z.number().int().min(1).max(2147483647),
  schedules: z.array(schedule).min(1).max(42),
});
const postUpdate = postFields.extend({ status: z.enum(['RECRUITING', 'FULL']).optional() }).partial()
  .refine(value => Object.keys(value).length > 0, 'Provide at least one post field');
const positiveInteger = z.string().regex(/^\d{1,6}$/).transform(Number);
const postQuery = z.strictObject({
  q: z.string().trim().max(191).optional(),
  status: z.enum(['RECRUITING', 'FULL']).optional(),
  page: positiveInteger.pipe(z.number().int().min(1)).optional(),
  limit: positiveInteger.pipe(z.number().int().min(1).max(100)).optional(),
});
const postInclude = {
  recruiter: { select: { id: true, name: true, profile: { select: { avatar: true } } } },
  schedules: { orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }] },
};

router.use(requireSession, requireRole('FINDER', 'RECRUITER'));
router.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

router.get('/', validateRequest({ query: postQuery }), async (req, res) => {
  const { q, status, page, limit } = req.validated.query;
  const search = q?.replace(/[\\%_]/g, '\\$&');
  const where = { status: status ?? { not: 'DELETED' } };
  if (search) {
    where.OR = ['title', 'description', 'location'].map(field => ({ [field]: { contains: search } }));
  }
  const take = limit ?? 20;
  const currentPage = page ?? 1;
  const rows = await getPrisma().jobPost.findMany({
    where,
    include: postInclude,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: take + 1,
    skip: (currentPage - 1) * take,
  });
  res.json({ posts: rows.slice(0, take), page: currentPage, hasMore: rows.length > take });
});

router.post('/', recruiterOnly, validateRequest({ body: postFields }), async (req, res) => {
  const { schedules, ...fields } = req.validated.body;
  const post = await getPrisma().jobPost.create({
    data: { ...fields, recruiterId: req.auth.user.id, schedules: { create: schedules } },
    include: postInclude,
  });
  res.status(201).json({ post });
});

router.get('/mine', recruiterOnly, async (req, res) => {
  const posts = await getPrisma().jobPost.findMany({
    where: { recruiterId: req.auth.user.id, status: { not: 'DELETED' } },
    include: postInclude,
    orderBy: { createdAt: 'desc' },
  });
  res.json({ posts });
});

router.route('/:jobPostId')
  .get(validateRequest({ params: postParams }), async (req, res) => {
    const { id, role } = req.auth.user;
    const post = await getPrisma().jobPost.findFirst({
      where: { id: req.validated.params.jobPostId, status: { not: 'DELETED' } },
      include: {
        ...postInclude,
        ...(role === 'FINDER' && { applications: { where: { finderId: id }, select: { id: true, status: true } } }),
      },
    });
    if (!post) throw new HttpException(404, 'Job post not found');
    res.json({ post });
  })
  .patch(recruiterOnly, validateRequest({ params: postParams, body: postUpdate }), async (req, res) => {
    const { schedules, ...fields } = req.validated.body;
    const post = await updateOwnedPost(req, {
      ...fields,
      ...(schedules && { schedules: { deleteMany: {}, create: schedules } }),
    });
    res.json({ post });
  })
  .delete(recruiterOnly, validateRequest({ params: postParams }), async (req, res) => {
    await updateOwnedPost(req, { status: 'DELETED', deletedAt: new Date() });
    res.status(204).end();
  });

async function updateOwnedPost(req, data) {
  try {
    return await getPrisma().$transaction(async tx => {
      const [post] = await tx.$queryRaw`
        SELECT id FROM job_posts
        WHERE id = ${req.validated.params.jobPostId}
          AND recruiter_id = ${req.auth.user.id} AND status <> 'DELETED'
        FOR UPDATE
      `;
      if (!post) throw new HttpException(404, 'Job post not found');
      return tx.jobPost.update({ where: { id: post.id }, data, include: postInclude });
    });
  } catch (error) {
    if (error.code === 'P2025') throw new HttpException(404, 'Job post not found');
    throw error;
  }
}

export default router;
