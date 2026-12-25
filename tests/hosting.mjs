// Runs two real server processes against one disposable DB, never the configured production file.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const dir = mkdtempSync(join(tmpdir(), 'parley-test-'));
const probe = createServer();
probe.listen(0, '127.0.0.1');
await once(probe, 'listening');
const port = probe.address().port;
await new Promise((r) => probe.close(r));
const origin = 'https://parley.example.org';
const base = 'http://127.0.0.1:' + port;
let server;
async function start(publicOrigin = origin) {
  server = spawn(process.execPath, ['src/server/start.mjs'], {
    env: {
      ...process.env,
      PORT: String(port),
      HOST: '127.0.0.1',
      PUBLIC_ORIGIN: publicOrigin,
      PARLEY_DB: join(dir, 'test.sqlite'),
    },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(() => {
      throw Error('server stopped');
    }),
  ]);
  assert.equal(await (await fetch(base + '/healthz')).text(), 'ok');
}
async function stop() {
  if (!server || server.exitCode !== null || server.signalCode) {
    return;
  }
  const exit = once(server, 'exit');
  server.kill('SIGTERM');
  await exit;
}
async function api(path, body, expected = 200, from = origin) {
  const res = await fetch(base + '/api/' + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: from },
    body: JSON.stringify(body),
  });
  assert.equal(res.status, expected);
  return res.json();
}
try {
  await start();
  const html = await (await fetch(base)).text();
  assert.match(html, /Parley/);
  const assets = Array.from(html.matchAll(/data-from="([a-z]+\.(?:js|css))"/g), (m) => m[1]);
  assert.equal(assets.length, 10);
  for (const name of [
    ...assets,
    'buyer.webp',
    'atlas.webp',
    'card-s0-0.webp',
    'card-s0-0.avif',
    'card-b5-5.webp',
    'share-en.jpg',
    'icon.png',
    'en',
    'sv/learn',
    'sitemap.xml',
  ]) {
    assert.equal((await fetch(base + '/' + name)).status, 200);
  }
  const owner = crypto.randomUUID();
  const id = crypto.randomUUID();
  await api('library', { owner, a: 'list' }, 403, 'https://other.example');
  const host = await api('room', {
    a: 'create',
    seat: 0,
    c: 0,
    limit: 10,
    edition: 3,
    device: owner,
    archiveId: id,
  });
  const guest = await api('room', { a: 'join', code: host.code });
  const move = await api('room', {
    a: 'move',
    code: host.code,
    key: host.key,
    rev: guest.rev,
    action: { id: host.s.secret[0].hand[0][0], rx: -1 },
  });
  await stop();
  await start();
  const sync = await api('room', { a: 'sync', code: host.code, key: guest.key });
  assert.equal(sync.rev, move.rev);
  assert.equal(sync.s.log.length, 1);
  assert.equal((await api('library', { a: 'read', owner, id })).record.s.log.length, 1);
  assert.deepEqual((await api('results', { a: 'board', owner })).rows, []);
  await stop();
  // An unset origin serves both loopback names, and still rejects other sites.
  await start('');
  for (const name of ['localhost', '127.0.0.1']) {
    const local = 'http://' + name + ':' + port;
    for (const [from, status] of [
      [local, 200],
      ['https://other.example', 403],
    ]) {
      const res = await fetch(local + '/api/results', {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: from },
        body: JSON.stringify({ a: 'board', owner }),
      });
      assert.equal(res.status, status, local + ' from ' + from);
    }
  }
  console.log(
    'Passed HTTP assets, origin checks, two seats, replay and room recovery across restart.',
  );
} finally {
  await stop();
  rmSync(dir, { recursive: true, force: true });
}
