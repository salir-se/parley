import { at } from './at';
import type { CardEffect, CardRule, MatchView, Moment, Pair, Secret, Side } from './types';
export interface CardFx {
  trust: number;
  mine: number;
  other: number;
  /** Whether the card came at its best moment. Null when it has none. */
  hit: boolean | null;
}

// What makes each card different. Numbers are added to the base effect of its group.
//   always  every time            when/hit/miss  depends on the moment
//   luck    [chance, good, bad]   later          comes back at the start of your next turn
//   clue    which secret it finds clues          how many it finds
//   peek    always shows a card   give           the other side learns something about you
//   weak    does not count as proof              trap  a trick that costs points in a signed deal
// Fields: trust = the other side's trust, mine = your risk, other = their risk.
export const TRICK_COST = 6;
export const cardRules: Pair<CardRule[][]> = [
  [
    // Seller
    [
      // Ask
      { when: 'open', hit: { trust: 4 }, clue: 1 },
      { always: { other: -5 }, peek: true, clue: 2 },
      { when: 'price', hit: { trust: 6 }, miss: { trust: -7 }, clue: 0 },
      { always: { mine: -4, trust: -2 }, clue: 2 },
      { when: 'valued', hit: { trust: 3 }, miss: { trust: -5 } },
      { always: { mine: 3, trust: 3 }, clue: 3 },
      { when: 'value', hit: { trust: 8, other: -6 }, miss: { other: 5 }, clue: 1 },
      { luck: [60, { trust: 5, clues: 2 }, { trust: -9 }], clue: 0 },
      { always: { trust: 9 }, give: true, clue: 0 },
      { always: { mine: -7 }, later: { trust: -11 }, clue: 3, trap: true },
    ],
    [
      // Benefit
      { when: 'asked', hit: { trust: 3 }, clue: 1 },
      { when: 'late', hit: { other: -9 }, miss: { trust: -2 }, clue: 3 },
      { when: 'price', hit: { trust: 7 }, clue: 0 },
      { always: { mine: -6, trust: -1 }, clue: 2 },
      { always: { trust: 5, other: 3 }, clue: 2 },
      { always: { mine: 2, trust: 4 }, clue: 1, peek: true },
      { when: 'need', hit: { trust: 9 }, miss: { trust: -1 }, clue: 2 },
      { luck: [55, { trust: 14 }, { mine: 13 }], clue: 1 },
      { always: { other: -12, mine: 6 }, clue: 3 },
      { always: { trust: 7 }, later: { trust: -13 }, clue: 1, trap: true },
    ],
    [
      // Proof
      { when: 'unproven', hit: { other: -5 } },
      { always: { trust: 6, mine: 5 } },
      { always: { trust: -1 }, clue: 0 },
      { always: { mine: -6, trust: -1 } },
      { when: 'test', hit: { trust: 8 }, miss: { trust: 1 } },
      { always: { other: -8, mine: 4 } },
      { when: 'worried', hit: { other: -13 }, miss: { trust: -3 } },
      { luck: [65, { trust: 10, other: -9 }, { trust: -8, other: 10 }] },
      { always: { trust: 11, other: 7 } },
      { always: { mine: -9 }, later: { trust: -8 }, weak: true, trap: true },
    ],
    [
      // Price
      { when: 'asked', hit: { trust: 4 }, miss: { trust: -3 } },
      { when: 'price', hit: { other: -7 } },
      { when: 'firstprice', hit: { trust: 6 }, miss: { trust: -6 } },
      { when: 'proven', hit: { other: -8 }, miss: { mine: 4 } },
      { when: 'high', hit: { trust: 5 }, miss: { mine: -3 } },
      { always: { mine: -8, other: 4 } },
      { when: 'noprice', hit: { trust: 9 }, miss: { trust: -3 } },
      { luck: [50, { other: -12, trust: 6 }, { trust: -14 }] },
      { always: { trust: 7, mine: -4, other: 5 }, clue: 1 },
      { always: { other: -10 }, later: { trust: -14 }, trap: true },
    ],
    [
      // Sign
      { when: 'price', hit: { trust: 6 } },
      { always: { trust: 4 } },
      { when: 'early', hit: { trust: 5 }, miss: { trust: -3 } },
      { when: 'calm', hit: { other: -8 }, miss: { other: 3 } },
      { always: { mine: -6, other: -3 } },
      { always: { other: -9, mine: 3 } },
      { when: 'ready', hit: { trust: 10 }, miss: { trust: -4 } },
      { luck: [60, { trust: 12 }, { other: 11 }] },
      { always: { other: -14, mine: 8 } },
      { always: { mine: -10 }, later: { trust: -15 }, trap: true },
    ],
    [
      // Luck cards
      { luck: [50, { trust: 16 }, { other: 14 }] },
      { luck: [50, { other: -18 }, { mine: 14 }] },
      { luck: [50, { mine: -14, other: -14 }, { mine: 12, other: 12 }] },
      { luck: [50, { trust: 6, clues: 2 }, { trust: -10, give: true }] },
      { luck: [50, { other: -10, proof: true }, { trust: -12 }] },
      { luck: [50, { trust: 22 }, { trust: -15 }] },
    ],
  ],
  [
    // Buyer
    [
      // Needs
      { when: 'open', hit: { trust: 5 }, clue: 3 },
      { always: { mine: -6 }, clue: 2 },
      { when: 'price', hit: { trust: 6 }, miss: { trust: -7 }, clue: 3 },
      { always: { mine: -4, trust: -2 }, clue: 0 },
      { when: 'valued', hit: { trust: 3 }, miss: { trust: -5 }, clue: 1 },
      { always: { other: -6, trust: 1 }, clue: 2, peek: true },
      { when: 'need', hit: { trust: 9 }, miss: { trust: 1 }, clue: 1 },
      { luck: [60, { trust: 10, clues: 2 }, { mine: 10 }], clue: 0 },
      { always: { trust: 10 }, give: true, clue: 0 },
      { always: { mine: -8 }, later: { trust: -10 }, clue: 3, trap: true },
    ],
    [
      // Costs
      { when: 'value', hit: { trust: 6 }, clue: 1 },
      { always: { mine: -7, other: 4 }, clue: 2 },
      { always: { mine: -5, trust: -1 }, clue: 3 },
      { always: { mine: -3, trust: -2 }, clue: 0 },
      { always: { mine: -6, other: 8 }, peek: true, clue: 0 },
      { when: 'proven', hit: { trust: 7 }, miss: { mine: 3 }, clue: 1 },
      { when: 'price', hit: { trust: 6, mine: -8 }, miss: { trust: -2 }, clue: 2 },
      { luck: [55, { mine: -14 }, { trust: -10 }], clue: 1 },
      { always: { trust: 8, mine: 5 }, clue: 1 },
      { always: { mine: -9 }, later: { trust: -12 }, clue: 0, trap: true },
    ],
    [
      // Check
      { when: 'unproven', hit: { mine: -5 } },
      { always: { trust: 5 } },
      { always: { mine: -9, other: 6 } },
      { always: { mine: -4, trust: -2 }, clue: 2 },
      { always: { mine: -6, other: 3 } },
      { when: 'nervous', hit: { mine: -10 }, miss: { trust: 1 } },
      { when: 'price', hit: { mine: -11 }, miss: { other: 4 } },
      { luck: [60, { mine: -14, trust: 6 }, { other: 13 }] },
      { always: { trust: 9, mine: 4 } },
      { always: { mine: -11 }, later: { trust: -9 }, trap: true },
    ],
    [
      // Price
      { when: 'price', hit: { trust: 5 } },
      { always: { other: -8, mine: 3 } },
      { when: 'firstprice', hit: { trust: 6 }, miss: { trust: -6 } },
      { always: { mine: -6, other: 5 } },
      { when: 'high', hit: { trust: 6 }, miss: { mine: -3 } },
      { always: { mine: -9, other: 7 } },
      { when: 'both', hit: { trust: 9 }, miss: { trust: -3 } },
      { luck: [50, { other: -10, trust: 7 }, { trust: -14 }] },
      { always: { other: -12, mine: 7 } },
      { always: { mine: -9 }, later: { trust: -13 }, trap: true },
    ],
    [
      // Sign
      { when: 'price', hit: { trust: 6 } },
      { always: { trust: 4, other: -2 } },
      { when: 'early', hit: { trust: 5 }, miss: { trust: -3 } },
      { when: 'calm', hit: { other: -8 }, miss: { mine: 3 } },
      { always: { mine: -4, other: -5 } },
      { always: { mine: -9, other: 3 } },
      { when: 'ready', hit: { trust: 10 }, miss: { trust: -4 } },
      { luck: [60, { trust: 12 }, { mine: 11 }] },
      { always: { mine: -14, other: 8 } },
      { always: { mine: -10 }, later: { trust: -15 }, trap: true },
    ],
    [
      // Luck cards
      { luck: [50, { mine: -18 }, { other: 14 }] },
      { luck: [50, { mine: -12, other: -12 }, { trust: -10 }] },
      { luck: [50, { trust: 16 }, { mine: 14 }] },
      { luck: [50, { other: -18 }, { trust: -14 }] },
      { luck: [50, { trust: 6, clues: 2 }, { mine: 10, give: true }] },
      { luck: [50, { trust: 22 }, { mine: 17 }] },
    ],
  ],
];
export const ruleOf = (side: Side, id: number): CardRule | null =>
  id < 56 ? at(at(cardRules[side], Math.floor(id / 10)), id % 10) : null;
