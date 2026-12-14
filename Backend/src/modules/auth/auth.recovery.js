import { createHash, randomBytes } from 'node:crypto';
import nodemailer from 'nodemailer';
import { HttpException } from '../../shared/http-exception.js';
import { getPrisma } from '../../shared/prisma.js';
import { logger } from '../../shared/logger.js';
import { hashPassword } from './auth.passwords.js';
import { updatePasswordAndRevokeSessions } from './auth.service.js';

const resetLifetime = 15 * 60 * 1000;
let transport;

function digestToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function invalidResetToken() {
  return new HttpException(400, 'Invalid or expired password reset token');
}

export function queuePasswordReset(email) {
  const { AUTH_SMTP_URL, AUTH_MAIL_FROM, FRONTEND_URL } = process.env;
  if (!AUTH_SMTP_URL || !AUTH_MAIL_FROM || !FRONTEND_URL) {
    throw new HttpException(503, 'Password reset email is unavailable');
  }

  const resetPage = new URL('/reset-password', FRONTEND_URL);
  if (!['https:', 'http:'].includes(resetPage.protocol)) {
    throw new Error('FRONTEND_URL must use HTTP or HTTPS');
  }
  transport ??= nodemailer.createTransport(AUTH_SMTP_URL);

  setImmediate(() => {
    sendPasswordReset(email, resetPage, AUTH_MAIL_FROM).catch(() => {
      logger.error('Could not process password reset email');
    });
  });
}

async function sendPasswordReset(email, resetPage, from) {
  const prisma = getPrisma();
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, passwordVersion: true },
  });
  if (!user) {
    return;
  }

  const token = randomBytes(32).toString('base64url');
  const reset = {
    tokenHash: digestToken(token),
    expiresAt: new Date(Date.now() + resetLifetime),
    passwordVersion: user.passwordVersion,
  };

  await prisma.passwordReset.upsert({
    where: { userId: user.id },
    create: { userId: user.id, ...reset },
    update: reset,
  });

  resetPage.hash = new URLSearchParams({ token }).toString();
  await transport.sendMail({
    from,
    to: { address: user.email, name: '' },
    subject: 'Reset your PocketJob password',
    text: `Open this link within 15 minutes to reset your password: ${resetPage.href}\n\nIf you did not request a reset, you can ignore this email.`,
  });
}

export async function resetPassword(token, newPassword) {
  const prisma = getPrisma();
  const tokenHash = digestToken(token);
  const reset = await prisma.passwordReset.findUnique({ where: { tokenHash } });
  if (!reset || reset.expiresAt <= new Date()) {
    throw invalidResetToken();
  }

  const passwordHash = await hashPassword(newPassword);
  await prisma.$transaction(async (tx) => {
    if (!(await updatePasswordAndRevokeSessions(tx, reset.userId, reset.passwordVersion, passwordHash))) {
      throw invalidResetToken();
    }
    const { count } = await tx.passwordReset.deleteMany({
      where: { tokenHash, expiresAt: { gt: new Date() } },
    });
    if (count === 0) {
      throw invalidResetToken();
    }
  });
}
