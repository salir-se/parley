// What the server knows about the matches and moves that players send.
import { deals, moveDeal } from '../engine';
import type { MatchState, Move, Random, Side } from '../engine';
import type { Input } from './http';
import { isIntegerBetween, isOneOf } from './http';

/** Today's game. Recordings of the first version of Parley can't be played any more. */
export const EDITION = 3;

// Two of the ways to play, as the browser numbers them.
export const ONLINE = 1;
export const PUZZLE = 4;

/** Nobody can choose this length for a normal match. */
export const PUZZLE_ROUNDS = 4;

const SEATS: readonly Side[] = [0, 1];

export const isStory = (value: unknown): value is number =>
  isIntegerBetween(value, 0, deals.length - 1);

export const isSeat = (value: unknown): value is Side => isOneOf(value, SEATS);

/** Plays a move exactly as a player sent it. Throws when the rules don't allow it. */
export function playSentMove(match: MatchState, move: Input, random?: Random): MatchState {
  // The engine checks every field itself and throws, so an unchecked move is safe to hand over.
  return moveDeal(match, move as unknown as Move, random);
}
