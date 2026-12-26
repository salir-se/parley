// The dashboard may only ask for things Parley really counts, and its page must match it.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'bun:test';

import { DASHBOARD_PAGE, includes } from '~/scripts/dashboard';
import { dashboard, dashboardPage, kindsOf, queryOf, sqlOf } from '~/scripts/dashboard/definition';
import type { Chart } from '~/scripts/dashboard/definition';

import { ROOT } from './support/root';

const GRID_WIDTH = 12;
const EVENTS = join(ROOT, 'src/web/analytics/events.yaml');
/** Not in events.yaml: we add it to every page view. */
const PAGE_FACTS = ['page_title'];

interface EventList {
  events: Record<string, { params: Record<string, string> }>;
}
const { events } = Bun.YAML.parse(readFileSync(EVENTS, 'utf8')) as EventList;
const facts = new Set([
  ...PAGE_FACTS,
  ...Object.values(events).flatMap(({ params }) => Object.keys(params)),
]);

/** Names that start with $ are PostHog's own. */
const isUnknown = (name: string, known: (name: string) => boolean): boolean =>
  !name.startsWith('$') && !known(name);

function eventsIn({ lines = [], funnel = [], bars, pie, table = '' }: Chart): string[] {
  const drawn = [...lines, ...funnel, bars, pie].flatMap((counted) => counted?.event ?? []);
  const conditions = sqlOf(table).matchAll(/event (?:=|IN) (\([^)]*\)|'[^']*')/g);
  const queried = [...conditions].flatMap(([, names = '']) =>
    [...names.matchAll(/'([^']+)'/g)].map(([, name = '']) => name),
  );
  return [...drawn, ...queried];
}

function factsIn({ funnel = [], bars, pie, table = '' }: Chart): string[] {
  return [
    ...funnel.flatMap(({ where, at_least }) => Object.keys({ ...where, ...at_least })),
    ...[bars, pie].flatMap((split) => split?.by ?? []),
    ...[...sqlOf(table).matchAll(/properties\.([$\w]+)/g)].map(([, name = '']) => name),
  ];
}

test('docs/Dashboard.md is up to date', () => {
  assert.equal(readFileSync(DASHBOARD_PAGE, 'utf8'), dashboardPage(), 'run: bun run dashboard');
});

test.each(dashboard.charts)('$name asks for things we count, and serves a goal', (chart) => {
  assert.ok(eventsIn(chart).length > 0);
  expect(eventsIn(chart).filter((name) => isUnknown(name, (event) => event in events))).toEqual([]);
  expect(factsIn(chart).filter((name) => isUnknown(name, (fact) => facts.has(fact)))).toEqual([]);
  assert.equal(kindsOf(chart).length, 1, 'one way to draw it');
  assert.ok(chart.goal in dashboard.goals, 'unknown goal');
  assert.ok(queryOf(chart));
});

test('every goal has a chart, and chart names are unique', () => {
  const goals = new Set(dashboard.charts.map(({ goal }) => goal));
  expect([...goals].toSorted()).toEqual(Object.keys(dashboard.goals).toSorted());
  assert.equal(new Set(dashboard.charts.map(({ name }) => name)).size, dashboard.charts.length);
});

test('charts fit on the grid without overlapping', () => {
  const taken = new Set<string>();
  for (const { name, place } of dashboard.charts) {
    const [column, row, width, height] = place;
    assert.ok(column >= 0 && column + width <= GRID_WIDTH, name);
    for (let cell = 0; cell < width * height; cell += 1) {
      const spot = `${column + (cell % width)},${row + Math.floor(cell / width)}`;
      assert.ok(!taken.has(spot), `${name} overlaps at ${spot}`);
      taken.add(spot);
    }
  }
});

test('a changed chart is noticed, and the defaults PostHog adds are not', () => {
  const live = { kind: 'TrendsQuery', series: [{ event: 'a', math: 'total' }], version: 2 };
  assert.ok(includes(live, { kind: 'TrendsQuery', series: [{ event: 'a' }] }));
  assert.ok(!includes(live, { series: [{ event: 'b' }] }));
  assert.ok(!includes(live, { series: [] }));
});
