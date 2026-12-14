import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { logger } from './logger.js';

export function createRequestLogger(baseLogger) {
  return (req, res, next) => {
    const requestId = randomUUID();
    const startedAt = performance.now();
    const path = req.path;
    req.log = baseLogger.child({ requestId });
    res.setHeader('X-Request-Id', requestId);

    let logged = false;
    function logRequest() {
      if (logged) return;
      logged = true;

      const completed = res.writableFinished;
      const level = completed && res.statusCode < 500 ? 'info' : 'warn';
      req.log[level]({
        method: req.method,
        path,
        statusCode: res.statusCode,
        durationMs: Math.round(performance.now() - startedAt),
        completed,
      }, 'HTTP request');
    }

    res.once('finish', logRequest);
    res.once('close', logRequest);
    next();
  };
}

export const requestLogger = createRequestLogger(logger);
