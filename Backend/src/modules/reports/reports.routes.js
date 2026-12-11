import { Router } from 'express';
import { getPrisma } from '../../shared/prisma.js';
import { requireRole, requireSession } from '../auth/auth.middleware.js';

const router = Router();
const ownReportFields = {
  id: true, reason: true, status: true, createdAt: true,
  reportedUser: { select: { id: true, name: true } },
  reportedJobPost: { select: { id: true, title: true, status: true } },
  reviews: { select: { action: true, reviewedAt: true }, orderBy: { reviewedAt: 'desc' } },
};

router.use(requireSession, requireRole('RECRUITER', 'FINDER'));

router.get('/mine', async (req, res) => {
  const reports = await getPrisma().report.findMany({
    where: { reporterId: req.auth.user.id }, select: ownReportFields,
    orderBy: { createdAt: 'desc' },
  });
  res.json({ reports });
});

router.get('/:reportId', async (req, res) => {
  const report = await getPrisma().report.findFirst({
    where: { id: req.params.reportId, reporterId: req.auth.user.id }, select: ownReportFields,
  });
  if (!report) return res.status(404).json({ error: 'Report not found' });
  res.json({ report });
});

function validTarget(id) {
  return typeof id === 'string' && id === id.trim() && id.length > 0 && id.length <= 191;
}

router.post('/', async (req, res) => {
  const { reportedUserId, reportedJobPostId, reason } = req.body ?? {};
  const hasUser = reportedUserId != null;
  const hasJob = reportedJobPostId != null;
  if (hasUser === hasJob || (hasUser && !validTarget(reportedUserId))
      || (hasJob && !validTarget(reportedJobPostId))) {
    return res.status(400).json({ error: 'Provide exactly one valid report target' });
  }
  if (typeof reason !== 'string' || !reason.trim() || reason.trim().length > 16000) {
    return res.status(400).json({ error: 'A report reason is required' });
  }

  const target = hasUser
    ? await getPrisma().user.findUnique({
      where: { id: reportedUserId, role: { in: ['RECRUITER', 'FINDER'] } }, select: { id: true },
    })
    : await getPrisma().jobPost.findUnique({
      where: { id: reportedJobPostId, status: { not: 'DELETED' } }, select: { id: true },
    });
  if (!target) return res.status(404).json({ error: 'Report target not found' });

  try {
    const report = await getPrisma().report.create({
      data: {
        reporterId: req.auth.user.id,
        ...(hasUser ? { reportedUserId: target.id } : { reportedJobPostId: target.id }),
        reason: reason.trim(),
      },
    });
    res.status(201).json({ report });
  } catch (error) {
    if (error.code !== 'P2003') throw error;
    res.status(404).json({ error: 'Report target not found' });
  }
});

export default router;
