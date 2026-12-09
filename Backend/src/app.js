import express from 'express';
import apiRouter from './routes.js';
import { httpErrorHandler } from './shared/http-error-handler.js';
import { HttpException } from './shared/http-exception.js';

const app = express();

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', process.env.FRONTEND_URL ?? 'http://localhost:5173');
  res.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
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
