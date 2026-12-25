// A development server that forgets everything when it stops. Changes in src/web/ show on reload.
import { join } from 'node:path';

import './build';
import type { Worker } from '../src/server/worker';
import { openDatabase } from '../src/server/sqlite';

const ROOT = join(import.meta.dir, '..');
const WEB = join(ROOT, 'src/web');

/** Files from the source folder, so an edit shows without a new build. */
async function sourceFile(pathname: string): Promise<Response | null> {
  const isGamePage = /^\/(en|sv|ru)?$/.test(pathname);
  const name = isGamePage ? 'index.html' : pathname.slice(1);
  if (!/^[\w-]+\.\w+$/.test(name)) {
    return null;
  }

  for (const folder of [WEB, join(WEB, 'assets')]) {
    const file = Bun.file(join(folder, name));
    if (await file.exists()) {
      return new Response(file, { headers: { 'cache-control': 'no-store' } });
    }
  }
  return null;
}

const { default: worker } = (await import(join(ROOT, 'dist/server/index.js'))) as {
  default: Worker;
};
const database = openDatabase(':memory:');

const server = Bun.serve({
  hostname: '127.0.0.1',
  port: Number(process.env['PORT'] ?? 3000),
  async fetch(request) {
    const source =
      request.method === 'GET' ? await sourceFile(new URL(request.url).pathname) : null;
    return source ?? worker.fetch(request, { DB: database });
  },
});
console.log('Development server at ' + server.url.origin);
