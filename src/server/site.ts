// Serves the game, the "what to say" pages and the files search engines read.
import { siteFiles } from './site-files';
import type { SiteFile } from './site-files';

const LANGUAGES = ['en', 'sv', 'ru'];

/** The first language the browser asks for that we have. Crawlers ask for none and get English. */
function visitorLanguage(request: Request): string {
  const wanted = (request.headers.get('accept-language') ?? '')
    .toLowerCase()
    .split(',')
    .map((language) => language.trim().slice(0, 2));
  return wanted.find((language) => LANGUAGES.includes(language)) ?? 'en';
}

function sendPage(request: Request, path: string, file: SiteFile, tag: string): Response {
  const headers = new Headers({
    'Content-Type': file.type,
    // Always ask again, but skip the download when nothing changed.
    'Cache-Control': 'no-cache',
    ETag: tag,
  });
  if (path === '/') {
    headers.set('Vary', 'Accept-Language');
  }
  if (path.startsWith('/about/')) {
    headers.set('X-Robots-Tag', 'noindex');
  }

  // A proxy may weaken the tag with a W/ prefix, so compare only the quoted part.
  const quotedTag = tag.replace(/^W\//, '');
  if (request.headers.get('if-none-match')?.includes(quotedTag)) {
    return new Response(null, { status: 304, headers });
  }
  const { origin } = new URL(request.url);
  return new Response(file.body.replaceAll('__ORIGIN__', origin), { headers });
}

export function siteResponse(request: Request): Response {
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
  if (file.tag) {
    return sendPage(request, path, file, file.tag);
  }
  return new Response(file.body, {
    headers: { 'Content-Type': file.type, 'Cache-Control': 'no-store' },
  });
}
