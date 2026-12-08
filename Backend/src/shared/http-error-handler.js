import { STATUS_CODES } from 'node:http';
import { HttpException } from './http-exception.js';

export function httpErrorHandler(error, _req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let status = 500;
  let message = STATUS_CODES[status];

  if (error instanceof HttpException) {
    status = error.status;
    message = error.message;
  } else if (Number.isInteger(error?.status) && error.status >= 400 && error.status < 500) {
    status = error.status;
    message = error.type === 'entity.parse.failed' && status === 400
      ? 'Invalid JSON body'
      : STATUS_CODES[status] ?? 'Request failed';
  }

  res.set('Cache-Control', 'no-store').status(status).json({ error: message });
}
