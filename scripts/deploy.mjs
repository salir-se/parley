// Applies pending D1 migrations, deploys one environment, then checks its live site.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const env = process.argv[2];
const hosts = { staging: 'parley.salir.one', production: 'parley.salir.se' };
if (!Object.hasOwn(hosts, env)) {
  throw Error('Usage: bun scripts/deploy.mjs staging|production');
}
if (
  readFileSync('wrangler.toml', 'utf8').includes('REPLACE_WITH_' + env.toUpperCase() + '_D1_ID')
) {
  throw Error('Set the ' + env + ' database_id in wrangler.toml first.');
}
function wrangler(...args) {
  const { status } = spawnSync('bunx', ['wrangler@4.155.0', ...args, '--env', env], {
    stdio: 'inherit',
  });
  if (status) {
    process.exit(status);
  }
}
// Wrangler looks for the picture folder before it runs its own build step.
if (spawnSync('bun', ['run', 'build'], { stdio: 'inherit' }).status) {
  process.exit(1);
}
wrangler('d1', 'migrations', 'apply', 'DB', '--remote');
wrangler('deploy');
// A new custom domain can take a few minutes to receive its certificate.
const origin = 'https://' + hosts[env];
let last;
for (let n = 0; n < 30; n++) {
  try {
    const page = await fetch(origin, { signal: AbortSignal.timeout(10000) });
    const board = await fetch(origin + '/api/results', {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin },
      body: JSON.stringify({ a: 'board', owner: crypto.randomUUID() }),
      signal: AbortSignal.timeout(10000),
    });
    if (page.ok && (await page.text()).includes('Parley') && board.ok) {
      console.log('Live and reading D1: ' + origin);
      process.exit(0);
    }
    last = 'page ' + page.status + ', leaderboard ' + board.status;
  } catch (e) {
    last = e.message;
  }
  await new Promise((r) => setTimeout(r, 10000));
}
throw Error('Deployed, but ' + origin + ' is not healthy: ' + last);
