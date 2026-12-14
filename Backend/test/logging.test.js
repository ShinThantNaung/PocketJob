import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import express from 'express';
import pino from 'pino';
import { HttpException } from '../src/shared/http-exception.js';
import { httpErrorHandler } from '../src/shared/http-error-handler.js';
import { createRequestLogger } from '../src/shared/request-logger.js';

const lines = [];
const testLogger = pino({ base: null }, { write: line => lines.push(JSON.parse(line)) });
const app = express();
app.use(createRequestLogger(testLogger));
const router = express.Router();
router.get('/ok', (_req, res) => res.json({ ok: true }));
router.get('/expected', () => { throw new HttpException(404, 'Not found'); });
router.get('/unexpected', () => { throw new Error('Test failure'); });
app.use('/api/v1', router);
app.use(httpErrorHandler);

let server;
let baseUrl;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => server?.close());

test('request logs identify responses without recording credentials or query strings', async () => {
  const response = await fetch(`${baseUrl}/api/v1/ok?token=secret-query`, {
    headers: { Authorization: 'Bearer secret-header' },
  });
  assert.equal(response.status, 200);
  const requestId = response.headers.get('x-request-id');
  assert.match(requestId, /^[0-9a-f-]{36}$/);
  const entry = lines.find(line => line.requestId === requestId);
  assert.equal(entry.method, 'GET');
  assert.equal(entry.path, '/api/v1/ok');
  assert.equal(entry.statusCode, 200);
  assert.equal(entry.completed, true);
  assert.ok(entry.durationMs >= 0);
  assert.ok(!JSON.stringify(entry).includes('secret-'));
});

test('expected errors log the response while unexpected errors include diagnostics', async () => {
  const expected = await fetch(`${baseUrl}/api/v1/expected`);
  const unexpected = await fetch(`${baseUrl}/api/v1/unexpected`);
  assert.equal(expected.status, 404);
  assert.equal(unexpected.status, 500);
  assert.deepEqual(await unexpected.json(), { error: 'Internal Server Error' });
  assert.equal(lines.filter(line => line.requestId === expected.headers.get('x-request-id')).length, 1);
  const errorLines = lines.filter(line => line.requestId === unexpected.headers.get('x-request-id'));
  assert.equal(errorLines.length, 2);
  assert.ok(errorLines.some(line => line.msg === 'Unhandled request error' && line.err.stack.includes('Test failure')));
  assert.ok(errorLines.some(line => line.statusCode === 500 && line.completed));
});
