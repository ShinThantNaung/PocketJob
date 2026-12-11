import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import app from '../src/app.js';
import { getPrisma } from '../src/shared/prisma.js';
import { hashPassword } from '../src/modules/auth/auth.passwords.js';

const prefix = `pocketjob-test-${randomUUID()}`;
const password = randomUUID();
const users = {};
const userIds = [];
let server;
let base;

async function request(method, path, token, body, status) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(base + path, { method, headers, body: JSON.stringify(body) });
  const result = response.status === 204 ? undefined : await response.json();
  assert.equal(response.status, status, `${method} ${path} ${JSON.stringify(result)}`);
  return result;
}

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}/api/v1`;
  const passwordHash = await hashPassword(password);
  for (const [name, role] of Object.entries({
    recruiter: 'RECRUITER', other: 'RECRUITER', finder: 'FINDER', admin: 'ADMIN',
  })) {
    const email = `${prefix}-${name}@example.invalid`;
    const { id } = await getPrisma().user.create({ data: { name, email, role, passwordHash, emailVerifiedAt: new Date() } });
    userIds.push(id);
    const { accessToken: token } = await request('POST', '/auth/login', null, { email, password }, 200);
    users[name] = { id, token };
  }
});

after(async () => {
  try {
    if (userIds.length) {
      await getPrisma().$transaction([
        getPrisma().report.deleteMany({ where: { reporterId: { in: userIds } } }),
        getPrisma().jobApplication.deleteMany({ where: { finderId: { in: userIds } } }),
        getPrisma().jobPost.deleteMany({ where: { recruiterId: { in: userIds } } }),
        getPrisma().user.deleteMany({ where: { id: { in: userIds } } }),
      ]);
    }
  } finally {
    server?.close();
    await getPrisma().$disconnect();
  }
});

const job = {
  title: prefix, description: 'Weekend shift', location: 'Mandalay', contact: '555-0100',
  vacancyCount: 2, wage: 125.50, wageUnit: null, schedules: [{ dayOfWeek: 6, startTime: '09:00', endTime: '12:00' }],
};

test('job posts publish, search, update status and schedules, and soft delete', async () => {
  const { recruiter, other, finder } = users;
  await request('GET', '/job-posts', null, undefined, 401);
  await request('POST', '/job-posts', finder.token, job, 403);
  await request('POST', '/job-posts', recruiter.token, { ...job, vacancyCount: 0 }, 400);
  await request('POST', '/job-posts', recruiter.token, {
    ...job, schedules: [{ dayOfWeek: 6, startTime: '18:00', endTime: '09:00' }],
  }, 400);
  const { post } = await request('POST', '/job-posts', recruiter.token, job, 201);
  const path = `/job-posts/${post.id}`;
  const detail = await request('GET', path, finder.token, undefined, 200);
  assert.equal(detail.post.schedules[0].endTime, '12:00');
  assert.equal(detail.post.recruiter.id, recruiter.id);
  assert.deepEqual(detail.post.applications, []);
  const feed = await request('GET', `/job-posts?q=${prefix}&status=RECRUITING&page=1&limit=1`, finder.token, undefined, 200);
  assert.equal(feed.posts.length, 1);
  assert.equal(feed.posts[0].id, post.id);
  const nextPage = await request('GET', `/job-posts?q=${prefix}&page=2&limit=1`, finder.token, undefined, 200);
  assert.deepEqual(nextPage.posts, []);
  const mine = await request('GET', '/job-posts/mine', recruiter.token, undefined, 200);
  assert.equal(mine.posts[0].id, post.id);
  await request('PATCH', path, other.token, { status: 'FULL' }, 404);
  const update = await request('PATCH', path, recruiter.token, {
    status: 'FULL', vacancyCount: 1, schedules: [{ dayOfWeek: 0, startTime: '13:00', endTime: '15:00' }],
  }, 200);
  assert.equal(update.post.status, 'FULL');
  assert.equal(update.post.schedules.length, 1);
  assert.equal(update.post.schedules[0].dayOfWeek, 0);
  assert.equal(update.post.vacancyCount, 1);
  await request('POST', `${path}/applications`, finder.token, undefined, 409);
  const { post: open } = await request('POST', '/job-posts', recruiter.token, job, 201);
  const currentCv = await getPrisma().cvFile.create({
    data: { ownerId: finder.id, name: 'resume.txt', type: 'text/plain', content: Buffer.from('CV at application time') },
  });
  await getPrisma().userProfile.upsert({
    where: { userId: finder.id }, create: { userId: finder.id, cvFileId: currentCv.id },
    update: { cvFileId: currentCv.id },
  });
  const { application: pending } = await request('POST', `/job-posts/${open.id}/applications`, finder.token, undefined, 201);
  const saved = await getPrisma().jobApplication.findUnique({ where: { id: pending.id } });
  assert.notEqual(saved.cvSnapshotFileId, currentCv.id);
  const snapshot = await getPrisma().cvFile.findUnique({ where: { id: saved.cvSnapshotFileId } });
  assert.equal(Buffer.from(snapshot.content).toString(), 'CV at application time');
  const inbox = await request('GET', '/notifications', recruiter.token, undefined, 200);
  assert.ok(inbox.notifications.some(item => item.targetPath === `/jobs/manage/${open.id}#application-${pending.id}`));
  await request('PATCH', `/applications/${pending.id}/status`, recruiter.token, { status: 'ACCEPTED' }, 200);
  const finderInbox = await request('GET', '/notifications', finder.token, undefined, 200);
  assert.ok(finderInbox.notifications.some(item => item.targetPath === `/applications/${pending.id}`));
  const ownApplication = await request('GET', `/applications/${pending.id}`, finder.token, undefined, 200);
  assert.equal(ownApplication.application.jobPost.id, open.id);
  await request('GET', `/applications/${pending.id}`, other.token, undefined, 403);
  await request('PATCH', `/job-posts/${open.id}`, recruiter.token, { status: 'FULL' }, 200);
  await request('PATCH', `/applications/${pending.id}/status`, recruiter.token, { status: 'ACCEPTED' }, 409);
  await request('DELETE', path, other.token, undefined, 404);
  await request('DELETE', path, recruiter.token, undefined, 204);
  await request('GET', path, finder.token, undefined, 404);
  await request('POST', `${path}/applications`, finder.token, undefined, 409);
  assert.equal((await getPrisma().jobPost.findUnique({ where: { id: post.id } })).status, 'DELETED');
});

