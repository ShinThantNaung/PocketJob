import express from 'express';
import apiRouter from './routes.js';
import { httpErrorHandler } from './shared/http-error-handler.js';
import { HttpException } from './shared/http-exception.js';

const app = express();

app.disable('x-powered-by');
app.use(express.json());
app.use('/api/v1', apiRouter);

app.use(() => {
  throw new HttpException(404, 'Route not found');
});

app.use(httpErrorHandler);

export default app;
