// Keeps the PostHog dashboard and its page in the docs the same as infra/posthog/dashboard.yaml.
//   bun run dashboard [docs|check|apply]
// Check and apply need PostHog's command line tool, signed in: hog login
import { join } from 'node:path';

import { dashboard, dashboardPage, queryOf } from './dashboard/definition';
import type { Chart } from './dashboard/definition';
import {
  addChart,
  arrangeCharts,
  changeChart,
  createDashboard,
  findDashboard,
  readCharts,
} from './dashboard/posthog';
import type { LiveChart } from './dashboard/posthog';

export const DASHBOARD_PAGE = join(import.meta.dir, '../docs/Dashboard.md');

/** True when everything we ask for is in PostHog's answer. PostHog adds defaults of its own. */
export function includes(actual: unknown, wanted: unknown): boolean {
  if (typeof wanted !== 'object' || wanted === null) {
    return actual === wanted;
  }
  if (typeof actual !== 'object' || actual === null) {
    return false;
  }
  if (Array.isArray(wanted) && (!Array.isArray(actual) || actual.length !== wanted.length)) {
    return false;
  }
  const found = new Map<string, unknown>(Object.entries(actual));
  return Object.entries(wanted).every(([key, value]) => includes(found.get(key), value));
}

const isSame = (live: LiveChart, chart: Chart): boolean =>
  live.description === chart.question && includes(live.query, queryOf(chart));

const isInPlace = (live: LiveChart, chart: Chart): boolean => includes(live.place, chart.place);

async function check(): Promise<string[]> {
  const found = await findDashboard(dashboard.name);
  if (!found) {
    return [`missing dashboard: ${dashboard.name}`];
  }
  const live = await readCharts(found.id);
  const problems = dashboard.charts.flatMap((chart) => {
    const match = live.get(chart.name);
    if (!match) {
      return [`missing: ${chart.name}`];
    }
    return [
      ...(isSame(match, chart) ? [] : [`different: ${chart.name}`]),
      ...(isInPlace(match, chart) ? [] : [`moved: ${chart.name}`]),
    ];
  });
  const known = new Set(dashboard.charts.map(({ name }) => name));
  const extra = [...live.keys()].filter((name) => !known.has(name));
  return [
    ...(found.description === dashboard.description ? [] : ['different: the description']),
    ...problems,
    ...extra.map((name) => `not in the file: ${name}. Add it there, or delete it in PostHog`),
  ];
}

async function apply(): Promise<void> {
  const found = await findDashboard(dashboard.name);
  const id = found?.id ?? (await createDashboard(dashboard));
  const live = await readCharts(id);
  for (const chart of dashboard.charts) {
    const match = live.get(chart.name);
    if (!match) {
      await addChart(id, chart);
      console.log(`added: ${chart.name}`);
    } else if (!isSame(match, chart)) {
      await changeChart(match.id, chart);
      console.log(`changed: ${chart.name}`);
    }
  }
  await arrangeCharts(id, dashboard);
}

async function run(command: string): Promise<void> {
  if (command === 'docs') {
    await Bun.write(DASHBOARD_PAGE, dashboardPage());
    return;
  }
  if (command === 'apply') {
    await apply();
  } else if (command !== 'check') {
    throw new Error('Usage: bun run dashboard [docs|check|apply]');
  }
  const problems = await check();
  console.log(problems.join('\n') || 'PostHog is the same as dashboard.yaml.');
  process.exitCode = problems.length > 0 ? 1 : 0;
}

if (import.meta.main) {
  await run(process.argv[2] ?? 'docs');
}
