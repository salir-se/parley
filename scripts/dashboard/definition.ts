// Reads infra/posthog/dashboard.yaml, and turns it into PostHog's queries and our page about it.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const FILE = join(import.meta.dir, '../../infra/posthog/dashboard.yaml');

interface Counted {
  event: string;
  label?: string;
  /** Count people instead of events. */
  visitors?: boolean;
}

interface Step extends Counted {
  where?: Record<string, string>;
  at_least?: Record<string, number>;
}

interface Split extends Counted {
  by: string;
  limit?: number;
}

/** A chart has exactly one of these. */
export interface Drawing {
  lines?: Counted[];
  funnel?: Step[];
  bars?: Split;
  pie?: Split;
  table?: string;
}

export interface Chart extends Drawing {
  name: string;
  goal: string;
  question: string;
  why: string;
  act: string;
  note?: string;
  place: [column: number, row: number, width: number, height: number];
}

interface Goal {
  title: string;
  why: string;
}

export interface Dashboard {
  name: string;
  description: string;
  days: number;
  purpose: string;
  goals: Record<string, Goal>;
  matches: string;
  charts: Chart[];
}

export const dashboard = Bun.YAML.parse(readFileSync(FILE, 'utf8')) as Dashboard;

const DATES = { date_from: `-${dashboard.days}d` };
const DEFAULT_LIMIT = 15;

const KINDS = {
  lines: 'Lines per day',
  funnel: 'Steps',
  bars: 'Bars',
  pie: 'Pie',
  table: 'Table',
} satisfies Record<keyof Drawing, string>;

type Query = Record<string, unknown>;

/** The table's query, with the shared part about matches filled in. */
export const sqlOf = (table: string): string => table.replace('{matches}', () => dashboard.matches);

function filtersOf({ where = {}, at_least = {} }: Step): Query[] {
  return [
    ...Object.entries(where).map(([key, value]) => ({
      key,
      value: [value],
      operator: 'exact',
      type: 'event',
    })),
    ...Object.entries(at_least).map(([key, value]) => ({
      key,
      value,
      operator: 'gte',
      type: 'event',
    })),
  ];
}

function seriesOf(step: Step): Query {
  const properties = filtersOf(step);
  return {
    kind: 'EventsNode',
    event: step.event,
    ...(step.label === undefined ? {} : { custom_name: step.label }),
    ...(step.visitors === true ? { math: 'dau' } : {}),
    ...(properties.length > 0 ? { properties } : {}),
  };
}

const chartOf = (source: Query): Query => ({
  kind: 'InsightVizNode',
  source: { dateRange: DATES, ...source },
});

function trendOf(display: string, events: Counted[], split?: Split): Query {
  const breakdownFilter = split && {
    breakdowns: [{ property: split.by, type: 'event' }],
    breakdown_limit: split.limit ?? DEFAULT_LIMIT,
  };
  return chartOf({
    kind: 'TrendsQuery',
    interval: 'day',
    series: events.map(seriesOf),
    trendsFilter: { display },
    ...(breakdownFilter ? { breakdownFilter } : {}),
  });
}

const funnelOf = (steps: Step[]): Query =>
  chartOf({
    kind: 'FunnelsQuery',
    series: steps.map(seriesOf),
    funnelsFilter: {
      funnelVizType: 'steps',
      funnelWindowInterval: 1,
      funnelWindowIntervalUnit: 'day',
    },
  });

const tableOf = (table: string): Query => ({
  kind: 'DataVisualizationNode',
  source: { kind: 'HogQLQuery', query: sqlOf(table), filters: { dateRange: DATES } },
});

/** The chart in PostHog's own words. */
export function queryOf({ name, lines, funnel, bars, pie, table }: Chart): Query {
  if (lines) {
    return trendOf('ActionsLineGraph', lines);
  }
  if (funnel) {
    return funnelOf(funnel);
  }
  if (bars) {
    return trendOf('ActionsBarValue', [bars], bars);
  }
  if (pie) {
    return trendOf('ActionsPie', [pie], pie);
  }
  if (table !== undefined) {
    return tableOf(table);
  }
  throw new Error(`"${name}" has nothing to draw.`);
}

export function kindsOf(chart: Chart): string[] {
  return Object.entries(KINDS).flatMap(([key, kind]) => (key in chart ? [kind] : []));
}

/** The charts of each row of the dashboard, from left to right. */
function rowsOf(charts: Chart[]): Chart[][] {
  const rows = Map.groupBy(charts, ({ place: [, row] }) => row);
  return [...rows]
    .toSorted(([a], [b]) => a - b)
    .map(([, row]) => row.toSorted((a, b) => a.place[0] - b.place[0]));
}

const sectionOf = (chart: Chart): string =>
  [
    `### ${chart.name}`,
    `**${chart.question}** (${kindsOf(chart).join()})`,
    [
      `- **Why it's here:** ${chart.why}`,
      `- **What to do with it:** ${chart.act}`,
      ...(chart.note === undefined ? [] : [`- **Good to know:** ${chart.note}`]),
    ].join('\n'),
  ].join('\n\n');

/** docs/Dashboard.md */
export function dashboardPage(): string {
  const { name, purpose, days, goals, charts } = dashboard;
  const chapters = Object.entries(goals).map(([key, { title, why }]) =>
    [
      `## Goal: ${title.charAt(0).toLowerCase()}${title.slice(1)}`,
      why,
      ...charts.filter(({ goal }) => goal === key).map(sectionOf),
    ].join('\n\n'),
  );
  const goalList = Object.values(goals).map(({ title, why }) => `- **${title}.** ${why}`);
  const rows = rowsOf(charts).map(
    (row, index) => `${index + 1}. ${row.map((chart) => chart.name).join(' · ')}`,
  );
  return [
    '<!-- Written by `bun run dashboard` from infra/posthog/dashboard.yaml. Change that file instead. -->',
    '# The dashboard',
    `“${name}” is our dashboard in PostHog. ${purpose}`,
    `It covers the last ${days} days. [Statistics](Analytics.md) explains how the numbers are collected.`,
    '## Goals',
    goalList.join('\n'),
    '## On the screen',
    'The most important question comes first. From top to bottom, and left to right:',
    rows.join('\n'),
    ...chapters,
    '## Before you trust a number',
    [
      '- **Few visitors:** with fewer than about 100 visitors, one person can change a chart. Look for big differences.',
      '- **Missing visitors:** ad blockers, “Do Not Track” and the box on the privacy page stop the counting. So does leaving the game within about three seconds. Compare numbers with each other, not with reality.',
      '- **One person, many days:** without cookies, somebody who returns tomorrow is a new visitor. We can’t see how many come back, and we chose that.',
      '- **A delay:** events can take a few minutes to arrive.',
    ].join('\n'),
    '## What we leave out',
    'There are no recordings, no single players and no names on the dashboard, because the [privacy rules](Analytics.md#rules) don’t allow them. A new chart needs a goal, a question, and something we would do with the answer.',
    '## Change the dashboard',
    'Everything is in `infra/posthog/dashboard.yaml`. Changes made by hand in PostHog are overwritten.',
    [
      '1. Change the file, then run `bun run dashboard` to write this page again.',
      '2. Sign in once with `hog login`, using [PostHog’s command line tool](https://github.com/PostHog/hog).',
      '3. Run `bun run dashboard apply`. It adds and changes charts, and then checks the result.',
    ].join('\n'),
    '`bun run dashboard check` only compares, and changes nothing. A chart that isn’t in the file, or had another name before, is reported but never deleted: do that by hand. The project is the one in `posthog.json`.',
  ]
    .join('\n\n')
    .concat('\n');
}
