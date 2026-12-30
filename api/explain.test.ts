import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import type { IncomingMessage, ServerResponse } from 'node:http';
import handler from './explain';

function createMockReqRes(opts: {
  method?: string;
  headers?: Record<string, string>;
  body?: unknown;
  rawBody?: string;
}) {
  const req = new EventEmitter() as IncomingMessage & { body?: unknown };
  req.method = opts.method ?? 'POST';
  req.headers = opts.headers ?? {};
  if (opts.body !== undefined) {
    req.body = opts.body;
  }
  req.destroy = () => req;

  const headers = new Map<string, string>();
  let output = '';
  const resEmitter = new EventEmitter();
  const resMock = Object.assign(resEmitter, {
    statusCode: 200,
    headersSent: false,
    writableEnded: false,
    setHeader(name: string, value: string | number | readonly string[]) {
      headers.set(name.toLowerCase(), Array.isArray(value) ? value.join(', ') : String(value));
      return resMock;
    },
    getHeader(name: string) {
      return headers.get(name.toLowerCase());
    },
    flushHeaders() {
      resMock.headersSent = true;
    },
    write(chunk: string | Buffer) {
      resMock.headersSent = true;
      output += Buffer.isBuffer(chunk) ? chunk.toString('utf8') : chunk;
      return true;
    },
    end(chunk?: string | Buffer | (() => void)) {
      if (chunk !== undefined && typeof chunk !== 'function') {
        output += Buffer.isBuffer(chunk) ? chunk.toString('utf8') : chunk;
      }
      resMock.headersSent = true;
      resMock.writableEnded = true;
      resMock.emit('close');
      return resMock;
    },
  });
  const res = resMock as unknown as ServerResponse;

  if (opts.rawBody !== undefined) {
    queueMicrotask(() => {
      req.emit('data', Buffer.from(opts.rawBody as string, 'utf8'));
      req.emit('end');
    });
  }

  return {
    req,
    res,
    getOutput: () => output,
    getHeaders: () => headers,
  };
}

test('rejects non-POST methods with 405 and handles OPTIONS with 204', async () => {
  const getMock = createMockReqRes({ method: 'GET' });
  await handler(getMock.req, getMock.res);
  assert.equal(getMock.res.statusCode, 405);
  assert.equal(getMock.getHeaders().get('allow'), 'POST, OPTIONS');

  const optionsMock = createMockReqRes({ method: 'OPTIONS' });
  await handler(optionsMock.req, optionsMock.res);
  assert.equal(optionsMock.res.statusCode, 204);
});

test('returns 400 when prompt fields are empty or raw JSON is invalid', async () => {
  const emptyMock = createMockReqRes({ method: 'POST', body: {} });
  await handler(emptyMock.req, emptyMock.res);
  assert.equal(emptyMock.res.statusCode, 400);

  const badJsonMock = createMockReqRes({ method: 'POST', rawBody: '{invalid-json' });
  await handler(badJsonMock.req, badJsonMock.res);
  assert.equal(badJsonMock.res.statusCode, 400);
});

test('returns 503 when GEMINI_API_KEY is missing on the server', async () => {
  const prev = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const mock = createMockReqRes({
      method: 'POST',
      rawBody: JSON.stringify({
        slideTitle: 'Test Slide',
        selectedText: 'Missing Key Verification',
      }),
    });
    await handler(mock.req, mock.res);
    assert.equal(mock.res.statusCode, 503);
    assert.match(mock.getOutput(), /GEMINI_API_KEY/);
  } finally {
    if (prev !== undefined) process.env.GEMINI_API_KEY = prev;
  }
});
