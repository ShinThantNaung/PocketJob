import express from 'express';
import apiRouter from './routes.js';
import { httpErrorHandler } from './shared/http-error-handler.js';
import { HttpException } from './shared/http-exception.js';
import { requestLogger } from './shared/request-logger.js';

const app = express();

app.disable('x-powered-by');
app.use(requestLogger);
app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', process.env.FRONTEND_URL ?? 'http://localhost:5173');
  res.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  res.set('Access-Control-Expose-Headers', 'X-Request-Id');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use(express.json());
app.use('/api/v1', apiRouter);

app.use(() => {
  throw new HttpException(404, 'Route not found');
});

app.use(httpErrorHandler);

export default app;
