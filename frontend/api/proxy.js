import { Readable } from 'node:stream';

export const config = { api: { bodyParser: false, responseLimit: false } };

const requestHeaders = [
  'accept', 'authorization', 'content-type', 'cookie', 'idempotency-key',
  'if-match', 'x-correlation-id', 'x-requested-with', 'x-swasthya-facility',
  'x-swasthya-branch', 'x-swasthya-tenant',
];
const responseHeaders = [
  'content-type', 'cache-control', 'etag', 'location', 'retry-after',
  'x-correlation-id', 'x-request-id', 'x-audit-event-id', 'idempotency-replayed',
  'ratelimit-limit', 'ratelimit-remaining', 'deprecation', 'sunset',
];

// Keep browser authentication on the frontend origin so Strict cookies work.
// The upstream is server configuration and cannot be selected by a request.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const upstream = process.env.SWASTHYA_API_ORIGIN;
  let origin;
  try {
    origin = new URL(upstream);
    if (origin.protocol !== 'https:' || origin.username || origin.password ||
        origin.pathname !== '/' || origin.search || origin.hash) throw new Error();
  } catch {
    return res.status(503).json({ error: { message: 'API service is not configured.' } });
  }

  const incoming = new URL(req.url ?? '/', 'https://frontend.invalid');
  let path = incoming.pathname;
  if (path === '/api/proxy') {
    const rewritten = incoming.searchParams.get('__swasthya_path');
    incoming.searchParams.delete('__swasthya_path');
    path = '/api/' + (rewritten ?? '');
  }
  if (!path.startsWith('/api/v1/') || path.includes('..') || path.includes('\\') || !['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'].includes(req.method)) {
    return res.status(400).json({ error: { message: 'Invalid API request.' } });
  }
  path += incoming.search;

  const headers = new Headers();
  for (const name of requestHeaders) {
    const value = req.headers[name];
    if (typeof value === 'string') headers.set(name, value);
  }
  try {
    const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
    const response = await fetch(new URL(path, origin), {
      method: req.method,
      headers,
      ...(hasBody ? { body: req, duplex: 'half' } : {}),
      redirect: 'manual',
      signal: AbortSignal.timeout(25000),
    });
    for (const name of responseHeaders) {
      const value = response.headers.get(name);
      if (value && name !== 'cache-control') res.setHeader(name, value);
    }
    const cookies = response.headers.getSetCookie();
    if (cookies.length) res.setHeader('Set-Cookie', cookies);
    res.statusCode = response.status;
    if (!response.body || req.method === 'HEAD') return res.end();
    Readable.fromWeb(response.body).on('error', () => res.destroy()).pipe(res);
  } catch {
    if (!res.headersSent) return res.status(502).json({ error: { message: 'API service unavailable.' } });
    res.destroy();
  }
}
