// The entry point on Cloudflare. The standalone server in start.ts runs the same code.
import type { Database } from './database';
import { json } from './http';
import { libraryApi } from './library';
import { modelApi } from './model-move';
import { resultsApi } from './results';
import { roomApi } from './rooms';
import { siteResponse } from './site';

/** The static files Cloudflare stores with the Worker. */
export interface Assets {
  fetch(address: URL): Promise<Response>;
}

export interface Environment {
  DB: Database;
  /** Only on Cloudflare. Elsewhere the pages are inside the bundle. */
  ASSETS?: Assets;
  /** "yes" keeps the whole site out of search engines and AI assistants. */
  HIDE_FROM_SEARCH?: string;
  /** Only on Cloudflare. The standalone server relies on its reverse proxy. */
  API_LIMIT?: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

export interface Worker {
  fetch(request: Request, environment: Environment): Promise<Response>;
}

async function isOverLimit(request: Request, environment: Environment): Promise<boolean> {
  if (!environment.API_LIMIT) {
    return false;
  }
  const key = request.headers.get('cf-connecting-ip') ?? 'unknown';
  const { success } = await environment.API_LIMIT.limit({ key });
  return !success;
}

async function route(request: Request, environment: Environment): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (pathname.startsWith('/api/') && (await isOverLimit(request, environment))) {
    return json({ error: 'busy' }, 429, { 'Retry-After': '60' });
  }

  switch (pathname) {
    case '/api/library':
      return libraryApi(request, environment.DB);
    case '/api/results':
      return resultsApi(request, environment.DB);
    case '/api/ai':
      return modelApi(request);
    case '/api/room':
      return roomApi(request, environment.DB);
    default:
      return siteResponse(request, environment.ASSETS);
  }
}

const worker: Worker = {
  async fetch(request, environment) {
    const response = await route(request, environment);
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('Referrer-Policy', 'same-origin');
    response.headers.set('Content-Security-Policy', "frame-ancestors 'none'");
    if (environment.HIDE_FROM_SEARCH === 'yes') {
      response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    }
    return response;
  },
};

// Cloudflare looks for the default export.
export default worker;
