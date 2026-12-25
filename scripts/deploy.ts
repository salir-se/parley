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
/**
 * The PostHog project of each site. These are not secrets: every browser gets them. A site without
 * one has no statistics. Production has none yet, so its numbers can't mix with those of staging.
 */
const POSTHOG = new Map([
  [
    'staging',
    {
      VITE_POSTHOG_PROJECT_TOKEN: 'phc_pjpQ525Lo9RuRjJaXeG4BtmJY4JWtvY9gGP28hnuKyct',
      VITE_POSTHOG_HOST: 'https://eu.i.posthog.com',
    },
  ],
]);
const MAX_CHECKS = 30;
const CHECK_TIMEOUT_MS = 10_000;
const PAUSE_MS = 10_000;

const environment = process.argv[2] ?? '';
const host = HOSTS.get(environment);
if (!host) {
  throw new Error('Usage: bun scripts/deploy.ts staging|production');
}
const origin = 'https://' + host;

function run(...command: string[]): void {
  const { exitCode } = Bun.spawnSync(command, {
    cwd: ROOT,
    // Wrangler hands this on to the build.
    env: { ...process.env, ...POSTHOG.get(environment), PARLEY_ORIGIN: origin },
    stdio: ['inherit', 'inherit', 'inherit'],
  });
  if (exitCode !== 0) {
    process.exit(exitCode);
  }
}

/** Returns what is wrong, or null when the page and the database both answer. */
async function findProblem(origin: string): Promise<string | null> {
  const signal = AbortSignal.timeout(CHECK_TIMEOUT_MS);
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

/** A new custom domain can take a few minutes to receive its certificate, so keep trying. */
async function waitUntilHealthy(origin: string): Promise<void> {
  let problem = await findProblem(origin);
  for (let check = 1; problem && check < MAX_CHECKS; check += 1) {
    await Bun.sleep(PAUSE_MS);
    problem = await findProblem(origin);
  }
  if (problem) {
    throw new Error(`Deployed, but ${origin} is not healthy: ${problem}`);
  }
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

await waitUntilHealthy(origin);
console.log('Live and reading D1: ' + origin);
