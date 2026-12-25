import { Clue } from './codes';
import type { CardRule, Pair } from './types';

// What makes each card different. The numbers are added to the base effect of its stack.
// A card's place in its list is the last digit of its id, so the order never changes.
// CardRule in types.ts explains the fields.

const sellerAsks: CardRule[] = [
  { when: 'open', hit: { trust: 4 }, clue: Clue.wish },
  { always: { other: -5 }, peek: true, clue: Clue.risk },
  { when: 'price', hit: { trust: 6 }, miss: { trust: -7 }, clue: Clue.price },
  { always: { mine: -4, trust: -2 }, clue: Clue.risk },
  { when: 'valued', hit: { trust: 3 }, miss: { trust: -5 } },
  { always: { mine: 3, trust: 3 }, clue: Clue.bonusRound },
  { when: 'value', hit: { trust: 8, other: -6 }, miss: { other: 5 }, clue: Clue.wish },
  { luck: [60, { trust: 5, clues: 2 }, { trust: -9 }], clue: Clue.price },
  { always: { trust: 9 }, give: true, clue: Clue.price },
  { always: { mine: -7 }, later: { trust: -11 }, clue: Clue.bonusRound, trap: true },
];

const sellerBenefits: CardRule[] = [
  { when: 'asked', hit: { trust: 3 }, clue: Clue.wish },
  { when: 'late', hit: { other: -9 }, miss: { trust: -2 }, clue: Clue.bonusRound },
  { when: 'price', hit: { trust: 7 }, clue: Clue.price },
  { always: { mine: -6, trust: -1 }, clue: Clue.risk },
  { always: { trust: 5, other: 3 }, clue: Clue.risk },
  { always: { mine: 2, trust: 4 }, clue: Clue.wish, peek: true },
  { when: 'need', hit: { trust: 9 }, miss: { trust: -1 }, clue: Clue.risk },
  { luck: [55, { trust: 14 }, { mine: 13 }], clue: Clue.wish },
  { always: { other: -12, mine: 6 }, clue: Clue.bonusRound },
  { always: { trust: 7 }, later: { trust: -13 }, clue: Clue.wish, trap: true },
];

const sellerProof: CardRule[] = [
  { when: 'unproven', hit: { other: -5 } },
  { always: { trust: 6, mine: 5 } },
  { always: { trust: -1 }, clue: Clue.price },
  { always: { mine: -6, trust: -1 } },
  { when: 'test', hit: { trust: 8 }, miss: { trust: 1 } },
  { always: { other: -8, mine: 4 } },
  { when: 'worried', hit: { other: -13 }, miss: { trust: -3 } },
  { luck: [65, { trust: 10, other: -9 }, { trust: -8, other: 10 }] },
  { always: { trust: 11, other: 7 } },
  { always: { mine: -9 }, later: { trust: -8 }, weak: true, trap: true },
];

const sellerPrices: CardRule[] = [
  { when: 'asked', hit: { trust: 4 }, miss: { trust: -3 } },
  { when: 'price', hit: { other: -7 } },
  { when: 'firstprice', hit: { trust: 6 }, miss: { trust: -6 } },
  { when: 'proven', hit: { other: -8 }, miss: { mine: 4 } },
  { when: 'high', hit: { trust: 5 }, miss: { mine: -3 } },
  { always: { mine: -8, other: 4 } },
  { when: 'noprice', hit: { trust: 9 }, miss: { trust: -3 } },
  { luck: [50, { other: -12, trust: 6 }, { trust: -14 }] },
  { always: { trust: 7, mine: -4, other: 5 }, clue: Clue.wish },
  { always: { other: -10 }, later: { trust: -14 }, trap: true },
];

const sellerSigning: CardRule[] = [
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
];

