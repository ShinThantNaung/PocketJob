import { z } from 'zod';
import { HttpException } from './http-exception.js';

export class RequestValidationError extends HttpException {
  constructor(issues) {
    super(400, issues[0].message);
    this.issues = issues.map(({ path, message }) => ({ path, message }));
  }
}

export function validateRequest(schemas) {
  const sources = Object.keys(schemas);
  if (!sources.length || sources.some(source => !['body', 'params', 'query'].includes(source))) {
    throw new TypeError('validateRequest expects schemas for body, params, or query');
  }
  const schema = z.object(schemas);

  return async (req, _res, next) => {
    const input = Object.fromEntries(sources.map(source => [source, req[source]]));
    const result = await schema.safeParseAsync(input);
    if (!result.success) {
      throw new RequestValidationError(result.error.issues);
    }

    req.validated = { ...req.validated, ...result.data };
    next();
  };
}
