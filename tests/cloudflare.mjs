// Runs the staging configuration in local workerd with disposable D1 storage.
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const dir = mkdtempSync(join(tmpdir(), 'parley-cf-'));
const cli = ['wrangler@4.155.0'];
const common = ['--env', 'staging', '--persist-to', dir];
const probe = createServer().listen(0, '127.0.0.1');
await once(probe, 'listening');
const port = probe.address().port;
await new Promise((r) => probe.close(r));
const origin = 'http://127.0.0.1:' + port;
const post = (path, body, from = origin) =>
  fetch(origin + '/api/' + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: from },
    body: JSON.stringify(body),
  });
const call = async (path, body) => {
  const r = await post(path, body);
  assert.equal(r.status, 200, path + ' ' + body.a);
  return r.json();
};
let server;
try {
  assert.equal(spawnSync('bun', ['run', 'build']).status, 0);
  const applied = spawnSync(
    'bunx',
    [...cli, 'd1', 'migrations', 'apply', 'DB', '--local', ...common],
    { encoding: 'utf8', env: { ...process.env, CI: '1' } },
  );
  assert.equal(applied.status, 0, applied.stdout + applied.stderr);
  // Wrangler's local proxy can't run on Bun yet: https://github.com/oven-sh/bun/issues/39247
  // This is the only command in the project that needs Node.js.
  // `bun run` puts a stand-in called node first on the path, so skip that folder.
  const realNode = process.env.PATH.split(':')
    .filter((folder) => !/\/bun-node-/.test(folder))
    .join(':');
  server = spawn(
    'npx',
    [
      '--yes',
      ...cli,
      'dev',
      '--local',
      '--ip',
      '127.0.0.1',
      '--port',
      String(port),
      '--host',
      '127.0.0.1:' + port,
      '--local-upstream',
      '127.0.0.1:' + port,
      ...common,
    ],
    {
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: true,
      env: { ...process.env, PATH: realNode, CI: '1' },
    },
  );
  let log = '';
  for (const s of [server.stdout, server.stderr]) {
    s.on('data', (d) => (log += d));
  }
  let page;
  for (let n = 0; n < 80 && !page?.ok; n++) {
    await new Promise((r) => setTimeout(r, 500));
    page = await fetch(origin).catch(() => null);
  }
  assert.ok(page?.ok, log);
  assert.match(await page.text(), /Parley/);
  assert.equal(page.headers.get('x-robots-tag'), 'noindex, nofollow');
  assert.equal(page.headers.get('x-content-type-options'), 'nosniff');
  for (const name of ['atlas', 'card-s0-0', 'card-b5-5']) {
    assert.equal(
      (await fetch(origin + '/' + name + '.webp')).headers.get('content-type'),
      'image/webp',
    );
  }
  assert.equal((await fetch(origin + '/card-s0-0.avif')).headers.get('content-type'), 'image/avif');
  assert.equal((await fetch(origin + '/share-en.jpg')).headers.get('content-type'), 'image/jpeg');
  for (const path of ['/ru', '/sv/learn', '/robots.txt']) {
    assert.equal((await fetch(origin + path)).status, 200, path);
  }
  assert.equal(
    (await post('library', { a: 'list', owner: crypto.randomUUID() }, 'https://other.example'))
      .status,
    403,
  );
  const owner = crypto.randomUUID();
  const id = crypto.randomUUID();
  const host = await call('room', {
    a: 'create',
    seat: 0,
    c: 0,
    limit: 10,
    edition: 3,
    device: owner,
    archiveId: id,
  });
  const guest = await call('room', { a: 'join', code: host.code });
  const move = await call('room', {
    a: 'move',
    code: host.code,
    key: host.key,
    rev: guest.rev,
    action: { id: host.s.secret[0].hand[0][0], rx: -1 },
  });
  assert.equal((await call('room', { a: 'sync', code: host.code, key: guest.key })).rev, move.rev);
  assert.equal((await call('library', { a: 'read', owner, id })).record.s.log.length, 1);
  assert.deepEqual((await call('results', { a: 'board', owner })).rows, []);
  // 650 requests exceed the cap even when they straddle two one-minute windows.
  let limited = false;
  for (let n = 0; n < 26 && !limited; n++) {
    limited = (
      await Promise.all(Array.from({ length: 25 }, () => post('results', { a: 'board', owner })))
    ).some((r) => r.status === 429);
  }
  assert.ok(limited, 'rate limit never triggered');
  console.log('Passed workerd assets, headers, D1 migrations, online room, replay and rate limit.');
} finally {
  if (server?.pid) {
    try {
      process.kill(-server.pid, 'SIGTERM');
      await once(server, 'exit');
    } catch {}
  }
  rmSync(dir, { recursive: true, force: true });
}
