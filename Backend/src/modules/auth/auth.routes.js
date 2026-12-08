import { Router } from 'express';
import { validateRequest } from '../../shared/validate-request.js';
import { limitAuthRequests, requireSession } from './auth.middleware.js';
import { queuePasswordReset, resetPassword } from './auth.recovery.js';
import { changePassword, login, logout, register } from './auth.service.js';
import {
  changePasswordBody, forgotPasswordBody, loginBody, registrationBody, resetPasswordBody,
} from './auth.validation.js';

const router = Router();

router.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

router.post('/register', limitAuthRequests(), validateRequest({ body: registrationBody }), async (req, res) => {
  const user = await register(req.validated.body);
  res.status(201).json({ user });
});

router.post('/login', limitAuthRequests(), validateRequest({ body: loginBody }), async (req, res) => {
  const { email, password } = req.validated.body;
  res.json(await login(email, password));
});

router.post('/logout', requireSession, async (req, res) => {
  await logout(req.auth);
  res.status(204).end();
});

router.get('/session', requireSession, (req, res) => {
  res.json({ user: req.auth.user });
});

router.post('/password/forgot', limitAuthRequests(), validateRequest({ body: forgotPasswordBody }), (req, res) => {
  queuePasswordReset(req.validated.body.email);
  res.status(202).json({ message: 'If an account exists, a password reset link will be sent.' });
});

router.post('/password/reset', limitAuthRequests(), validateRequest({ body: resetPasswordBody }), async (req, res) => {
  const { token, newPassword } = req.validated.body;
  await resetPassword(token, newPassword);
  res.status(204).end();
});

router.post('/password/change', limitAuthRequests(), requireSession, validateRequest({ body: changePasswordBody }), async (req, res) => {
  const { currentPassword, newPassword } = req.validated.body;
  await changePassword(req.auth, currentPassword, newPassword);
  res.status(204).end();
});

export default router;
