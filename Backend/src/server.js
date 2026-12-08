import 'dotenv/config';
import app from './app.js';
import { getJwtKey } from './modules/auth/auth.tokens.js';

getJwtKey();

const port = Number(process.env.PORT ?? 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535');
}

app.listen(port, (error) => {
  if (error) {
    throw error;
  }
  console.log(`PocketJob API listening on port ${port}`);
});
