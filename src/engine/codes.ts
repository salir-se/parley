// What the numbers in a saved match mean. The numbers themselves are stored, so they never change.
// Not part of index.ts: everything there becomes a global name for the plain scripts in src/web.

export const SELLER = 0;
export const BUYER = 1;

/** The kind of a card is its id divided by ten. The first five kinds are the stacks. */
export const Kind = {
  ask: 0,
  benefit: 1,
  proof: 2,
  price: 3,
  sign: 4,
  luck: 5,
} as const;

export const FIRST_LUCK_CARD = 10 * Kind.luck;

/** How a player answers the other side's last card. */
export const Reply = { none: -1, pushBack: 0, listen: 1, playSafe: 2 } as const;

/** The secrets a clue can uncover, in the order of `Secret.intel` and `Secret.facts`. */
export const Clue = { price: 0, wish: 1, risk: 2, bonusRound: 3 } as const;

export const Payment = { yearNow: 0, startSmall: 1 } as const;

export const Surprises = {
  safetyQuestions: 1,
  busyCrew: 2,
  happyBoss: 3,
  closerDeadline: 4,
  rivalCalls: 5,
} as const;

/** The colour of one light above the table. */
export const Light = { missing: 0, fine: 1, trouble: 2, close: 3 } as const;

export const EASY = 0;
export const MEDIUM = 1;
export const HARD = 2;

/** Cards in a stack in matches recorded before there were ten. */
export const OLD_DECK = 6;

/** This seller card offers a discount, although it sits in the stack of questions. */
export const DISCOUNT_CARD = 4;
