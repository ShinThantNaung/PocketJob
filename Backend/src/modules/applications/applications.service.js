import { HttpException } from '../../shared/http-exception.js';
import { getPrisma } from '../../shared/prisma.js';
import { createNotification } from '../notifications/notifications.service.js';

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
        select: { cvFile: { select: { name: true, type: true, content: true } } },
      });
      const snapshot = profile?.cvFile && await tx.cvFile.create({
        data: {
          ownerId: finderId,
          name: profile.cvFile.name,
          type: profile.cvFile.type,
          content: profile.cvFile.content,
        },
        select: { id: true },
      });
      const application = await tx.jobApplication.create({
        data: {
          finderId,
          jobPostId,
          cvSnapshotFileId: snapshot?.id ?? null,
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
      const post = await tx.jobPost.findUniqueOrThrow({
        where: { id: jobPostId }, select: { recruiterId: true, title: true },
      });
      await createNotification(post.recruiterId, {
        type: 'APPLICATION_RECEIVED', title: 'New job application',
        message: `Someone applied to ${post.title}.`,
        targetPath: `/jobs/manage/${jobPostId}#application-${application.id}`,
      }, tx);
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
  return db.$transaction(async tx => {
    const application = await tx.jobApplication.findFirst({
      where: { id: applicationId, jobPost: { recruiterId } },
      select: { id: true, finderId: true, jobPostId: true, status: true },
    });
    if (!application) throw new HttpException(404, 'Application not found');

    // Share the post row lock with application creation and post status changes.
    const [post] = await tx.$queryRaw`
      SELECT status FROM job_posts WHERE id = ${application.jobPostId} FOR UPDATE
    `;
    const [current] = await tx.$queryRaw`
      SELECT status FROM job_applications WHERE id = ${applicationId} FOR UPDATE
    `;
    if (status === 'ACCEPTED' && post.status !== 'RECRUITING') {
      throw new HttpException(409, 'This job post is no longer accepting applications');
    }
    const updated = await tx.jobApplication.update({
      where: { id: applicationId }, data: { status }, select: applicantFields,
    });
    if (status !== current.status) {
      await createNotification(application.finderId, {
        type: 'APPLICATION_STATUS', title: 'Application update',
        message: `Your application is now ${status.toLowerCase()}.`,
        targetPath: `/applications/${application.id}`,
      }, tx);
    }
    return presentApplicant(updated);
  });
}

export async function getOwnApplication(finderId, applicationId, db = getPrisma()) {
  const application = await db.jobApplication.findFirst({
    where: { id: applicationId, finderId },
    select: {
      id: true, status: true, appliedAt: true, updatedAt: true,
      jobPost: { select: { id: true, title: true, status: true, location: true } },
    },
  });
  if (!application) throw new HttpException(404, 'Application not found');
  return application;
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
