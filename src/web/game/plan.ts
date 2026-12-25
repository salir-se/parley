// The What if? tree: which options are open, and growing the tree without blocking the page.
import { planTree, visible } from '../../engine';
import type { MatchView, PlanNode, PricedMove, Side } from '../../engine';

export interface Plan {
  /** Changes with the turn, the reply and the offer. A new key needs a new tree. */
  key: string;
  /** The stack the player would play, by their own gut. Scores stay hidden until then. */
  guess: number | null;
  tree: PlanNode[] | null;
  /** The open option of each level. */
  path: number[];
  /** The level the words below the tree are about. */
  focus: number;
}

/** The tree shows five turns: the player's in even places, the other side's answers in odd ones. */
export const PLAN_TURNS = 5;
export const isAnswer = (level: number): boolean => level % 2 === 1;

export const bestOf = (options: readonly PlanNode[]): number =>
  options.reduce((best, option, k) => (option.v > (options[best]?.v ?? 0) ? k : best), 0);

/** Opens the best line below the options the player has picked. */
export function completePath(tree: readonly PlanNode[], picked: readonly number[]): number[] {
  const path: number[] = [];
  let options = tree;
  for (let level = 0; level < PLAN_TURNS && options.length > 0; level += 1) {
    const pick = picked[level];
    // Answers come with the most likely one first.
    const best = isAnswer(level) ? 0 : bestOf(options);
    const open: number = pick !== undefined && pick < options.length ? pick : best;
    path.push(open);
    options = options[open]?.kids ?? [];
  }
  return path;
}

/** The options of every level that is open. */
export function openLevels(tree: readonly PlanNode[], path: readonly number[]): PlanNode[][] {
  const levels: PlanNode[][] = [];
  let options = tree;
  for (const pick of path) {
    levels.push([...options]);
    options = options[pick]?.kids ?? [];
  }
  return levels;
}

/** Shows the finished tree, opened at the player's guess. */
export function withTree(plan: Plan, tree: PlanNode[]): Plan {
  if (plan.guess === null) {
    return { ...plan, tree, path: [], focus: 0 };
  }
  const guessedAt = tree.findIndex((option) => option.k === plan.guess);
  const path = completePath(tree, [guessedAt < 0 ? bestOf(tree) : guessedAt]);
  return { ...plan, tree, path, focus: 0 };
}

const SLICE_MS = 14;
const START_DELAY = 30;
/** Works in short slices, so taps and scrolling stay smooth. Returns a function that stops it. */
export function growTree(
  match: MatchView,
  side: Side,
  first: PricedMove,
  onDone: (tree: PlanNode[]) => void,
): () => void {
  const job = planTree(visible(match, side), side, first);
  let timer = setTimeout(work, START_DELAY);
  function work(): void {
    const until = Date.now() + SLICE_MS;
    while (Date.now() < until) {
      const step = job.next();
      if (step.done) {
        onDone(step.value);
        return;
      }
    }
    timer = setTimeout(work, 0);
  }
  return () => clearTimeout(timer);
}
