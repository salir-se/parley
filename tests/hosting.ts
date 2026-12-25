// Runs the real server on a disposable database, and restarts it in the middle of a match.
//   bun run test:hosting
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { join } from 'node:path';

import { createApi, createEndpoint, FOREIGN_ORIGIN } from './support/client';
import { checkOnlineMatch, startOnlineMatch } from './support/online-match';
import { createTemporaryFolder, findFreePort, startServer } from './support/standalone-server';

const PUBLIC_ORIGIN = 'https://parley.example.org';

const folder = createTemporaryFolder('hosting');
const database = join(folder, 'test.sqlite');
const port = await findFreePort();
const base = `http://127.0.0.1:${port}`;
const api = createApi(fetch, base, PUBLIC_ORIGIN);

/** Starts a server, runs the checks while it is up, and always stops it. */
async function whileRunning<Result>(
  publicOrigin: string,
  check: () => Promise<Result>,
): Promise<Result> {
  const server = await startServer({ port, database, publicOrigin });
  try {
    assert.equal(await (await fetch(base + '/healthz')).text(), 'ok');
    return await check();
  } finally {
    await server.stop();
  }
}

async function checkFiles(): Promise<void> {
  const html = await (await fetch(base)).text();
  assert.match(html, /Parley/);
  const inlined = [...html.matchAll(/data-from="([a-z]+\.(?:js|css))"/g)].map(([, name]) => name);
  assert.deepEqual(inlined, ['panda.css', 'style.css', 'mandate.css', 'guide.css', 'app.js']);
  for (const name of [
    ...inlined,
    ...['buyer.webp', 'atlas.webp', 'card-s0-0.webp', 'card-s0-0.avif', 'card-b5-5.webp'],
    ...['share-en.jpg', 'icon.png', 'en', 'sv/learn', 'sitemap.xml'],
  ]) {
    assert.equal((await fetch(`${base}/${name}`)).status, 200, name);
  }
}

async function checkForeignSite(): Promise<void> {
  const foreign = createApi(fetch, base, FOREIGN_ORIGIN);
  await foreign.library.refuses(403, { a: 'list', owner: crypto.randomUUID() });
}

/** Without a public address, both names of this machine work, and other sites are still refused. */
async function checkLoopbackNames(): Promise<void> {
  for (const name of ['localhost', '127.0.0.1']) {
    const local = `http://${name}:${port}`;
    const url = local + '/api/results';
    const board = { a: 'board', owner: crypto.randomUUID() };
    await createEndpoint(fetch, url, local).ask(board);
    await createEndpoint(fetch, url, FOREIGN_ORIGIN).refuses(403, board);
  }
}

try {
  const match = await whileRunning(PUBLIC_ORIGIN, async () => {
    await checkFiles();
    await checkForeignSite();
    return startOnlineMatch(api);
  });
  await whileRunning(PUBLIC_ORIGIN, () => checkOnlineMatch(api, match));
  await whileRunning('', checkLoopbackNames);
  console.log(
    'Passed HTTP assets, origin checks, two seats, replay and room recovery across restart.',
  );
} finally {
  rmSync(folder, { recursive: true, force: true });
}
