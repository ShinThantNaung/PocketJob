import { HttpException } from '../../shared/http-exception.js';
import { getPrisma } from '../../shared/prisma.js';

const applicantFields = {
  id: true,
  status: true,
  appliedAt: true,
  updatedAt: true,
  cvSnapshotFile: { select: { name: true, type: true } },
  finder: {
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      profile: {
        select: {
          age: true,
          phone: true,
          gender: true,
          bio: true,
          avatar: true,
          availableToHire: true,
        },
      },
    },
  },
};

function presentApplicant(application) {
  const { cvSnapshotFile, finder, ...applicationFields } = application;
  const { profile, ...finderFields } = finder;
  return {
    ...applicationFields,
    cv: cvSnapshotFile ?? null,
    finder: {
      ...finderFields,
      age: profile?.age ?? null,
      phone: profile?.phone ?? null,
      gender: profile?.gender ?? null,
      bio: profile?.bio ?? null,
      avatar: profile?.avatar ?? null,
      availableToHire: profile?.availableToHire ?? false,
    },
  };
}

function presentOwnApplication(application) {
  const { cvSnapshotFile, ...fields } = application;
  return { ...fields, cv: cvSnapshotFile ?? null };
}

async function lockFinder(tx, finderId) {
  const rows = await tx.$queryRaw`
    SELECT id FROM users WHERE id = ${finderId} AND role = 'FINDER' FOR UPDATE
  `;
  if (!rows.length) throw new HttpException(404, 'Finder account not found');
}

async function lockJobPost(tx, jobPostId) {
  const rows = await tx.$queryRaw`
    SELECT id, status FROM job_posts WHERE id = ${jobPostId} FOR UPDATE
  `;
  if (!rows.length) throw new HttpException(404, 'Job post not found');
  if (rows[0].status !== 'RECRUITING') {
    throw new HttpException(409, 'This job post is no longer accepting applications');
  }
}

export async function createApplication(finderId, jobPostId, db = getPrisma()) {
  try {
    return await db.$transaction(async tx => {
      // Locking both records means a concurrent CV replacement or post closure
      // cannot produce an application with an invalid snapshot or status.
      await lockFinder(tx, finderId);
      await lockJobPost(tx, jobPostId);

      const profile = await tx.userProfile.findUnique({
        where: { userId: finderId },
        select: { cvFileId: true },
      });
      const application = await tx.jobApplication.create({
        data: {
          finderId,
          jobPostId,
          cvSnapshotFileId: profile?.cvFileId ?? null,
        },
        select: {
          id: true,
          jobPostId: true,
          status: true,
          appliedAt: true,
          updatedAt: true,
          cvSnapshotFile: { select: { name: true, type: true } },
        },
      });
      return presentOwnApplication(application);
    });
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new HttpException(409, 'You already applied to this job post');
    }
    throw error;
  }
}

export async function listJobPostApplications(recruiterId, jobPostId, db = getPrisma()) {
  const post = await db.jobPost.findFirst({
    where: { id: jobPostId, recruiterId },
    select: { id: true },
  });
  if (!post) throw new HttpException(404, 'Job post not found');

  const applications = await db.jobApplication.findMany({
    where: { jobPostId },
    select: applicantFields,
    orderBy: { appliedAt: 'desc' },
  });
  return applications.map(presentApplicant);
}

export async function updateApplicationStatus(recruiterId, applicationId, status, db = getPrisma()) {
  const application = await db.jobApplication.findFirst({
    where: { id: applicationId, jobPost: { recruiterId } },
    select: { id: true },
  });
  if (!application) throw new HttpException(404, 'Application not found');

  const updated = await db.jobApplication.update({
    where: { id: applicationId },
    data: { status },
    select: applicantFields,
  });
  return presentApplicant(updated);
}

export async function downloadApplicationCv(recruiterId, applicationId, db = getPrisma()) {
  const application = await db.jobApplication.findFirst({
    where: { id: applicationId, jobPost: { recruiterId } },
    select: {
      cvSnapshotFile: { select: { name: true, type: true, content: true } },
    },
  });
  if (!application) throw new HttpException(404, 'Application not found');
  if (!application.cvSnapshotFile) throw new HttpException(404, 'Application CV not found');

  const { name, type, content } = application.cvSnapshotFile;
  return {
    name,
    type,
    bytes: Buffer.from(content.buffer, content.byteOffset, content.byteLength),
  };
}