export const isTrick = (side: Side, id: number): boolean => !!ruleOf(side, id)?.trap;
// Everything here is public, so both players and a replay reach the same answer.
const moments: Record<Moment, (state: MatchView, side: Side, rate: number) => boolean> = {
  open: (state, side) => !state.log.some((e) => e.i === side),
  need: (state) => state.log.at(-1)?.kind === 0,
  value: (state) => state.log.at(-1)?.kind === 1,
  test: (state) => state.log.at(-1)?.kind === 2,
  price: (state) => state.log.at(-1)?.kind === 3,
  asked: (state, side) => state.log.some((e) => e.i === side && e.kind === 0),
  valued: (state) => at(state.seen, 1),
  proven: (state) => at(state.seen, 2),
  unproven: (state) => !at(state.seen, 2),
  noprice: (state) => !at(state.seen, 3),
  firstprice: (state, side) => !state.log.some((e) => e.i === side && e.kind === 3),
  both: (state) => [0, 1].every((i) => state.log.some((e) => e.i === i && e.kind === 3)),
  worried: (state, side) => at(state.risk, 1 - side) >= 45,
  nervous: (state, side) => state.risk[side] >= 45,
  calm: (state) => state.risk.every((x) => x < 45),
  early: (state) => state.log.length < 5,
  late: (state) => state.log.length >= 4,
  ready: (state) => at(state.seen, 2) && at(state.seen, 3),
  high: (state, side, rate) => rate >= 95,
};
// Preparation makes luck: every clue you hold makes a luck card more likely to turn out well.
/**
 * The chance in percent that a luck card turns out well, or null for other cards.
 * A publicly shared replay has no secrets at all, so nobody's clues count there.
 */
export function luckChance(
  state: { secret?: Pair<Secret | null> },
  side: Side,
  id: number,
): number | null {
  const base = ruleOf(side, id)?.luck?.[0];
  if (base === undefined) {
    return null;
  }
  if (id < 50) {
    return base;
  }
  return Math.min(82, base + 8 * (state.secret?.[side]?.intel.length ?? 0));
}
export function cardFx(state: MatchView, side: Side, id: number, rate: number): CardFx {
  const effect: CardFx = { trust: 0, mine: 0, other: 0, hit: null };
  const add = (part: CardEffect | undefined): void => {
    effect.trust += part?.trust ?? 0;
    effect.mine += part?.mine ?? 0;
    effect.other += part?.other ?? 0;
  };

  const rule = ruleOf(side, id);
  if (!rule) {
    return effect;
  }

  add(rule.always);
  // Talking at all builds a little trust. It balances the harder cards.
  if (id < 50) {
    effect.trust += 1;
  }
  if (rule.when) {
    effect.hit = moments[rule.when](state, side, rate);
    add(effect.hit ? rule.hit : rule.miss);
  }
  return effect;
}
