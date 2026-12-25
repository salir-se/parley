// Which stories this browser has closed. Play now starts easy and moves on through every situation.
import { goodWalk, randomCase, stories } from '../../engine';
import { levelOf, situationKind } from '../texts/situations';
import { hasOwnSeat } from './modes';
import { closedStories, saveClosedStories } from './storage';
import type { Game } from './types';

export const closed = (): number[] => closedStories().filter((story) => stories[story]);

export const storiesWhere = (test: (story: number) => boolean): number[] =>
  stories.map((_, story) => story).filter(test);

const pickOne = (options: readonly number[]): number =>
  options[Math.floor(Math.random() * options.length)] ?? randomCase();

const EASY_TO_CLOSE = 3;
const MEDIUM_TO_CLOSE = 4;
/** Three easy stories open the medium ones, and four medium stories the hard ones. */
function reachedLevel(done: readonly number[]): number {
  const closedAt = (level: number): number =>
    done.filter((story) => levelOf(story) === level).length;
  if (closedAt(0) < EASY_TO_CLOSE) {
    return 0;
  }
  return closedAt(1) < MEDIUM_TO_CLOSE ? 1 : 2;
}

export function nextStory(last: number): number {
  const done = closed();
  const level = reachedLevel(done);
  const open = storiesWhere((story) => story !== last && !done.includes(story));
  const atLevel = open.filter((story) => levelOf(story) === level);
  const pool = atLevel.length > 0 ? atLevel : open;
  if (pool.length === 0) {
    return randomCase(last);
  }
  // Prefer the situations closed least often, so nobody only practises the easy talks.
  const timesClosed = (story: number): number =>
    done.filter((other) => situationKind(other) === situationKind(story)).length;
  const least = Math.min(...pool.map(timesClosed));
  return pickOne(pool.filter((story) => timesClosed(story) === least));
}

export const surpriseStory = (level: number | null, last: number): number =>
  level === null
    ? randomCase(last)
    : pickOne(storiesWhere((story) => levelOf(story) === level && story !== last));

/** The easiest story about a situation that is still open. */
export function storyToPractise(kind: number): number | undefined {
  const pool = storiesWhere((story) => situationKind(story) === kind).sort(
    (a, b) => levelOf(a) - levelOf(b),
  );
  return pool.find((story) => !closed().includes(story)) ?? pool[0];
}

export function rememberClosedStory({ s: match, mode, practice }: Game): void {
  const isWin = match.signed || goodWalk(match);
  if (isWin && match.story && hasOwnSeat(mode) && !practice && !closed().includes(match.c)) {
    saveClosedStories([...closed(), match.c]);
  }
}
