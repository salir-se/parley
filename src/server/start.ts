// Runs Parley on your own machine: bun run start
// The Docker image holds only this file, sqlite.ts and the bundle, so import nothing else from
// this folder but types.
import { join, resolve } from 'node:path';

import { openDatabase } from './sqlite';
import type { Worker } from './worker';

const ROOT = join(import.meta.dir, '../..');
const MAX_BODY = 512 * 1024;
const CACHE_FOR_A_YEAR = 'public, max-age=31536000, immutable';
const CACHE_FOR_A_DAY = 'public, max-age=86400';
const ASSET_KINDS: Partial<Record<string, { type: string; cache: string }>> = {
  avif: { type: 'image/avif', cache: CACHE_FOR_A_YEAR },
  js: { type: 'text/javascript; charset=utf-8', cache: CACHE_FOR_A_YEAR },
  webp: { type: 'image/webp', cache: CACHE_FOR_A_YEAR },
  woff: { type: 'font/woff', cache: CACHE_FOR_A_YEAR },
  jpg: { type: 'image/jpeg', cache: CACHE_FOR_A_DAY },
  png: { type: 'image/png', cache: CACHE_FOR_A_DAY },
};

function readPort(): number {
  const port = Number(process.env['PORT'] ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid PORT');
  }
  return port;
}

function readPublicUrl(origin: string): URL {
  const url = new URL(origin);
  if (!['http:', 'https:'].includes(url.protocol) || url.href !== url.origin + '/') {
    throw new Error('Set PUBLIC_ORIGIN to one origin such as https://play.example.org');
  }
  return url;
}

const noStore = { 'cache-control': 'no-store' };
const refuse = (status: number): Response => new Response(null, { status, headers: noStore });

async function sendAsset(pathname: string): Promise<Response | null> {
  const extension = /^\/[\w-]+\.(\w+)$/.exec(pathname)?.[1] ?? '';
  const kind = ASSET_KINDS[extension];
  if (!kind) {
    return null;
  }

  const file = Bun.file(join(ROOT, 'dist/assets', pathname));
  if (!(await file.exists())) {
    // The other scripts are texts inside the server bundle.
    return extension === 'js' ? null : refuse(404);
  }
  const headers = {
    'content-type': kind.type,
    'cache-control': kind.cache,
    'x-content-type-options': 'nosniff',
  };
  return new Response(file, { headers });
}

/** Pages are half a megabyte of text, so compress them when the browser allows it. */
async function compress(request: Request, response: Response): Promise<Response> {
  const accepts = request.headers.get('accept-encoding') ?? '';
  const body = await response.arrayBuffer();
  if (body.byteLength <= 1024 || !/\bgzip\b/.test(accepts)) {
    return new Response(response.status === 304 ? null : body, response);
  }

  const headers = new Headers(response.headers);
  headers.set('content-encoding', 'gzip');
  headers.append('vary', 'Accept-Encoding');
  return new Response(Bun.gzipSync(body), { status: response.status, headers });
}

process.umask(0o077);
const port = readPort();
// An empty value counts as not set, which is how Docker Compose passes a missing variable.
const configuredOrigin = process.env['PUBLIC_ORIGIN'] ?? '';
const isPublic = configuredOrigin !== '';
const publicUrl = readPublicUrl(isPublic ? configuredOrigin : `http://localhost:${port}`);
// Without PUBLIC_ORIGIN, accept either loopback name so both work in a browser.
const loopbackHosts = isPublic ? [] : [`localhost:${port}`, `127.0.0.1:${port}`];

const bundle = (await import(join(ROOT, 'dist/server/index.js'))) as { default: Worker };
const database = openDatabase(resolve(ROOT, process.env['PARLEY_DB'] ?? 'data/parley.sqlite'));

async function handle(request: Request): Promise<Response> {
  if (!['GET', 'HEAD', 'POST'].includes(request.method)) {
    return refuse(405);
  }

  const { pathname, search } = new URL(request.url);
  if (pathname === '/healthz') {
    await database.prepare('SELECT 1').bind().first();
    return new Response('ok', { headers: { 'content-type': 'text/plain', ...noStore } });
  }
  const asset = request.method === 'POST' ? null : await sendAsset(pathname);
  if (asset) {
    return asset;
  }

  // Behind a proxy the request arrives as http, but the rules compare with the public address.
  const host = request.headers.get('host') ?? '';
  const base = loopbackHosts.includes(host) ? `http://${host}` : publicUrl.origin;
  const forwarded = new Request(base + pathname + search, request);
  const response = await bundle.default.fetch(forwarded, { DB: database });
  return pathname.startsWith('/api/') ? response : compress(request, response);
}

const server = Bun.serve({
  hostname: process.env['HOST'] ?? '127.0.0.1',
  port,
  maxRequestBodySize: MAX_BODY,
  async fetch(request) {
    try {
      return await handle(request);
    } catch (error) {
      // Path only: bodies and cookies can hold player credentials.
      console.error(request.method, new URL(request.url).pathname, error);
      return refuse(500);
    }
  },
});
console.log('Parley ready at ' + publicUrl.origin);

async function shutDown(): Promise<void> {
  await server.stop();
  database.close();
}
process.once('SIGTERM', () => void shutDown());
process.once('SIGINT', () => void shutDown());
