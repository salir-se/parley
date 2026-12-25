import { at, otherSide, SIDES } from './at';
import { FIRST_LUCK_CARD, Kind } from './codes';
import { cardRules } from './card-table';
import type { CardEffect, CardRule, MatchView, Moment, Pair, Secret, Side } from './types';

export { cardRules };

export interface CardFx {
  trust: number;
  mine: number;
  other: number;
  /** Whether the card came at its best moment. Null when it has none. */
  hit: boolean | null;
}

/** Points a trick costs in a signed deal. */
export const TRICK_COST = 6;

/** From this risk on, somebody counts as worried. */
const HIGH_RISK = 45;
const HIGH_PRICE = 95;

/** Every clue makes a luck card this much more likely to turn out well, up to the maximum. */
const LUCK_PER_CLUE = 8;
const MAX_LUCK = 82;

/** The rule of a card, or null for the moves without a card. */
export const ruleOf = (side: Side, id: number): CardRule | null =>
  cardRules[side][Math.floor(id / 10)]?.[id % 10] ?? null;

export const isTrick = (side: Side, id: number): boolean => Boolean(ruleOf(side, id)?.trap);

const hasPlayed = (state: MatchView, side: Side, kind?: number): boolean =>
  state.log.some((entry) => entry.i === side && (kind === undefined || entry.kind === kind));

const lastKind = (state: MatchView): number | undefined => state.log.at(-1)?.kind;

// Everything here is public, so both players and a replay reach the same answer.
const moments: Record<Moment, (state: MatchView, side: Side, rate: number) => boolean> = {
  open: (state, side) => !hasPlayed(state, side),
  need: (state) => lastKind(state) === Kind.ask,
  value: (state) => lastKind(state) === Kind.benefit,
  test: (state) => lastKind(state) === Kind.proof,
  price: (state) => lastKind(state) === Kind.price,
  asked: (state, side) => hasPlayed(state, side, Kind.ask),
  valued: (state) => at(state.seen, Kind.benefit),
  proven: (state) => at(state.seen, Kind.proof),
  unproven: (state) => !at(state.seen, Kind.proof),
  noprice: (state) => !at(state.seen, Kind.price),
  firstprice: (state, side) => !hasPlayed(state, side, Kind.price),
  both: (state) => SIDES.every((side) => hasPlayed(state, side, Kind.price)),
  worried: (state, side) => state.risk[otherSide(side)] >= HIGH_RISK,
  nervous: (state, side) => state.risk[side] >= HIGH_RISK,
  calm: (state) => state.risk.every((risk) => risk < HIGH_RISK),
  early: (state) => state.log.length < 5,
  late: (state) => state.log.length >= 4,
  ready: (state) => at(state.seen, Kind.proof) && at(state.seen, Kind.price),
  high: (_state, _side, rate) => rate >= HIGH_PRICE,
};

/**
 * Preparation makes luck: every clue you hold helps your luck cards.
 *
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
  if (id < FIRST_LUCK_CARD) {
    return base;
  }
  return Math.min(MAX_LUCK, base + LUCK_PER_CLUE * (state.secret?.[side]?.intel.length ?? 0));
}

/** What a card adds to the base effect of its stack, apart from luck and late effects. */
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
  if (id < FIRST_LUCK_CARD) {
    effect.trust += 1;
  }
  if (rule.when) {
    effect.hit = moments[rule.when](state, side, rate);
    add(effect.hit ? rule.hit : rule.miss);
  }
  return effect;
}
