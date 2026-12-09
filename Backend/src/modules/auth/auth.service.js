import { randomUUID } from 'node:crypto';
import { HttpException } from '../../shared/http-exception.js';
import { getPrisma } from '../../shared/prisma.js';
import { hashPassword, verifyPassword } from './auth.passwords.js';
import { accessTokenLifetime, signAccessToken } from './auth.tokens.js';

export const publicUserFields = {
  id: true, name: true, email: true, role: true, emailVerifiedAt: true,
};

export async function register({ name, email, role, password }) {
  const passwordHash = await hashPassword(password);

  try {
    return await getPrisma().user.create({
      data: { name, email, role, passwordHash },
      select: publicUserFields,
    });
  } catch (error) {
    if (error.code === 'P2002') {
      throw new HttpException(409, 'An account with this email already exists');
    }
    throw error;
  }
}

export async function login(email, password) {
  const prisma = getPrisma();
  const account = await prisma.user.findUnique({
    where: { email },
    select: { ...publicUserFields, passwordHash: true, passwordVersion: true },
  });

  if (!(await verifyPassword(password, account?.passwordHash)) || !account) {
    throw new HttpException(401, 'Invalid email or password');
  }

  if (!account.emailVerifiedAt) {
    throw new HttpException(403, 'Verify your email before signing in');
  }

  const { passwordHash: _passwordHash, passwordVersion, ...user } = account;
  const now = new Date();
  const expiresAt = Math.floor(now.getTime() / 1000) + accessTokenLifetime;
  const sessionId = randomUUID();
  const accessToken = await signAccessToken({ userId: user.id, sessionId, passwordVersion, expiresAt });

  await prisma.authSession.deleteMany({ where: { userId: user.id, expiresAt: { lte: now } } });
  await prisma.authSession.create({
    data: { id: sessionId, userId: user.id, expiresAt: new Date(expiresAt * 1000) },
  });

  return { accessToken, tokenType: 'Bearer', expiresIn: accessTokenLifetime, user };
}

export async function logout({ user, sessionId }) {
  await getPrisma().authSession.deleteMany({ where: { id: sessionId, userId: user.id } });
}

export async function updatePasswordAndRevokeSessions(tx, userId, passwordVersion, passwordHash) {
  const { count } = await tx.user.updateMany({
    where: { id: userId, passwordVersion },
    data: { passwordHash, passwordVersion: { increment: 1 } },
  });

  if (count === 0) {
    return false;
  }

  await tx.authSession.deleteMany({ where: { userId } });
  return true;
}

export async function changePassword({ user, passwordVersion }, currentPassword, newPassword) {
  const prisma = getPrisma();
  const account = await prisma.user.findUnique({
    where: { id: user.id },
    select: { passwordHash: true },
  });

  if (!(await verifyPassword(currentPassword, account?.passwordHash))) {
    throw new HttpException(400, 'Current password is incorrect');
  }

  const passwordHash = await hashPassword(newPassword);
  await prisma.$transaction(async (tx) => {
    if (!(await updatePasswordAndRevokeSessions(tx, user.id, passwordVersion, passwordHash))) {
      throw new HttpException(401, 'Session is no longer valid');
    }
    await tx.passwordReset.deleteMany({ where: { userId: user.id } });
  });
}
