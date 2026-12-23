import test from 'node:test';
import assert from 'node:assert/strict';
import { PassThrough } from 'node:stream';
import handler from '../api/proxy.js';

function response() {
  const stream = new PassThrough();
  stream.headers = {};
  stream.setHeader = (name, value) => { stream.headers[name.toLowerCase()] = value; };
  stream.status = (code) => { stream.statusCode = code; return stream; };
  stream.json = (body) => { stream.end(JSON.stringify(body)); return stream; };
  return stream;
}

test('rejects an unconfigured upstream', async () => {
  delete process.env.SWASTHYA_API_ORIGIN;
  const res = response();
  await handler({ url: '/api/v1/health/ready', method: 'GET', headers: {} }, res);
  assert.equal(res.statusCode, 503);
});

test('preserves query parameters after a Vercel rewrite', async () => {
  process.env.SWASTHYA_API_ORIGIN = 'https://api.example.com';
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    assert.equal(url.href, 'https://api.example.com/api/v1/patients?page=2');
    return new Response(null, { status: 204 });
  };
  try {
    const res = response();
    await handler({ url: '/api/proxy?__swasthya_path=v1%2Fpatients&page=2', method: 'GET', headers: {} }, res);
    assert.equal(res.statusCode, 204);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('forwards scoped headers and refresh cookies without caching', async () => {
  process.env.SWASTHYA_API_ORIGIN = 'https://api.example.com';
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    assert.equal(url.href, 'https://api.example.com/api/v1/auth/refresh');
    assert.equal(options.headers.get('cookie'), 'swasthya_refresh=old');
    assert.equal(options.headers.get('x-swasthya-branch'), 'branch-1');
    return new Response('{"data":{}}', {
      headers: { 'content-type': 'application/json', 'set-cookie': 'swasthya_refresh=new; HttpOnly; Secure; SameSite=Strict' },
    });
  };
  try {
    const res = response();
    const done = new Promise((resolve) => res.on('end', resolve));
    res.resume();
    await handler({ url: '/api/v1/auth/refresh', method: 'POST', headers: { cookie: 'swasthya_refresh=old', 'x-swasthya-branch': 'branch-1' }, [Symbol.asyncIterator]: async function* () {} }, res);
    await done;
    assert.equal(res.statusCode, 200);
    assert.equal(res.headers['cache-control'], 'no-store');
    assert.match(res.headers['set-cookie'][0], /HttpOnly/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
