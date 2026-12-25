// Serves the game, the "what to say" pages and the files search engines read.
import { siteFiles } from './site-files';
import type { PackedFile, SiteFile, TextFile } from './site-files';
import type { Assets } from './worker';

const LANGUAGES = ['en', 'sv', 'ru'];

/** The first language the browser asks for that we have. Crawlers ask for none and get English. */
function visitorLanguage(request: Request): string {
  const wanted = (request.headers.get('accept-language') ?? '')
    .toLowerCase()
    .split(',')
    .map((language) => language.trim().slice(0, 2));
  return wanted.find((language) => LANGUAGES.includes(language)) ?? 'en';
}

/** Cloudflare changes the header on the way in, and keeps what the browser really asked for here. */
function understandsBrotli(request: Request): boolean {
  const { cf } = request as Request & { cf?: { clientAcceptEncoding?: string } };
  return /\bbr\b/.test(cf?.clientAcceptEncoding ?? request.headers.get('accept-encoding') ?? '');
}

/** Passes on a page that is already compressed, exactly as it is stored. */
async function sendPacked(
  request: Request,
  { packed }: PackedFile,
  headers: Headers,
  assets: Assets | undefined,
): Promise<Response> {
  const stored = await assets?.fetch(new URL(packed, request.url));
  if (!stored?.ok) {
    throw new Error(`The stored page ${packed} is missing`);
  }
  headers.set('Content-Encoding', 'br');
  headers.append('Vary', 'Accept-Encoding');
  if (understandsBrotli(request)) {
    // Otherwise Cloudflare unpacks every page, compresses it again, worse, and drops the ETag.
    // For anyone else it has to unpack the page, so they don't get this.
    headers.append('Cache-Control', 'no-transform');
  }
  // Cloudflare's own option: without it, the Worker would compress the body once more.
  const alreadyEncoded: ResponseInit & { encodeBody: 'manual' } = { headers, encodeBody: 'manual' };
  return new Response(stored.body, alreadyEncoded);
}
function sendText(request: Request, { body }: TextFile, headers: Headers): Response {
  const { origin } = new URL(request.url);
  return new Response(body.replaceAll('__ORIGIN__', origin), { headers });
}

function headersFor(path: string, { type, tag }: SiteFile): Headers {
  const headers = new Headers({
    'Content-Type': type,
    // Always ask again, but skip the download when nothing changed.
    'Cache-Control': tag ? 'no-cache' : 'no-store',
  });
  if (tag) {
    headers.set('ETag', tag);
  }
  if (path === '/') {
    headers.set('Vary', 'Accept-Language');
  }
  if (path.startsWith('/about/')) {
    headers.set('X-Robots-Tag', 'noindex');
  }
  return headers;
}
function isUnchanged(request: Request, { tag }: SiteFile): boolean {
  // A proxy may weaken the tag with a W/ prefix, so compare only the quoted part.
  const quotedTag = tag?.replace(/^W\//, '');
  return Boolean(quotedTag && request.headers.get('if-none-match')?.includes(quotedTag));
}

export async function siteResponse(request: Request, assets?: Assets): Promise<Response> {
  const { pathname, search } = new URL(request.url);

  // One address per page, so links and search results never split between two.
  if (/^\/(en|sv|ru)(\/[a-z0-9/-]*)?\/$/.test(pathname)) {
    const location = pathname.replace(/\/+$/, '') + search;
    return new Response(null, { status: 301, headers: { Location: location } });
  }

  // Pages from an older release ask for files with a version in front of the name.
  const path = pathname.replace(/^\/v[a-f0-9]{12}\.([a-z]+\.(?:js|css))$/, '/$1');
  const name = path === '/' ? '/' + visitorLanguage(request) : path;
  const file = Object.hasOwn(siteFiles, name) ? siteFiles[name] : undefined;
  if (!file) {
    return new Response('Not found', { status: 404 });
  }
  const headers = headersFor(path, file);
  if (isUnchanged(request, file)) {
    return new Response(null, { status: 304, headers });
  }
  return 'packed' in file
    ? sendPacked(request, file, headers, assets)
    : sendText(request, file, headers);
}
