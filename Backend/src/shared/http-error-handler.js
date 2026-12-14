import { STATUS_CODES } from 'node:http';
import { HttpException } from './http-exception.js';
import { RequestValidationError } from './validate-request.js';

export function httpErrorHandler(error, req, res, next) {
  if (!(error instanceof HttpException) && !(Number.isInteger(error?.status) && error.status >= 400 && error.status < 500)) {
    req.log.error({ err: error }, 'Unhandled request error');
  }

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

  const body = { error: message };
  if (error instanceof RequestValidationError) {
    body.issues = error.issues;
  }
  res.set('Cache-Control', 'no-store').status(status).json(body);
}
