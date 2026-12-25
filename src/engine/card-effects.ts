import { at } from './at';
import { cardFx, isTrick, ruleOf } from './card-rules';
import { BUYER, DISCOUNT_CARD, Kind, Payment, Reply, SELLER } from './codes';
import { LISTEN, which } from './match';
import { stories } from './scenarios';
import * as situation from './situations';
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

/** Asks and benefits count as questions, but a seller's discount or trick does not. */
export function isQuestion(side: Side, id: number): boolean {
  if (which(id) > Kind.benefit) {
    return false;
  }
  return side === BUYER || (id !== DISCOUNT_CARD && !isTrick(side, id));
}

/** What each kind of card adds to the other side's trust. */
const BASE_TRUST = [3, 3, 4, 1, 0, 0];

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

  const [story] = at(stories, state.c);
  if (story === situation.STRETCHED) {
    return side === SELLER && reaction === Reply.pushBack ? { mine: 8 } : null;
  }
  // Every other rule is about how the seller handles Maya.
  if (side !== SELLER) {
    return null;
  }

  const kind = which(id);
  const offersPrice = kind === Kind.price;
  const wantsSomething = offersPrice || kind === Kind.sign;
  const givesDiscount = offersPrice && rate < 100;
  // Only a price card brings new terms. Anything else is about the ones on the table.
  const agreed = offersPrice ? term : state.term;
  const own = state.log.filter((entry) => entry.i === SELLER);
  const questions = own.filter((entry) => isQuestion(SELLER, entry.id)).length;
  const hasAsked = questions > 0;
  const hasShown = (wanted: number): boolean =>
    own.some((entry) => entry.kind === wanted && !(state.cards && ruleOf(SELLER, entry.id)?.weak));

  switch (story) {
    case situation.BURNED:
      return wantsSomething && !hasAsked ? { trust: -12 } : null;
    case situation.BARGAIN:
      return offersPrice && !hasAsked ? { trust: -9, mine: 6 } : null;
    case situation.WORRIED:
      return wantsSomething && !hasShown(Kind.proof) ? { other: 14 } : null;
    case situation.RIVAL:
      return wantsSomething && !hasShown(Kind.benefit) ? { trust: -11 } : null;
    case situation.PROMISE:
      // A promise is not money. A discount needs something real today: payment up front.
      return givesDiscount && term === Payment.startSmall ? { mine: 14 } : null;
    case situation.OVERCHARGED: {
      if (reaction === Reply.pushBack) {
        return { trust: -12 };
      }
      const hasListened =
        reaction === Reply.listen || own.some((entry) => entry.rx === Reply.listen);
      return wantsSomething && !hasListened ? { trust: -10 } : null;
    }
    case situation.MIDDLEMAN:
      if (!wantsSomething || hasAsked) {
        return null;
      }
      return offersPrice ? { mine: 12 } : { trust: -14 };
    case situation.CASHBACK:
      return offersPrice && !hasShown(Kind.proof) ? { mine: 13 } : null;
    case situation.AGAIN:
      return givesDiscount && !hasShown(Kind.benefit) ? { mine: 10, trust: -5 } : null;
    case situation.SILENT: {
      const previous = state.log.at(-1);
      const buyerWentQuiet = previous?.i === BUYER && previous.id === LISTEN;
      return wantsSomething && buyerWentQuiet ? { trust: -13 } : null;
    }
    case situation.RUSHED: {
      const isStillAsking = kind === Kind.ask || kind === Kind.benefit;
      return isStillAsking && state.log.length >= 4 ? { other: 12 } : null;
    }
    case situation.DIG_DEEPER:
      return wantsSomething && questions < 2 ? { trust: -18 } : null;
    case situation.PROVE_HERE:
      return kind === Kind.proof && !hasAsked ? { trust: -16, other: 12 } : null;
    case situation.BIG_BITE:
      return wantsSomething && agreed === Payment.yearNow ? { trust: -10, other: 18 } : null;
    case situation.PAID_FIRST:
      return wantsSomething && agreed === Payment.startSmall ? { mine: 10 } : null;
    case situation.NOD_ALONG: {
      const heard = state.log.at(-1);
      const sheAskedForMore = heard?.kind === Kind.price || heard?.kind === Kind.sign;
      return sheAskedForMore && reaction === Reply.listen ? { mine: 8 } : null;
    }
    case situation.BAD_NEWS: {
      if (hasShown(Kind.proof)) {
        return null;
      }
      const isLateProof = kind === Kind.proof && own.length >= 2;
      return wantsSomething || isLateProof ? { trust: -20 } : null;
    }
    default:
      return null;
  }
}

/** Matches recorded before every card was different had small bonuses for a few card numbers. */
function oldCardEffect(state: MatchView, id: number): Required<CardEffect> {
  const kind = which(id);
  if (kind === Kind.luck) {
    return { trust: 8, mine: -10, other: -8 };
  }
  if (kind > Kind.luck) {
    return { trust: 0, mine: 0, other: 0 };
  }

  const variant = id % 10;
  if (variant === 3) {
    return { trust: -2, mine: -4, other: 0 };
  }
  if (variant === 5) {
    return { trust: 3, mine: 3, other: 0 };
  }

  let trust = 0;
  if (kind === Kind.ask && variant === 2) {
    trust = state.log.at(-1)?.kind === Kind.price ? 6 : -7;
  }
  if (kind === Kind.ask && variant === 4) {
    trust = state.seen[Kind.benefit] ? 3 : -5;
  }
  return { trust, mine: 0, other: 0 };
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
  const kind = which(id);
  const pushesBack = reaction === Reply.pushBack;
  const listens = reaction === Reply.listen;
  const playsSafe = reaction === Reply.playSafe;

  const hasProof = Boolean(state.seen[Kind.proof]) || kind === Kind.proof;
  const repeats = state.log.at(-2)?.kind === kind;
  const combo =
    ((pushesBack || playsSafe) && kind === Kind.proof) || (listens && kind === Kind.ask);
  const pressure =
    (pushesBack && !hasProof) ||
    (playsSafe && kind === Kind.sign) ||
    (kind === Kind.sign && !hasProof);

  let trust = BASE_TRUST[kind] ?? 0;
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

  if (kind === Kind.benefit) {
    other -= 4;
    trust += state.seen[Kind.ask] ? 4 : -2;
  }
  if (kind === Kind.proof) {
    mine += side === SELLER ? 3 : -8;
    other += side === SELLER ? -12 : 2;
    mine -= playsSafe ? 6 : 0;
  }
  if (kind === Kind.price) {
    // Paying now is safer for the seller. Starting small is safer for the buyer.
    const [myShare, theirShare] = paymentRisk(side, term);
    mine += 4 + myShare;
    other += -3 + theirShare;
  }
  if (kind === Kind.sign && !state.seen[Kind.price]) {
    trust -= 6;
  }
  if (id === LISTEN) {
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

/** How the payment plan moves the risk of both sides. */
function paymentRisk(side: Side, term: number): [mine: number, theirs: number] {
  const startsSmall = term === Payment.startSmall;
  if (startsSmall) {
    return side === SELLER ? [5, -6] : [-6, 5];
  }
  return side === SELLER ? [-4, 3] : [3, -4];
}