test('reports accept one existing user or job post as the target', async () => {
  const { recruiter, finder, admin } = users;
  const { post } = await request('POST', '/job-posts', recruiter.token, job, 201);
  const userTarget = { reportedUserId: finder.id, reason: 'Review this profile' };
  const jobTarget = { reportedJobPostId: post.id, reason: 'Review this listing' };
  await request('POST', '/reports', null, jobTarget, 401);
  await request('POST', '/reports', admin.token, jobTarget, 403);
  await request('POST', '/reports', recruiter.token, { ...userTarget, ...jobTarget }, 400);
  await request('POST', '/reports', finder.token, { reason: 'No target' }, 400);
  await request('POST', '/reports', finder.token, { ...jobTarget, reason: ' ' }, 400);
  await request('POST', '/reports', finder.token, { ...jobTarget, reportedJobPostId: 'missing' }, 404);
  const { report } = await request('POST', '/reports', finder.token, jobTarget, 201);
  assert.equal(report.status, 'PENDING');
  assert.equal(report.reporterId, finder.id);
  assert.equal(report.reportedJobPostId, post.id);
  const userReport = await request('POST', '/reports', recruiter.token, userTarget, 201);
  assert.equal(userReport.report.reportedUserId, finder.id);
  await request('DELETE', `/job-posts/${post.id}`, recruiter.token, undefined, 204);
  await request('POST', '/reports', finder.token, jobTarget, 404);
});

test('admins can review, remove a reported post, and dismiss a user report', async () => {
  const { recruiter, finder, admin } = users;
  const { post } = await request('POST', '/job-posts', recruiter.token, job, 201);
  const { report } = await request('POST', '/reports', finder.token, {
    reportedJobPostId: post.id, reason: 'Review this listing',
  }, 201);
  const path = `/admin/reports/${report.id}`;
  const decision = { status: 'REVIEWED', action: 'DELETE_POST', adminNote: 'Removed' };
  await request('GET', '/admin/reports', null, undefined, 401);
  await request('POST', `${path}/reviews`, recruiter.token, decision, 403);
  const queue = await request('GET', '/admin/reports?status=PENDING', admin.token, undefined, 200);
  assert.ok(queue.reports.some(item => item.id === report.id));
  const responses = await Promise.all([1, 2].map(() => fetch(`${base}${path}/reviews`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${admin.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(decision),
  })));
  assert.deepEqual(responses.map(response => response.status).sort(), [201, 409]);
  await Promise.all(responses.map(response => response.json()));
  const { report: reviewed } = await request('GET', path, admin.token, undefined, 200);
  assert.equal(reviewed.status, 'REVIEWED');
  assert.equal(reviewed.reportedJobPost.status, 'DELETED');
  assert.equal(reviewed.reviews.length, 1);
  assert.equal(reviewed.reviews[0].admin.id, admin.id);
  const ownReport = await request('GET', `/reports/${report.id}`, finder.token, undefined, 200);
  assert.equal(ownReport.report.status, 'REVIEWED');
  await request('GET', `/reports/${report.id}`, recruiter.token, undefined, 404);
  const reportInbox = await request('GET', '/notifications', finder.token, undefined, 200);
  assert.ok(reportInbox.notifications.some(item => item.targetPath === `/reports/${report.id}`));
  await request('GET', `/job-posts/${post.id}`, finder.token, undefined, 404);
  await request('POST', `${path}/reviews`, admin.token, {
    status: 'REVIEWED', action: 'OTHER', adminNote: 'Follow-up recorded',
  }, 201);
  const followUp = await request('GET', path, admin.token, undefined, 200);
  assert.equal(followUp.report.reviews.length, 2);

  const user = await request('POST', '/reports', finder.token, {
    reportedUserId: recruiter.id, reason: 'Review this profile',
  }, 201);
  const userReview = `/admin/reports/${user.report.id}/reviews`;
  await request('POST', userReview, admin.token, decision, 400);
  const dismissed = await request('POST', userReview, admin.token, {
    status: 'DISMISSED', action: 'NO_ACTION',
  }, 201);
  assert.equal(dismissed.status, 'DISMISSED');
});

test('logging out revokes feature access', async () => {
  await request('POST', '/auth/logout', users.finder.token, undefined, 204);
  await request('GET', '/job-posts', users.finder.token, undefined, 401);
});
