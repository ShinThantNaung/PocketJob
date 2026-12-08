import { STATUS_CODES } from 'node:http';
import express from 'express';
import apiRouter from './routes.js';

const app = express();

app.disable('x-powered-by');
app.use(express.json());
app.use('/api/v1', apiRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((error, _req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500
    ? error.status
    : 500;
  const message = error.type === 'entity.parse.failed'
    ? 'Invalid JSON body'
    : STATUS_CODES[status] ?? 'Request failed';

  res.status(status).json({ error: message });
});

export default app;
