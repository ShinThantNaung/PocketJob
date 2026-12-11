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
    // MySQL 8 commonly uses `caching_sha2_password`. Its initial password
    // exchange needs the server's RSA key when TLS is not configured. MariaDB
    // blocks that lookup by default, which leaves the pool with no usable
    // connections and turns every database-backed API request into a 500.
    // Loopback connections do not traverse a network, so permit the lookup
    // locally. For a remote non-TLS database, opt in explicitly through the
    // environment after confirming the connection is trusted.
    const isLoopbackHost = ['localhost', '127.0.0.1', '::1'].includes(url.hostname);
    const allowPublicKeyRetrieval = isLoopbackHost
      || process.env.DATABASE_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true';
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
