import { HttpException } from '../../shared/http-exception.js';
import { getPrisma } from '../../shared/prisma.js';
import { prepareCv } from './cv-storage.js';
import { avatars } from './profiles.validation.js';

const ownFields = {
  id: true, name: true, email: true, role: true, createdAt: true,
  profile: { select: {
    age: true, phone: true, gender: true, bio: true, avatar: true,
    availableToHire: true, cvFile: { select: { name: true, type: true } },
  } },
};

export async function getOwnProfile(userId, db = getPrisma()) {
  const user = await db.user.findUnique({ where: { id: userId }, select: ownFields });
  if (!user) throw new HttpException(404, 'Profile not found');
  const { profile, ...account } = user;
  return {
    ...account,
    age: profile?.age ?? null,
    phone: profile?.phone ?? null,
    gender: profile?.gender ?? null,
    bio: profile?.bio ?? null,
    avatar: profile?.avatar ?? null,
    ...(user.role === 'FINDER' && { availableToHire: profile?.availableToHire ?? false }),
    cv: profile?.cvFile ?? null,
  };
}

export async function getPublicProfile(id) {
  const user = await getPrisma().user.findFirst({
    where: { id, role: { in: ['FINDER', 'RECRUITER'] } },
    select: {
      id: true, name: true, role: true, createdAt: true,
      profile: { select: { avatar: true, bio: true, availableToHire: true } },
      _count: { select: { jobPosts: { where: { status: 'RECRUITING' } } } },
    },
  });
  if (!user) throw new HttpException(404, 'Profile not found');
  const { profile, _count, ...account } = user;
  return {
    ...account,
    avatar: profile?.avatar ?? null,
    bio: profile?.bio ?? null,
    ...(user.role === 'FINDER'
      ? { availableToHire: profile?.availableToHire ?? false }
      : { activePostCount: _count.jobPosts }),
  };
}

// Serialize changes even before a newly registered user has a user_profiles row.
async function lockAccount(tx, userId) {
  const [account] = await tx.$queryRaw`SELECT email, role FROM users WHERE id = ${userId} FOR UPDATE`;
  if (!account) throw new HttpException(404, 'Profile not found');
  return account;
}

export async function updateProfile(userId, { name, email, ...fields }) {
  try {
    return await getPrisma().$transaction(async tx => {
      const account = await lockAccount(tx, userId);
      if (fields.availableToHire !== undefined && account.role !== 'FINDER') {
        throw new HttpException(403, 'Only finders can set hiring availability');
      }
      if (fields.avatar && !avatars[account.role]?.includes(fields.avatar)) {
        throw new HttpException(400, 'Choose an avatar for your role');
      }

      const emailChanged = email !== undefined && email !== account.email;
      if (name !== undefined || emailChanged) {
        await tx.user.update({
          where: { id: userId },
          data: { name, ...(emailChanged && {
            email, emailVerifiedAt: null, passwordVersion: { increment: 1 },
          }) },
        });
      }
      if (emailChanged) {
        await tx.passwordReset.deleteMany({ where: { userId } });
        await tx.emailVerification.deleteMany({ where: { userId } });
        await tx.authSession.deleteMany({ where: { userId } });
      }
      if (Object.keys(fields).length) {
        await tx.userProfile.upsert({ where: { userId }, create: { userId, ...fields }, update: fields });
      }
      return getOwnProfile(userId, tx);
    });
  } catch (error) {
    if (error.code === 'P2002') throw new HttpException(409, 'Email address is already in use');
    throw error;
  }
}

async function setCurrentCv(userId, upload) {
  return getPrisma().$transaction(async tx => {
    await lockAccount(tx, userId);
    const current = await tx.userProfile.findUnique({ where: { userId }, select: { cvFileId: true } });
    const file = upload && await tx.cvFile.create({
      data: { ownerId: userId, ...upload },
      select: { id: true, name: true, type: true },
    });
    if (file || current) {
      const data = { cvFileId: file?.id ?? null, cvPath: null, cvType: null };
      await tx.userProfile.upsert({ where: { userId }, create: { userId, ...data }, update: data });
    }
    if (current?.cvFileId) {
      await tx.cvFile.deleteMany({
        where: { id: current.cvFileId, profiles: { none: {} }, applications: { none: {} } },
      });
    }
    return file ? { name: file.name, type: file.type } : null;
  });
}

export async function uploadCv(userId, upload) {
  return setCurrentCv(userId, await prepareCv(upload));
}

export function deleteCv(userId) {
  return setCurrentCv(userId, null);
}

export async function downloadCv(userId) {
  const profile = await getPrisma().userProfile.findUnique({
    where: { userId },
    select: { cvFile: { select: { name: true, type: true, content: true } } },
  });
  if (!profile?.cvFile) throw new HttpException(404, 'CV not found');
  const { name, type, content } = profile.cvFile;
  return { name, type, bytes: Buffer.from(content.buffer, content.byteOffset, content.byteLength) };
}
