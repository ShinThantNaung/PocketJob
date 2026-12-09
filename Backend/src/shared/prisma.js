import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../../generated/prisma/client.ts';

let prisma;

export function getPrisma() {
  if (!prisma) {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error('DATABASE_URL is required');
    }

    // Prisma's MariaDB adapter accepts a URL only when it uses the
    // `mariadb://` scheme. DATABASE_URL uses Prisma's standard `mysql://`
    // scheme, so pass the parsed connection options instead.
    const url = new URL(databaseUrl);
    prisma = new PrismaClient({
      adapter: new PrismaMariaDb({
        host: url.hostname,
        port: Number(url.port || 3306),
        user: decodeURIComponent(url.username),
        password: decodeURIComponent(url.password),
        database: decodeURIComponent(url.pathname.slice(1)) || undefined,
        allowPublicKeyRetrieval: ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname),
      }),
    });
  }

  return prisma;
}
