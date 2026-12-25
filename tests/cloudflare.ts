// Runs the staging configuration in Cloudflare's local runtime, with a disposable D1 database.
//   bun run test:cloudflare
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';

import { createApi, FOREIGN_ORIGIN } from './support/client';
import { checkOnlineMatch, startOnlineMatch } from './support/online-match';
import { ROOT } from './support/root';
import { createTemporaryFolder, findFreePort } from './support/standalone-server';

const WRANGLER = 'wrangler@4.155.0';
const START_ATTEMPTS = 80;
const START_PAUSE = 500;
const CONTENT_TYPES = [
  ['atlas.webp', 'image/webp'],
  ['card-s0-0.webp', 'image/webp'],
  ['card-b5-5.webp', 'image/webp'],
  ['card-s0-0.avif', 'image/avif'],
  ['share-en.jpg', 'image/jpeg'],
] as const;

const folder = createTemporaryFolder('cloudflare');
const port = await findFreePort();
const address = `127.0.0.1:${port}`;
const origin = 'http://' + address;
const api = createApi(fetch, origin, origin);
const target = ['--local', '--env', 'staging', '--persist-to', folder];
const environment = { ...process.env, CI: '1', PARLEY_ORIGIN: origin };

function run(...command: string[]): void {
  const { exitCode, stdout, stderr } = Bun.spawnSync(command, { cwd: ROOT, env: environment });
  assert.equal(exitCode, 0, `${command.join(' ')}\n${stdout.toString()}${stderr.toString()}`);
}

/**
 * Wrangler's local proxy can't run on Bun yet: https://github.com/oven-sh/bun/issues/39247
 * This is the only command in the project that needs Node.js.
 */
function startWrangler(): Bun.Subprocess<'ignore', 'pipe', 'pipe'> {
  // `bun run` puts a stand-in called node first on the path, so skip that folder.
  const realNode = (process.env['PATH'] ?? '')
    .split(':')
    .filter((entry) => !entry.includes('/bun-node-'))
    .join(':');
  const network = ['--ip', '127.0.0.1', '--port', String(port)];
  const names = ['--host', address, '--local-upstream', address];
  return Bun.spawn(['npx', '--yes', WRANGLER, 'dev', ...network, ...names, ...target], {
    cwd: ROOT,
    env: { ...environment, PATH: realNode },
    stdio: ['ignore', 'pipe', 'pipe'],
    // Its own process group, so stopping it also stops the runtime it starts.
    detached: true,
  });
}

type Wrangler = ReturnType<typeof startWrangler>;

/** Returns the start page, or fails with everything Wrangler printed. */
async function waitForPage({ stdout, stderr }: Wrangler): Promise<Response> {
  let log = '';
  const collect = async (output: ReadableStream<Uint8Array>): Promise<void> => {
    const decoder = new TextDecoder();
    for await (const chunk of output) {
      log += decoder.decode(chunk, { stream: true });
    }
  };
  void collect(stdout);
  void collect(stderr);

  for (let attempt = 0; attempt < START_ATTEMPTS; attempt += 1) {
    await Bun.sleep(START_PAUSE);
    const page = await fetch(origin).catch(() => null);
    if (page?.ok) {
      return page;
    }
  }
  assert.fail('Wrangler never served the start page:\n' + log);
}

async function stop(wrangler: Wrangler): Promise<void> {
  try {
    process.kill(-wrangler.pid, 'SIGTERM');
  } catch {
    // It had already stopped by itself.
  }
  await wrangler.exited;
}

async function checkSite(page: Response): Promise<void> {
  assert.match(await page.text(), /Parley/);
  assert.equal(page.headers.get('x-robots-tag'), null, 'search engines may read the site');
  assert.equal(page.headers.get('x-content-type-options'), 'nosniff');
  for (const [name, type] of CONTENT_TYPES) {
    assert.equal((await fetch(`${origin}/${name}`)).headers.get('content-type'), type, name);
  }
  for (const path of ['/ru', '/sv/learn', '/robots.txt']) {
    assert.equal((await fetch(origin + path)).status, 200, path);
  }
}

/** Pages were compressed at build time, and must arrive exactly like that. */
async function checkPackedPages(): Promise<void> {
  const headers = { 'accept-encoding': 'br' };
  const untouched = await fetch(origin + '/en', { headers, decompress: false });
  assert.equal(untouched.headers.get('content-encoding'), 'br');
  assert.match(untouched.headers.get('cache-control') ?? '', /no-transform/);
  const sent = Buffer.from(await untouched.arrayBuffer());
  const html = brotliDecompressSync(sent).toString();
  assert.ok(html.includes(`<link rel="canonical" href="${origin}/en"`), 'the address is wrong');
  assert.ok(!html.includes('__ORIGIN__'));
  assert.ok(sent.length < html.length / 3, `${sent.length} bytes is too much`);

  const tag = untouched.headers.get('etag');
  assert(tag);
  const again = await fetch(origin + '/en', { headers: { 'if-none-match': tag } });
  assert.equal(again.status, 304);
}

async function checkForeignSite(): Promise<void> {
  const foreign = createApi(fetch, origin, FOREIGN_ORIGIN);
  await foreign.library.refuses(403, { a: 'list', owner: crypto.randomUUID() });
}

async function checkRateLimit(): Promise<void> {
  // 650 requests exceed the cap even when they straddle two one-minute windows.
  const ROUNDS = 26;
  const REQUESTS = 25;
  const board = { a: 'board', owner: crypto.randomUUID() };
  for (let round = 0; round < ROUNDS; round += 1) {
    const requests = Array.from({ length: REQUESTS }, () => api.results.post(board));
    const answers = await Promise.all(requests);
    if (answers.some(({ status }) => status === 429)) {
      return;
    }
  }
  assert.fail('rate limit never triggered');
}

let wrangler: Wrangler | undefined;
try {
  run('bun', 'run', 'build');
  run('bunx', WRANGLER, 'd1', 'migrations', 'apply', 'DB', ...target);
  wrangler = startWrangler();
  await checkSite(await waitForPage(wrangler));
  await checkPackedPages();
  await checkForeignSite();
  await checkOnlineMatch(api, await startOnlineMatch(api));
  await checkRateLimit();
  console.log(
    'Passed workerd assets, compressed pages, headers, D1 migrations, online room, replay and rate limit.',
  );
} finally {
  if (wrangler) {
    await stop(wrangler);
  }
  rmSync(folder, { recursive: true, force: true });
}
