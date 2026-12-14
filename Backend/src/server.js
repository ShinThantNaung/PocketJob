import 'dotenv/config';
import app from './app.js';
import { getJwtKey } from './modules/auth/auth.tokens.js';
import { logger } from './shared/logger.js';

getJwtKey();

const port = Number(process.env.PORT ?? 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535');
}

const server = app.listen(port, () => {
  logger.info({ port }, 'PocketJob API listening');
});
server.once('error', (error) => {
  logger.fatal({ err: error }, 'PocketJob API failed to start');
  process.exitCode = 1;
});
