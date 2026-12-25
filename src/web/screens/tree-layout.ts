// Where the cards of the planning tree go. Phones read top to bottom, wide screens left to right.
import { at } from '../../engine';
import type { PlanNode } from '../../engine';
import { PLAN_TURNS } from '../game/plan';

export interface Place {
  x: number;
  y: number;
  width: number;
}
export interface TreeLayout {
  height: number;
  title: (level: number) => { left: number; top: number };
  card: (level: number, option: number) => Place;
  /** The path of the line from an option to one in the next level. */
  line: (level: number, from: number, to: number) => string;
}
type Levels = readonly { length: number }[];

const PHONE_TREE = 700;
export const isTall = (width: number): boolean => width < PHONE_TREE;

/** A wide choice is spread over even rows, so every name stays readable. */
function tallTree(levels: Levels, width: number): TreeLayout {
  const GAP = 5;
  const CARD_HEIGHT = 98;
  const ROW_HEIGHT = 104;
  const TITLE_HEIGHT = 23;
  const LEVEL_HEIGHT = 142;
  const most = Math.max(3, Math.floor((width + GAP) / 75));
  const grids = levels.map(({ length: count }) => {
    const rows = Math.ceil(count / most);
    const columns = Math.ceil(count / rows);
    const size = Math.min(104, (width - GAP * (columns - 1)) / columns);
    return { count, columns, size };
  });
  const rowOf = (level: number, option: number): number =>
    Math.floor(option / at(grids, level).columns);
  const tops = [0];
  for (const [level, { count }] of grids.entries()) {
    tops.push(at(tops, level) + LEVEL_HEIGHT + rowOf(level, count - 1) * ROW_HEIGHT);
  }
  const card = (level: number, option: number): Place => {
    const { count, columns, size } = at(grids, level);
    const row = rowOf(level, option);
    const inRow = Math.min(columns, count - row * columns);
    const margin = (width - inRow * size - GAP * (inRow - 1)) / 2;
    return {
      x: margin + (option % columns) * (size + GAP),
      y: at(tops, level) + TITLE_HEIGHT + row * ROW_HEIGHT,
      width: size,
    };
  };
  return {
    height: at(tops, levels.length),
    title: (level) => ({ left: 0, top: at(tops, level) }),
    card,
    line(level, from, to) {
      const start = card(level - 1, from);
      const end = card(level, to);
      const x0 = start.x + start.width / 2;
      const y0 = start.y + CARD_HEIGHT;
      const x1 = end.x + end.width / 2;
      const y1 = end.y;
      const middle = (y0 + y1) / 2;
      return `M${x0} ${y0}C${x0} ${middle} ${x1} ${middle} ${x1} ${y1}`;
    },
  };
}

/** One column for each turn. */
function wideTree(levels: Levels, width: number): TreeLayout {
  const ROW_HEIGHT = 62;
  const HALF_CARD = 26;
  const TITLE_HEIGHT = 30;
  const cardWidth = Math.min(172, (width - (PLAN_TURNS - 1) * 30) / PLAN_TURNS);
  const gap = (width - PLAN_TURNS * cardWidth) / (PLAN_TURNS - 1);
  const rows = Math.max(...levels.map(({ length }) => length));
  const height = rows * ROW_HEIGHT + 34;
  const middle = (height + TITLE_HEIGHT) / 2;
  const left = (level: number): number => level * (cardWidth + gap);
  const card = (level: number, option: number): Place => ({
    x: left(level),
    y: middle + (option - (at(levels, level).length - 1) / 2) * ROW_HEIGHT - HALF_CARD,
    width: cardWidth,
  });
  return {
    height,
    title: (level) => ({ left: left(level), top: 0 }),
    card,
    line(level, from, to) {
      const x0 = left(level - 1) + cardWidth;
      const y0 = card(level - 1, from).y + HALF_CARD;
      const x1 = left(level);
      const y1 = card(level, to).y + HALF_CARD;
      const halfway = (x0 + x1) / 2;
      return `M${x0} ${y0}C${halfway} ${y0} ${halfway} ${y1} ${x1} ${y1}`;
    },
  };
}
export const layOut = (levels: Levels, width: number): TreeLayout =>
  (isTall(width) ? tallTree : wideTree)(levels, width);

export type Grade = 'good' | 'fair' | 'poor';
export function gradeOf({ v: points }: Pick<PlanNode, 'v'>): Grade {
  if (points >= 78) {
    return 'good';
  }
  return points >= 60 ? 'fair' : 'poor';
}
