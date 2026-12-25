import { at } from './at';
import { mission, which } from './match';
import { moveDeal } from './move';
import { deals } from './scenarios';
import type { MatchState, Random } from './types';

/** Rebuilds a finished match as it stood before move `k`, from its hands and random draws. */
export function practiceAt(state: MatchState, k: number): MatchState {
  const { openingHands, rollTape } = state;
  if (!state.over || !openingHands || !rollTape || k < 0 || k >= state.log.length) {
    throw new Error('replay');
  }

  let match: MatchState = {
    ...mission(state.c, state.limit, Math.random, !state.story),
    cards: state.cards,
    challenge: state.challenge,
    openingHands,
    secret: openingHands,
    surprise: state.surprise,
  };
  for (const [n, entry] of state.log.slice(0, k).entries()) {
    const tape = at(rollTape, n);
    let next = 0;
    const recorded: Random = () => {
      next += 1;
      return at(tape, next - 1);
    };
    const { term, rate } = entry.after;
    match = moveDeal(match, { id: entry.id, rx: entry.rx, term, rate }, recorded);
  }

  return match;
}

/** The puzzle "Save the deal": always the same difficult position. */
export function rescueDeal(): MatchState {
  let seed = 147;
  const random: Random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const luma = deals.findIndex((deal) => deal[3] === 'Luma');
  let match = mission(luma, 4, random, true);
  Object.assign(match.secret[0], { money: 83, risk: 62, priority: 1, by: 4 });
  Object.assign(match.secret[1], { money: 90, risk: 55, priority: 1, by: 4 });
  match.challenge = true;
  match.surprise = { when: 3, type: 2 };

  // The opening moves must be in the hands they are played from.
  const sequence = [0, 22, 31, 25];
  for (const [k, id] of sequence.entries()) {
    const secret = at(match.secret, k % 2);
    const pile = at(secret.draw, which(id));
    const hand = at(secret.hand, which(id));
    if (!hand.includes(id)) {
      pile.splice(pile.indexOf(id), 1);
      pile.push(at(hand, k % hand.length));
      hand[k % hand.length] = id;
    }
  }
  match.openingHands = structuredClone(match.secret);

  for (const id of sequence) {
    const rx = match.log.length > 0 ? 1 : -1;
    match = moveDeal(match, { id, rx, term: 1, rate: 95 }, random);
  }
  return match;
}
