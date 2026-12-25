// A development server that forgets everything when it stops. It builds again after a change in
// src/, so an edit shows when you reload the page.
import { watch } from 'node:fs';
import { join } from 'node:path';

import type { Worker } from '../src/server/worker';
import { openDatabase } from '../src/server/sqlite';

const ROOT = join(import.meta.dir, '..');

async function build(): Promise<Worker> {
  const { success } = Bun.spawnSync([process.execPath, join(ROOT, 'scripts/build.ts')], {
    stdio: ['ignore', 'inherit', 'inherit'],
  });
  if (!success) {
    throw new Error('The build failed. Fix the error above and reload the page.');
  }
  // A new address, because a module is loaded only once from the same one.
  const address = `${join(ROOT, 'dist/server/index.js')}?built=${Date.now()}`;
  const { default: worker } = (await import(address)) as { default: Worker };
  return worker;
}

const database = openDatabase(':memory:');
/** Every request waits for the same build. */
let current: Promise<Worker> | null = null;
watch(join(ROOT, 'src'), { recursive: true }, () => {
  current = null;
});

async function serveAsset(pathname: string): Promise<Response | null> {
  if (!/^\/[\w-]+\.\w+$/.test(pathname)) {
    return null;
  }
  const file = Bun.file(join(ROOT, 'dist/assets', pathname));
  return (await file.exists()) ? new Response(file) : null;
}

const server = Bun.serve({
  hostname: '127.0.0.1',
  port: Number(process.env['PORT'] ?? 3000),
  async fetch(request) {
    try {
      current ??= build();
      const worker = await current;
      const { pathname } = new URL(request.url);
      return (await serveAsset(pathname)) ?? (await worker.fetch(request, { DB: database }));
    } catch (error) {
      current = null;
      return new Response(String(error), { status: 500 });
    }
  },
});
console.log('Development server at ' + server.url.origin);
