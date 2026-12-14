import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import { Resend } from 'resend';
import { HttpException } from '../../shared/http-exception.js';
import { getPrisma } from '../../shared/prisma.js';
import { logger } from '../../shared/logger.js';
import { publicUserFields } from './auth.service.js';

const verificationLifetime = 10 * 60 * 1000;
const maximumAttempts = 5;
let resend;

function invalidVerificationCode() {
  return new HttpException(400, 'Invalid or expired verification code');
}

function emailClient() {
  // RESEND_API was used in the original local setup; keep it working while
  // preferring Resend's conventional RESEND_API_KEY name.
  const apiKey = process.env.RESEND_API_KEY || process.env.RESEND_API;
  // Resend permits its onboarding sender for development. Configure a
  // verified domain sender before sending to arbitrary production addresses.
  const from = process.env.RESEND_FROM_EMAIL || 'PocketJob <onboarding@resend.dev>';
  if (!apiKey) {
    throw new HttpException(503, 'Email verification is unavailable');
  }

  resend ??= new Resend(apiKey);
  return { client: resend, from };
}

function generateCode() {
  return String(randomInt(100000, 1_000_000));
}

function digestCode(userId, code) {
  return createHash('sha256').update(`${userId}:${code}`).digest('hex');
}

function codesMatch(left, right) {
  return timingSafeEqual(Buffer.from(left), Buffer.from(right));
}

export function ensureVerificationEmailIsConfigured() {
  emailClient();
}

async function deliverCode(email, code) {
  const { client, from } = emailClient();
  try {
    const { error } = await client.emails.send({
      from,
      to: [email],
      subject: 'Your PocketJob verification code',
      text: `Your PocketJob verification code is ${code}. It expires in 10 minutes.`,
      html: `<p>Your PocketJob verification code is:</p><p style="font-size: 28px; font-weight: 700; letter-spacing: 0.2em;">${code}</p><p>This code expires in 10 minutes.</p>`,
    });
    if (error) {
      logger.error({ reason: error.message }, 'Resend rejected verification email');
      throw new HttpException(503, 'Email verification is unavailable');
    }
  } catch (error) {
    if (error instanceof HttpException) {
      throw error;
    }
    logger.error({ err: error }, 'Could not send verification email');
    throw new HttpException(503, 'Email verification is unavailable');
  }
}

export async function sendEmailVerification(user) {
  const code = generateCode();
  const sentAt = new Date();
  const verification = {
    codeHash: digestCode(user.id, code),
    expiresAt: new Date(sentAt.getTime() + verificationLifetime),
    attempts: 0,
    sentAt,
  };

  await getPrisma().emailVerification.upsert({
    where: { userId: user.id },
    create: { userId: user.id, ...verification },
    update: verification,
  });

  await deliverCode(user.email, code);
}

export async function resendEmailVerification(email) {
  const user = await getPrisma().user.findUnique({
    where: { email },
    select: { id: true, email: true, emailVerifiedAt: true },
  });
  if (!user || user.emailVerifiedAt) {
    return;
  }

  await sendEmailVerification(user);
}

export async function verifyEmailVerification({ email, code }) {
  const prisma = getPrisma();
  const now = new Date();
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, emailVerifiedAt: true },
  });
  if (!user || user.emailVerifiedAt) {
    throw invalidVerificationCode();
  }

  const verification = await prisma.emailVerification.findUnique({ where: { userId: user.id } });
  if (!verification || verification.expiresAt <= now || verification.attempts >= maximumAttempts) {
    if (verification?.expiresAt <= now) {
      await prisma.emailVerification.deleteMany({ where: { userId: user.id, expiresAt: { lte: now } } });
    }
    throw invalidVerificationCode();
  }

  if (!codesMatch(digestCode(user.id, code), verification.codeHash)) {
    await prisma.emailVerification.updateMany({
      where: { userId: user.id, attempts: { lt: maximumAttempts } },
      data: { attempts: { increment: 1 } },
    });
    throw invalidVerificationCode();
  }

  return prisma.$transaction(async (tx) => {
    const current = await tx.emailVerification.findUnique({ where: { userId: user.id } });
    if (!current || current.expiresAt <= now || current.attempts >= maximumAttempts
      || !codesMatch(digestCode(user.id, code), current.codeHash)) {
      throw invalidVerificationCode();
    }

    await tx.user.update({ where: { id: user.id }, data: { emailVerifiedAt: now } });
    await tx.emailVerification.delete({ where: { userId: user.id } });
    return tx.user.findUniqueOrThrow({ where: { id: user.id }, select: publicUserFields });
  });
}
