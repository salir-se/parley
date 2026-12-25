import { at } from './at';
import { cardFx, isTrick, ruleOf } from './card-rules';
import { which } from './match';
import * as situation from './scenarios';
import type { CardEffect, MatchView, Reaction, Side } from './types';

export interface IntentEffect {
  mine: number;
  other: number;
  trust: number;
  combo: boolean;
  pressure: boolean;
  /** The story's own rule changed the numbers. */
  twist: boolean;
  /** Whether the card came at its best moment. Null when it has none. */
  hit?: boolean | null;
}

/** Offering a discount (seller card 4) is not a real question. */
export const isQuestion = (side: Side, id: number): boolean =>
  id < 20 && !(side === 0 && (id === 4 || isTrick(side, id)));

/**
 * The one rule that makes each situation different. It is part of the numbers on the card,
 * so a player always sees it before playing.
 */
function storyTwist(
  state: MatchView,
  side: Side,
  id: number,
  reaction: Reaction,
  term: number,
  rate: number,
): CardEffect | null {
  if (!state.story) {
    return null;
  }

  const [kind] = at(situation.stories, state.c);
  if (kind === situation.STRETCHED) {
    return side === 0 && reaction === 0 ? { mine: 8 } : null;
  }
  // Every other rule is about how the seller handles Maya.
  if (side !== 0) {
    return null;
  }

  const suit = which(id);
  const asksForSomething = suit === 3 || suit === 4;
  const own = state.log.filter((entry) => entry.i === 0);
  const asked = own.some((entry) => isQuestion(0, entry.id));
  const showed = (wanted: number): boolean =>
    own.some((entry) => entry.kind === wanted && !(state.cards && ruleOf(0, entry.id)?.weak));

  switch (kind) {
    case situation.BURNED:
      return asksForSomething && !asked ? { trust: -12 } : null;
    case situation.BARGAIN:
      return suit === 3 && !asked ? { trust: -9, mine: 6 } : null;
    case situation.WORRIED:
      return asksForSomething && !showed(2) ? { other: 14 } : null;
    case situation.RIVAL:
      return asksForSomething && !showed(1) ? { trust: -11 } : null;
    case situation.PROMISE:
      // A promise is not money. A discount needs something real today: payment up front.
      return suit === 3 && rate < 100 && term === 1 ? { mine: 14 } : null;
    case situation.OVERCHARGED: {
      if (reaction === 0) {
        return { trust: -12 };
      }
      const listened = reaction === 1 || own.some((entry) => entry.rx === 1);
      return asksForSomething && !listened ? { trust: -10 } : null;
    }
    case situation.MIDDLEMAN:
      if (!asksForSomething || asked) {
        return null;
      }
      return suit === 3 ? { mine: 12 } : { trust: -14 };
    case situation.CASHBACK:
      return suit === 3 && !showed(2) ? { mine: 13 } : null;
    case situation.AGAIN:
      return suit === 3 && rate < 100 && !showed(1) ? { mine: 10, trust: -5 } : null;
    case situation.SILENT: {
      const heard = state.log.at(-1);
      const wentQuiet = heard?.i === 1 && heard.id === 60;
      return asksForSomething && wentQuiet ? { trust: -13 } : null;
    }
    case situation.RUSHED:
      return suit < 2 && state.log.length >= 4 ? { other: 12 } : null;
    default:
      return null;
  }
}

/** Matches recorded before every card was different had small bonuses for a few card numbers. */
function oldCardEffect(state: MatchView, id: number): Required<CardEffect> {
  const effect = { trust: 0, mine: 0, other: 0 };
  const variant = id % 10;

  if (id < 10 && variant === 2) {
    effect.trust += state.log.at(-1)?.kind === 3 ? 6 : -7;
  }
  if (id < 10 && variant === 4) {
    effect.trust += state.seen[1] ? 3 : -5;
  }
  if (id < 50 && variant === 5) {
    effect.mine += 3;
    effect.trust += 3;
  }
  if (id < 50 && variant === 3) {
    effect.mine -= 4;
    effect.trust -= 2;
  }
  if (id >= 50 && id < 60) {
    effect.mine -= 10;
    effect.other -= 8;
    effect.trust += 8;
  }

  return effect;
}

/** What a card and a reply would do now. `trust` is the other side's, `mine` is your own risk. */
export function intentEffect(
  state: MatchView,
  side: Side,
  id: number,
  reaction: Reaction,
  term = state.term,
  rate = state.rate,
): IntentEffect {
  const suit = which(id);
  const pushesBack = reaction === 0;
  const listens = reaction === 1;
  const playsSafe = reaction === 2;

  const hasProof = Boolean(state.seen[2]) || suit === 2;
  const repeats = state.log.at(-2)?.kind === suit;
  const combo = ((pushesBack || playsSafe) && suit === 2) || (listens && suit === 0);
  const pressure =
    (pushesBack && !hasProof) || (playsSafe && suit === 4) || (suit === 4 && !hasProof);

  let trust = [3, 3, 4, 1, 0, 0][suit] ?? Number.NaN;
  let mine = 0;
  let other = 0;

  if (pushesBack) {
    mine += 6;
    other -= hasProof ? 6 : 0;
  } else if (listens) {
    trust += 2;
  } else if (playsSafe) {
    trust += 1;
    mine -= 12;
    other += 3;
  }
  trust += (combo ? 4 : 0) - (pressure ? 12 : 0) - (repeats ? 6 : 0);

  const own = state.cards ? cardFx(state, side, id, rate) : null;
  const card = own ?? oldCardEffect(state, id);
  trust += card.trust;
  mine += card.mine;
  other += card.other;

  if (suit === 1) {
    other -= 4;
    trust += state.seen[0] ? 4 : -2;
  }
  if (suit === 2) {
    mine += side === 0 ? 3 : -8;
    other += side === 0 ? -12 : 2;
    mine -= playsSafe ? 6 : 0;
  }
  if (suit === 3) {
    // Paying now is safer for the seller. Starting small is safer for the buyer.
    const [myShare, theirShare] = paymentRisk(side, term);
    mine += 4 + myShare;
    other += -3 + theirShare;
  }
  if (suit === 4 && !state.seen[3]) {
    trust -= 6;
  }
  if (id === 60) {
    trust = listens ? 1 : -2;
  }

  const twist = storyTwist(state, side, id, reaction, term, rate);
  mine += twist?.mine ?? 0;
  other += twist?.other ?? 0;
  trust += twist?.trust ?? 0;

  return {
    mine,
    other,
    trust,
    combo,
    pressure,
    twist: twist !== null,
    ...(own ? { hit: own.hit } : {}),
  };
}

function paymentRisk(side: Side, term: number): [mine: number, theirs: number] {
  const startsSmall = term === 1;
  if (startsSmall) {
    return side === 0 ? [5, -6] : [-6, 5];
  }
  return side === 0 ? [-4, 3] : [3, -4];
}
