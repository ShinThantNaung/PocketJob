import { Router } from 'express';
import { validateRequest } from '../../shared/validate-request.js';
import { requireRole, requireSession } from '../auth/auth.middleware.js';
import { profilePatch } from './profiles.validation.js';
import { receiveCv } from './cv-storage.js';
import { deleteCv, downloadCv, getOwnProfile, getPublicProfile, updateProfile, uploadCv } from './profiles.service.js';

const router = Router();

router.use(requireSession, requireRole('FINDER', 'RECRUITER'));

router.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

router.get('/me', async (req, res) => {
  res.json({ profile: await getOwnProfile(req.auth.user.id) });
});

router.patch('/me', validateRequest({ body: profilePatch }), async (req, res) => {
  res.json({ profile: await updateProfile(req.auth.user.id, req.validated.body) });
});

router.get('/me/cv', async (req, res) => {
  const cv = await downloadCv(req.auth.user.id);
  res.attachment(cv.name).type(cv.type).set('X-Content-Type-Options', 'nosniff').send(cv.bytes);
});

router.put('/me/cv', receiveCv, async (req, res) => {
  res.json({ cv: await uploadCv(req.auth.user.id, req.file) });
});

router.delete('/me/cv', async (req, res) => {
  await deleteCv(req.auth.user.id);
  res.status(204).end();
});

router.get('/:userId', async (req, res) => {
  res.json({ profile: await getPublicProfile(req.params.userId) });
});

export default router;
