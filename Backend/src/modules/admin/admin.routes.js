import { Router } from 'express';
import { getPrisma } from '../../shared/prisma.js';
import { requireRole, requireSession } from '../auth/auth.middleware.js';
import { createNotification } from '../notifications/notifications.service.js';

const router = Router();

const statuses = ['PENDING', 'REVIEWED', 'DISMISSED'];
const actions = ['NO_ACTION', 'DELETE_POST', 'OTHER'];
const userSummary = { select: { id: true, name: true, role: true } };
const targets = {
  reporter: userSummary,
  reportedUser: userSummary,
  reportedJobPost: { select: { id: true, title: true, status: true, recruiterId: true } },
};

router.use(requireSession, requireRole('ADMIN'));

router.get('/reports', async (req, res) => {
  const { status, page = '1', limit = '20' } = req.query;
  if ((status !== undefined && !statuses.includes(status))
      || typeof page !== 'string' || !/^\d{1,6}$/.test(page) || Number(page) < 1
      || typeof limit !== 'string' || !/^\d{1,3}$/.test(limit)
      || Number(limit) < 1 || Number(limit) > 100) {
    return res.status(400).json({ error: 'Invalid report filters or pagination' });
  }
  const reports = await getPrisma().report.findMany({
    where: { status }, include: targets, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: Number(limit), skip: (Number(page) - 1) * Number(limit),
  });
  res.json({ reports });
});

router.get('/reports/:reportId', async (req, res) => {
  const report = await getPrisma().report.findUnique({
    where: { id: req.params.reportId },
    include: {
      ...targets,
      reportedJobPost: {
        select: { ...targets.reportedJobPost.select, description: true, location: true },
      },
      reviews: { include: { admin: userSummary }, orderBy: [{ reviewedAt: 'desc' }, { id: 'desc' }] },
    },
  });
  if (!report) return res.status(404).json({ error: 'Report not found' });
  res.json({ report });
});

router.post('/reports/:reportId/reviews', async (req, res) => {
  const { action, status, adminNote = null } = req.body ?? {};
  if (!actions.includes(action) || !['REVIEWED', 'DISMISSED'].includes(status)
      || (status === 'DISMISSED' && action !== 'NO_ACTION')
      || (adminNote !== null && (typeof adminNote !== 'string' || adminNote.trim().length > 16000))) {
    return res.status(400).json({ error: 'Invalid review status, action or note' });
  }

  const id = req.params.reportId;
  const result = await getPrisma().$transaction(async (tx) => {
    // Serialize follow-up decisions for this report, including concurrent requests.
    const [locked] = await tx.$queryRaw`SELECT id FROM reports WHERE id = ${id} FOR UPDATE`;
    if (!locked) return { code: 404, error: 'Report not found' };
    const report = await tx.report.findUnique({
      where: { id }, select: { status: true, reportedJobPostId: true, reporterId: true },
    });
    if (action === 'DELETE_POST' && !report.reportedJobPostId) {
      return { code: 400, error: 'Only job post reports can remove a post' };
    }
    if (report.status !== 'PENDING') {
      // Resolved reports may receive an annotated follow-up, preserving prior decisions.
      if (status !== report.status || action !== 'OTHER' || !adminNote?.trim()) {
        return { code: 409, error: 'Report has already been resolved' };
      }
      const previous = await tx.reportReview.findFirst({
        where: { reportId: id }, orderBy: [{ reviewedAt: 'desc' }, { id: 'desc' }],
        select: { action: true, adminNote: true },
      });
      if (previous?.action === action && previous.adminNote === adminNote.trim()) {
        return { code: 409, error: 'This follow-up is already recorded' };
      }
    } else {
      await tx.report.update({ where: { id }, data: { status } });
    }

    if (action === 'DELETE_POST') {
      await tx.jobPost.updateMany({
        where: { id: report.reportedJobPostId, status: { not: 'DELETED' } },
        data: { status: 'DELETED', deletedAt: new Date() },
      });
    }
    const review = await tx.reportReview.create({
      data: { reportId: id, adminId: req.auth.user.id, action, adminNote: adminNote?.trim() || null },
    });
    if (report.status === 'PENDING') {
      await createNotification(report.reporterId, {
        type: 'REPORT_REVIEWED', title: 'Report reviewed',
        message: `Your report has been ${status === 'DISMISSED' ? 'dismissed' : 'reviewed'}.`,
        targetPath: `/reports/${id}`,
      }, tx);
    }
    return { code: 201, review, status };
  });
  if (result.error) return res.status(result.code).json({ error: result.error });
  res.status(201).json({ review: result.review, status: result.status });
});

export default router;