const sellerLuck: CardRule[] = [
  { luck: [50, { trust: 16 }, { other: 14 }] },
  { luck: [50, { other: -18 }, { mine: 14 }] },
  { luck: [50, { mine: -14, other: -14 }, { mine: 12, other: 12 }] },
  { luck: [50, { trust: 6, clues: 2 }, { trust: -10, give: true }] },
  { luck: [50, { other: -10, proof: true }, { trust: -12 }] },
  { luck: [50, { trust: 22 }, { trust: -15 }] },
];

const buyerAsks: CardRule[] = [
  { when: 'open', hit: { trust: 5 }, clue: Clue.bonusRound },
  { always: { mine: -6 }, clue: Clue.risk },
  { when: 'price', hit: { trust: 6 }, miss: { trust: -7 }, clue: Clue.bonusRound },
  { always: { mine: -4, trust: -2 }, clue: Clue.price },
  { when: 'valued', hit: { trust: 3 }, miss: { trust: -5 }, clue: Clue.wish },
  { always: { other: -6, trust: 1 }, clue: Clue.risk, peek: true },
  { when: 'need', hit: { trust: 9 }, miss: { trust: 1 }, clue: Clue.wish },
  { luck: [60, { trust: 10, clues: 2 }, { mine: 10 }], clue: Clue.price },
  { always: { trust: 10 }, give: true, clue: Clue.price },
  { always: { mine: -8 }, later: { trust: -10 }, clue: Clue.bonusRound, trap: true },
];

const buyerCosts: CardRule[] = [
  { when: 'value', hit: { trust: 6 }, clue: Clue.wish },
  { always: { mine: -7, other: 4 }, clue: Clue.risk },
  { always: { mine: -5, trust: -1 }, clue: Clue.bonusRound },
  { always: { mine: -3, trust: -2 }, clue: Clue.price },
  { always: { mine: -6, other: 8 }, peek: true, clue: Clue.price },
  { when: 'proven', hit: { trust: 7 }, miss: { mine: 3 }, clue: Clue.wish },
  { when: 'price', hit: { trust: 6, mine: -8 }, miss: { trust: -2 }, clue: Clue.risk },
  { luck: [55, { mine: -14 }, { trust: -10 }], clue: Clue.wish },
  { always: { trust: 8, mine: 5 }, clue: Clue.wish },
  { always: { mine: -9 }, later: { trust: -12 }, clue: Clue.price, trap: true },
];

const buyerChecks: CardRule[] = [
  { when: 'unproven', hit: { mine: -5 } },
  { always: { trust: 5 } },
  { always: { mine: -9, other: 6 } },
  { always: { mine: -4, trust: -2 }, clue: Clue.risk },
  { always: { mine: -6, other: 3 } },
  { when: 'nervous', hit: { mine: -10 }, miss: { trust: 1 } },
  { when: 'price', hit: { mine: -11 }, miss: { other: 4 } },
  { luck: [60, { mine: -14, trust: 6 }, { other: 13 }] },
  { always: { trust: 9, mine: 4 } },
  { always: { mine: -11 }, later: { trust: -9 }, trap: true },
];

const buyerPrices: CardRule[] = [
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
];

const buyerSigning: CardRule[] = [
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
];

const buyerLuck: CardRule[] = [
  { luck: [50, { mine: -18 }, { other: 14 }] },
  { luck: [50, { mine: -12, other: -12 }, { trust: -10 }] },
  { luck: [50, { trust: 16 }, { mine: 14 }] },
  { luck: [50, { other: -18 }, { trust: -14 }] },
  { luck: [50, { trust: 6, clues: 2 }, { mine: 10, give: true }] },
  { luck: [50, { trust: 22 }, { mine: 17 }] },
];

/** By side, then by kind of card. */
export const cardRules: Pair<CardRule[][]> = [
  [sellerAsks, sellerBenefits, sellerProof, sellerPrices, sellerSigning, sellerLuck],
  [buyerAsks, buyerCosts, buyerChecks, buyerPrices, buyerSigning, buyerLuck],
];
