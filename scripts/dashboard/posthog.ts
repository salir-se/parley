// Talks to PostHog through its command line tool, which keeps the login.
import { queryOf } from './definition';
import type { Chart, Dashboard } from './definition';

interface FoundDashboard {
  id: number;
  name: string;
  description: string;
}

interface Tile {
  id: number;
  layouts?: { sm?: { x: number; y: number; w: number; h: number } };
  insight?: { id: number; name: string } | null;
}

interface Insight {
  id: number;
  description?: string;
  query: unknown;
}

export interface LiveChart {
  id: number;
  description: string;
  query: unknown;
  place: number[];
}

/** Some answers are one line of JSON inside a text that says how to treat it. */
function parseAnswer(output: string): unknown {
  const answer = JSON.parse(output) as { content?: unknown };
  if (typeof answer.content !== 'string') {
    return answer;
  }
  const json = answer.content.split('\n').find((line) => line.startsWith('{'));
  if (json === undefined) {
    throw new Error('PostHog gave an answer without data: ' + answer.content);
  }
  return JSON.parse(json);
}

async function call<Answer>(tool: string, input: object): Promise<Answer> {
  const hog = Bun.spawn(['hog', 'api', 'call', tool, '-'], {
    stdin: new Blob([JSON.stringify(input)]),
    stdout: 'pipe',
    stderr: 'pipe',
  });
  const [output, problem, exitCode] = await Promise.all([
    new Response(hog.stdout).text(),
    new Response(hog.stderr).text(),
    hog.exited,
  ]);
  if (exitCode !== 0) {
    throw new Error(`PostHog refused ${tool}: ${problem || output}`);
  }
  return parseAnswer(output) as Answer;
}

export async function findDashboard(name: string): Promise<FoundDashboard | undefined> {
  const { results } = await call<{ results: FoundDashboard[] }>('dashboards-get-all', {
    search: name,
  });
  const matches = results.filter((dashboard) => dashboard.name === name);
  if (matches.length > 1) {
    throw new Error(`PostHog has ${matches.length} dashboards called "${name}". Delete one first.`);
  }
  return matches[0];
}

export async function createDashboard({ name, description }: Dashboard): Promise<number> {
  await call('dashboard-create', { name, description, pinned: true });
  const created = await findDashboard(name);
  if (!created) {
    throw new Error('PostHog did not create the dashboard.');
  }
  return created.id;
}

async function readTiles(dashboard: number): Promise<Tile[]> {
  const { tiles } = await call<{ tiles: Tile[] }>('dashboard-get', { id: dashboard });
  return tiles;
}

async function readChart({ insight, layouts }: Tile): Promise<[string, LiveChart][]> {
  if (!insight) {
    return [];
  }
  const { id, description = '', query } = await call<Insight>('insight-get', { id: insight.id });
  const { x = -1, y = -1, w = 0, h = 0 } = layouts?.sm ?? {};
  return [[insight.name, { id, description, query, place: [x, y, w, h] }]];
}

/** The charts on the dashboard, by name. */
export async function readCharts(dashboard: number): Promise<Map<string, LiveChart>> {
  const tiles = await readTiles(dashboard);
  const charts = await Promise.all(tiles.map(readChart));
  return new Map(charts.flat());
}

const contentOf = (chart: Chart): object => ({
  name: chart.name,
  description: chart.question,
  query: queryOf(chart),
});

export async function addChart(dashboard: number, chart: Chart): Promise<void> {
  await call('insight-create', { ...contentOf(chart), dashboards: [dashboard] });
}

export async function changeChart(id: number, chart: Chart): Promise<void> {
  await call('insight-update', { id, ...contentOf(chart) });
}

/** Puts every chart in its place, and updates the dashboard's own description. */
export async function arrangeCharts(id: number, { description, charts }: Dashboard): Promise<void> {
  const places = new Map(charts.map(({ name, place }) => [name, place]));
  const tiles = (await readTiles(id)).flatMap((tile) => {
    const place = places.get(tile.insight?.name ?? '');
    if (!place) {
      return [];
    }
    const [x, y, w, h] = place;
    return [{ id: tile.id, layouts: { sm: { x, y, w, h } } }];
  });
  await call('dashboard-update', { id, description, tiles });
}
