import 'dotenv/config';
import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getPrisma } from '../src/shared/prisma.js';
import { prepareCv } from '../src/modules/profiles/cv-storage.js';

const db = getPrisma();
const directory = process.env.CV_STORAGE_DIR || fileURLToPath(new URL('../storage/cvs/', import.meta.url));

try {
  const refs = await db.$queryRaw`
    SELECT user_id AS ownerId, cv_path AS fileKey FROM user_profiles
      WHERE cv_path IS NOT NULL AND cv_file_id IS NULL
    UNION
    SELECT finder_id AS ownerId, cv_snapshot_path AS fileKey FROM job_applications
      WHERE cv_snapshot_path IS NOT NULL AND cv_snapshot_file_id IS NULL
  `;
  for (const { ownerId, fileKey } of refs) {
    if (!/^[a-f0-9-]{36}--[^<>:"/\\|?*\x00-\x1f]+$/u.test(fileKey)) {
      throw new Error('Unrecognized legacy CV key. The reference has been retained.');
    }
    const root = await realpath(directory);
    const source = await realpath(path.join(root, fileKey));
    if (path.dirname(source) !== root) throw new Error('CV is outside the legacy storage directory');
    const data = await prepareCv({ originalname: fileKey.slice(38), buffer: await readFile(source) });
    await db.$transaction(async tx => {
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${ownerId} FOR UPDATE`;
      const file = await tx.cvFile.create({ data: { ownerId, ...data }, select: { id: true } });
      const profiles = await tx.userProfile.updateMany({
        where: { userId: ownerId, cvPath: fileKey, cvFileId: null },
        data: { cvFileId: file.id, cvPath: null, cvType: null },
      });
      const snapshots = await tx.jobApplication.updateMany({
        where: { finderId: ownerId, cvSnapshotPath: fileKey, cvSnapshotFileId: null },
        data: { cvSnapshotFileId: file.id, cvSnapshotPath: null },
      });
      if (!profiles.count && !snapshots.count) await tx.cvFile.delete({ where: { id: file.id }, select: { id: true } });
    });
  }
  console.log(`Legacy CV references processed: ${refs.length}`);
} finally {
  await db.$disconnect();
}
