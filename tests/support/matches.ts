import { aiMove, moveDeal, rescueDeal } from '../../src/engine';
import type { MatchState, Random } from '../../src/engine';
import type { Input } from '../../src/server/http';

/** The luck card that saves the puzzle, when it comes with a careful reply. */
export const RESCUE_CARD = 50;

export function playToEnd(start: MatchState, random: Random = Math.random): MatchState {
  let match = start;
  while (!match.over) {
    match = moveDeal(match, aiMove(match, random), random);
  }
  return match;
}

/** The puzzle "Save the deal", solved. */
export const playRescue = (): MatchState =>
  playToEnd(moveDeal(rescueDeal(), { id: RESCUE_CARD, rx: 2 }));

/** What the browser sends to put a finished local match on the leaderboard. */
export const submissionOf = (match: MatchState): Input & { matchid: string; mode: number } => ({
  a: 'post',
  alias: 'Лиса 8',
  c: match.c,
  limit: match.limit,
  mode: match.challenge ? 4 : 2,
  seat: 0,
  matchid: crypto.randomUUID(),
  challenge: Boolean(match.challenge),
  cards: match.cards,
  opening: match.openingHands,
  event: match.surprise,
  moves: match.log.map((entry, turn) => ({
    id: entry.id,
    rx: entry.rx,
    rate: entry.after.rate,
    term: entry.after.term,
    rolls: match.rollTape?.[turn],
  })),
});
