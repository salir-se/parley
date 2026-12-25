// Plays real matches in Chromium and checks every turn against the rules engine.
//   bun run test:smoke                       a local server with a disposable database
//   SMOKE_URL=https://… bun run test:smoke   a deployed site
//
// SMOKE_ONLY=signIn runs one kind of job: match, duel, signIn or guide.
// SMOKE_WORKERS is how many jobs run at once, and SMOKE_SHOTS a folder for screenshots.
// CHROMIUM_PATH picks another browser than Playwright's own.
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

import { playDuel } from './smoke/duel';
import { readGuide } from './smoke/guide';
import { playMatch } from './smoke/match';
import type { MatchOptions } from './smoke/match';
import { Report } from './smoke/report';
import { playWithFreeAi } from './smoke/sign-in';
import { COMPUTER, ONE_SCREEN } from './smoke/steps';
import type { Look, SmokeRun } from './smoke/tab';
import { createTemporaryFolder, findFreePort, startServer } from './support/standalone-server';

interface Job {
  kind: 'match' | 'duel' | 'signIn' | 'guide';
  start(run: SmokeRun): Promise<void>;
}

const DEFAULT_WORKERS = 5;

const generalMatches: MatchOptions[] = [
  { mode: COMPUTER, seat: 0 },
  { mode: COMPUTER, seat: 1 },
  { mode: COMPUTER, seat: 0, size: 'phone' },
  { mode: COMPUTER, seat: 1, size: 'phone', lang: 1 },
  { mode: COMPUTER, seat: 0, lang: 2, size: 'phone' },
  { mode: COMPUTER, seat: 1, lang: 2 },
  { mode: ONE_SCREEN, limit: 10, style: 'listener' },
  { mode: ONE_SCREEN, lang: 1, size: 'small' },
  { mode: ONE_SCREEN, lang: 2, size: 'small', limit: 10 },
  { mode: ONE_SCREEN, style: 'reckless' },
  { mode: ONE_SCREEN, style: 'reckless', lang: 1 },
  { mode: ONE_SCREEN, style: 'reckless', lang: 2, size: 'phone' },
];

const SPREAD: Look[] = [
  { lang: 0, size: 'phone' },
  { lang: 1, size: 'desktop' },
  { lang: 2, size: 'small' },
];
/** The stories told in the owner's own words. */
const NEW_STORIES = Array.from({ length: 30 }, (_, n) => 54 + n);
/** One story of each of the first situations and all new ones, spread over languages and sizes. */
const situationMatches = [
  28,
  22,
  29,
  14,
  25,
  23,
  32,
  35,
  38,
  41,
  44,
  47,
  50,
  53,
  ...NEW_STORIES,
].map((story, n): MatchOptions => ({ mode: COMPUTER, story, ...SPREAD[n % SPREAD.length] }));
/** The stories where leaving can be right, from both seats. */
const leaveMatches: MatchOptions[] = [
  { mode: COMPUTER, story: 36, lang: 1, size: 'phone' },
  { mode: COMPUTER, story: 37, seat: 1, lang: 2 },
  { mode: ONE_SCREEN, story: 38, lang: 0, size: 'small' },
];
const ONLINE_LOOKS: Look[] = [{}, { lang: 1, size: 'phone' }, { lang: 2, size: 'small' }];

const allJobs: Job[] = [
  ...[...generalMatches, ...situationMatches, ...leaveMatches].map((options): Job => ({
    kind: 'match',
    start: (run) => playMatch(run, options),
  })),
  ...ONLINE_LOOKS.map((look): Job => ({ kind: 'duel', start: (run) => playDuel(run, look) })),
  ...ONLINE_LOOKS.map((look): Job => ({
    kind: 'signIn',
    start: (run) => playWithFreeAi(run, look),
  })),
  ...SPREAD.map((look): Job => ({ kind: 'guide', start: (run) => readGuide(run, look) })),
];

interface Site {
  url: string;
  stop(): Promise<void>;
}

async function startSite(): Promise<Site> {
  const folder = createTemporaryFolder('smoke');
  const port = await findFreePort();
  const server = await startServer({ port, database: join(folder, 'smoke.sqlite') });
  return {
    url: `http://127.0.0.1:${port}`,
    stop: async () => {
      await server.stop();
      rmSync(folder, { recursive: true, force: true });
    },
  };
}

async function bundlePageTools(): Promise<string> {
  const entry = join(import.meta.dir, 'smoke/page-tools.ts');
  const { outputs } = await Bun.build({ entrypoints: [entry], format: 'iife', target: 'browser' });
  const [script] = outputs;
  if (!script) {
    throw new Error('page-tools.ts could not be bundled');
  }
  return script.text();
}

async function runJobs(jobs: Job[], run: SmokeRun, workers: number): Promise<void> {
  const waiting = jobs.values();
  const work = async (): Promise<void> => {
    // The workers share one iterator, so each job runs once.
    for (const job of waiting) {
      await job.start(run);
    }
  };
  await Promise.all(Array.from({ length: workers }, work));
}

const { SMOKE_URL, SMOKE_ONLY, SMOKE_WORKERS, SMOKE_SHOTS, CHROMIUM_PATH } = process.env;
const jobs = allJobs.filter(({ kind }) => !SMOKE_ONLY || kind === SMOKE_ONLY);
const shots = SMOKE_SHOTS === '' ? undefined : SMOKE_SHOTS;
if (shots !== undefined) {
  mkdirSync(shots, { recursive: true });
}

const report = new Report();
const site: Site = SMOKE_URL
  ? { url: SMOKE_URL, stop: () => Promise.resolve() }
  : await startSite();
try {
  const browser = await chromium.launch(CHROMIUM_PATH ? { executablePath: CHROMIUM_PATH } : {});
  try {
    const run = { browser, url: site.url, report, shots, pageTools: await bundlePageTools() };
    await runJobs(jobs, run, Number(SMOKE_WORKERS) || DEFAULT_WORKERS);
  } finally {
    await browser.close();
  }
} finally {
  await site.stop();
}
report.print(jobs.length);
process.exitCode = report.problems > 0 || report.matches < jobs.length ? 1 : 0;
