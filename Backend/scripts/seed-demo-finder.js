import 'dotenv/config';
import { getPrisma } from '../src/shared/prisma.js';
import { hashPassword } from '../src/modules/auth/auth.passwords.js';

const email = 'finder@pocketjob.demo';
const passwordHash = await hashPassword('PocketJobDemo123!');
const prisma = getPrisma();

try {
  await prisma.user.upsert({
    where: { email },
    create: {
      name: 'Demo Finder',
      email,
      passwordHash,
      role: 'FINDER',
      emailVerifiedAt: new Date(),
    },
    update: {
      name: 'Demo Finder',
      passwordHash,
      role: 'FINDER',
      emailVerifiedAt: new Date(),
    },
  });
  console.log(`Demo Finder account is ready: ${email}`);
} finally {
  await prisma.$disconnect();
}
