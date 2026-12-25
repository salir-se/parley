// Applies pending D1 migrations, deploys one environment, then checks its live site.
//   bun scripts/deploy.ts staging|production
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dir, '..');
const WRANGLER = 'wrangler@4.155.0';
const HOSTS = new Map([
  ['staging', 'parley.salir.one'],
  ['production', 'parley.salir.se'],
]);
const CHECKS = 30;
const PAUSE = 10_000;

function run(...command: string[]): void {
  const { exitCode } = Bun.spawnSync(command, {
    cwd: ROOT,
    stdio: ['inherit', 'inherit', 'inherit'],
  });
  if (exitCode !== 0) {
    process.exit(exitCode);
  }
}

/** Returns what is wrong, or null when the page and the database both answer. */
async function findProblem(origin: string): Promise<string | null> {
  const signal = AbortSignal.timeout(PAUSE);
  try {
    const page = await fetch(origin, { signal });
    const leaderboard = await fetch(origin + '/api/results', {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin },
      body: JSON.stringify({ a: 'board', owner: crypto.randomUUID() }),
      signal,
    });
    const isHealthy = page.ok && leaderboard.ok && (await page.text()).includes('Parley');
    return isHealthy ? null : `page ${page.status}, leaderboard ${leaderboard.status}`;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

const environment = process.argv[2] ?? '';
const host = HOSTS.get(environment);
if (!host) {
  throw new Error('Usage: bun scripts/deploy.ts staging|production');
}
const missingDatabase = `REPLACE_WITH_${environment.toUpperCase()}_D1_ID`;
if (readFileSync(join(ROOT, 'wrangler.toml'), 'utf8').includes(missingDatabase)) {
  throw new Error(`Set the ${environment} database_id in wrangler.toml first.`);
}

// Wrangler looks for the picture folder before it runs its own build step.
run('bun', 'run', 'build');
const target = ['--env', environment];
run('bunx', WRANGLER, 'd1', 'migrations', 'apply', 'DB', '--remote', ...target);
run('bunx', WRANGLER, 'deploy', ...target);

// A new custom domain can take a few minutes to receive its certificate.
const origin = 'https://' + host;
let problem = await findProblem(origin);
for (let attempt = 1; problem && attempt < CHECKS; attempt += 1) {
  await Bun.sleep(PAUSE);
  problem = await findProblem(origin);
}
if (problem) {
  throw new Error(`Deployed, but ${origin} is not healthy: ${problem}`);
}
console.log('Live and reading D1: ' + origin);
