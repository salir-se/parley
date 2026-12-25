import { readFile } from 'node:fs/promises';
import http from 'node:http';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { openDB } from './sqlite.mjs';
import worker from '../../dist/server/index.js';

process.chdir(fileURLToPath(new URL('../../', import.meta.url)));
process.umask(0o077);
const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw Error('Invalid PORT');
}
const publicURL = new URL(process.env.PUBLIC_ORIGIN || 'http://localhost:' + port);
// Without PUBLIC_ORIGIN, accept either loopback name so both work in a browser.
const loopback = process.env.PUBLIC_ORIGIN ? [] : ['localhost:' + port, '127.0.0.1:' + port];
if (
  !['http:', 'https:'].includes(publicURL.protocol) ||
  publicURL.pathname !== '/' ||
  publicURL.username ||
  publicURL.password ||
  publicURL.search ||
  publicURL.hash
) {
  throw Error('Set PUBLIC_ORIGIN to one origin such as https://play.example.org');
}
const DB = openDB(resolve(process.env.PARLEY_DB || 'data/parley.sqlite'));
const server = http.createServer({ requestTimeout: 30000 }, async (req, res) => {
  function fail(code) {
    res.writeHead(code, { 'cache-control': 'no-store' });
    res.end();
  }
  try {
    if (!['GET', 'HEAD', 'POST'].includes(req.method)) {
      return fail(405);
    }
    if (!req.url.startsWith('/') || req.url.startsWith('//')) {
      return fail(400);
    }
    const base = loopback.includes(req.headers.host)
      ? new URL('http://' + req.headers.host)
      : publicURL;
    const url = new URL(req.url, base);
    if (url.origin !== base.origin) {
      return fail(400);
    }
    if (url.pathname === '/healthz') {
      DB.prepare('SELECT 1').bind().first();
      res.writeHead(200, { 'content-type': 'text/plain', 'cache-control': 'no-store' });
      res.end('ok');
      return;
    }
    if (/^\/[\w-]+\.(avif|webp|woff|jpg|png)$/.test(url.pathname) && req.method !== 'POST') {
      const picture = await readFile(
        new URL('../../dist/assets' + url.pathname, import.meta.url),
      ).catch(() => null);
      if (!picture) {
        return fail(404);
      }
      res.writeHead(200, {
        'content-type': {
          avif: 'image/avif',
          webp: 'image/webp',
          jpg: 'image/jpeg',
          png: 'image/png',
          woff: 'font/woff',
        }[url.pathname.split('.').pop()],
        'cache-control': /\.(avif|webp|woff)$/.test(url.pathname)
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=86400',
        'x-content-type-options': 'nosniff',
      });
      res.end(req.method === 'HEAD' ? undefined : picture);
      return;
    }
    const chunks = [];
    let size = 0;
    const limit = url.pathname === '/api/ai' ? 8192 : 512 * 1024;
    if (Number(req.headers['content-length']) > limit) {
      return fail(413);
    }
    for await (const part of req) {
      if ((size += part.length) > limit) {
        return fail(413);
      }
      chunks.push(part);
    }
    const request = new Request(url, {
      method: req.method,
      headers: req.headers,
      body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
    });
    const response = await worker.fetch(request, { DB });
    const headers = Object.fromEntries(response.headers);
    headers['x-content-type-options'] = 'nosniff';
    headers['referrer-policy'] = 'same-origin';
    let body = Buffer.from(await response.arrayBuffer());
    if (
      body.length > 1024 &&
      /\bgzip\b/.test(req.headers['accept-encoding'] || '') &&
      !/^\/api\//.test(url.pathname)
    ) {
      body = gzipSync(body);
      headers['content-encoding'] = 'gzip';
      headers.vary = [headers.vary, 'Accept-Encoding'].filter(Boolean).join(', ');
    }
    res.writeHead(response.status, headers);
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch (e) {
    // Path only: bodies and cookies can hold player credentials.
    console.error(req.method, req.url.split('?')[0], e);
    if (!res.headersSent) {
      fail(500);
    } else {
      res.destroy();
    }
  }
});
server.listen(port, host, () => console.log('Parley ready at ' + publicURL.origin));
function shutdown() {
  server.close(() => DB.close());
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
