import { at, clamp, otherSide } from './at';
import { BUYER, Clue, Kind, Reply, SELLER } from './codes';
import { intentEffect } from './card-effects';
import { isTrick, luckChance, ruleOf } from './card-rules';
import { ACCEPT, canSignNow, gates, LISTEN, ownSecret, shuffle, visible, WALK_AWAY } from './match';
import { canAgree, stories } from './scenarios';
import { LEAVE, SILENT } from './situations';
import type { LuckEnd, MatchView, Move, Random, Reaction, Secret, Side } from './types';

export interface Offer {
  reaction: Reaction;
  term: number;
  rate: number;
}

/** How good a card looks right now, from what this player can see. */
export function cardValue(state: MatchView, side: Side, id: number, offer: Offer): number {
  const secret = ownSecret(state, side);
  const card = ruleOf(side, id);
  const myRiskWeight = state.risk[side] > secret.risk - 12 ? 1.1 : 0.6;
  const theirRiskWeight = state.crisis[otherSide(side)] ? 0.9 : 0.45;
  const worth = (effect: LuckEnd): number =>
    (effect.trust ?? 0) -
    myRiskWeight * (effect.mine ?? 0) -
    theirRiskWeight * (effect.other ?? 0) +
    3 * (effect.clues ?? 0) -
    (effect.give ? 2 : 0);

  let value = worth(intentEffect(state, side, id, offer.reaction, offer.term, offer.rate));
  if (card?.luck) {
    const chance = (luckChance(state, side, id) ?? 0) / 100;
    value += chance * worth(card.luck[1]) + (1 - chance) * worth(card.luck[2]);
  }
  if (card?.later) {
    value += 0.8 * worth(card.later);
  }

  const trickPenalty = isTrick(side, id) ? 5 : 0;
  const weakPenalty = card?.weak && !state.seen[Kind.proof] ? 25 : 0;
  return value - trickPenalty - weakPenalty;
}

/**
 * Compares two random cards most of the time, so the computer plays sensibly
 * but never the same way twice.
 */
function pickCard(
  state: MatchView,
  side: Side,
  cards: number[],
  offer: Offer,
  random: Random,
): number {
  const mixed = shuffle(cards, random);
  const pool = mixed.slice(0, random() < 0.3 ? cards.length : 2);
  const ranked = pool
    .map((id) => ({ id, value: cardValue(state, side, id, offer) }))
    .sort((a, b) => b.value - a.value);

  return at(ranked, 0).id;
}

function chooseReaction(state: MatchView, secret: Secret, random: Random): Reaction {
  if (state.log.length === 0) {
    return Reply.none;
  }
  if (state.risk[state.turn] > secret.risk - 9) {
    return Reply.playSafe;
  }
  return state.seen[Kind.proof] && random() < 0.32 ? Reply.pushBack : Reply.listen;
}

/** Never bids past its own limit, and comes down a step each time the price stays blocked. */
function chooseRate(state: MatchView, secret: Secret, hasRoom: boolean, random: Random): number {
  const side = state.turn;
  const aimsHigh = hasRoom && random() < 0.4;
  if (side === BUYER) {
    return Math.min(Math.floor(secret.money / 5) * 5, aimsHigh ? 85 : 90);
  }

  const tried = state.log.filter((entry) => entry.i === side && entry.kind === Kind.price).length;
  let wanted = state.seen[Kind.price] ? 90 - 5 * Math.max(0, tried - 1) : 95;
  if (aimsHigh) {
    wanted = 100;
  }
  return Math.max(Math.ceil(secret.money / 5) * 5, clamp(wanted, 80, 100));
}

/** Which stack the talk needs next. */
function neededKind(state: MatchView, blockers: string[], random: Random): number {
  const side = state.turn;
  const hasAsked = state.log.some(
    (entry) => entry.i === side && (entry.kind === Kind.ask || entry.kind === Kind.benefit),
  );
  if (!hasAsked && state.log.length < 4 && !state.crisis[side]) {
    return Kind.ask;
  }
  if (!state.seen[Kind.proof]) {
    return Kind.proof;
  }
  if (!state.seen[Kind.price] || blockers.includes('budget') || blockers.includes('floor')) {
    return Kind.price;
  }
  if (blockers.length > 0) {
    return Kind.proof;
  }
  const mayShowValue = !state.seen[Kind.benefit] && state.log.length < 5;
  return mayShowValue && random() < 0.48 ? Kind.benefit : Kind.sign;
}

interface Situation {
  blockers: string[];
  isUnfavorable: boolean;
  hasRoom: boolean;
}

function chooseKind(state: MatchView, now: Situation, random: Random): number {
  const side = state.turn;
  const other = otherSide(side);
  let kind = neededKind(state, now.blockers, random);

  // Later checks win. Each one that applies draws its own random number, so none may return early.
  const isAskedToSign = state.log.at(-1)?.kind === Kind.sign;
  if (isAskedToSign && now.blockers.length === 0) {
    kind = state.crisis[other] ? Kind.proof : Kind.price;
  }
  if (state.seen[Kind.price] && now.isUnfavorable && now.hasRoom && random() < 0.4) {
    kind = Kind.price;
  }
  if (state.crisis[other] && random() < 0.65) {
    kind = Kind.proof;
  }
  return state.crisis[side] ? Kind.proof : kind;
}

/** In matches with the old cards, prefer the ones about the issue just raised. */
function oldFollowUps(kind: number, side: Side, topic: number | undefined): number[] {
  const isAbout = (...cards: number[]): boolean => topic !== undefined && cards.includes(topic);

  if (kind === Kind.ask) {
    return [0, 4, 1];
  }
  if (kind === Kind.price) {
    return [30, 31, 34, 35];
  }
  if (kind !== Kind.proof) {
    return [];
  }
  if (side === BUYER) {
    return isAbout(2, 3, 4, 5, 11, 12) ? [20, 22, 21] : [20, 22];
  }
  if (isAbout(23, 24)) {
    return [23, 25];
  }
  if (isAbout(21)) {
    return [24, 25];
  }
  return isAbout(1, 25) ? [25, 21, 24] : [20, 21, 22];
}

function chooseOldCard(state: MatchView, secret: Secret, kind: number, random: Random): number {
  const cards = at(secret.hand, kind);
  const follow = oldFollowUps(kind, state.turn, state.log.at(-1)?.id);
  const matches = cards.filter((card) => follow.includes(card));
  const pool = matches.length > 0 && random() < 0.86 ? matches : cards;
  const picked = at(pool, Math.floor(random() * pool.length));

  const [star] = secret.bonus;
  const usesStar =
    kind !== Kind.proof &&
    star !== undefined &&
    (state.crisis[state.turn] || random() < 0.18) &&
    state.log.length < 2 * state.limit - 3;
  return usesStar ? star : picked;
}

/** In a story where no price may fit, the seller leaves once it knows that. */
function shouldLeave(state: MatchView, secret: Secret): boolean {
  // Only the seller's AI leaves on its own. A human seller should make that call.
  if (!state.story || state.turn !== SELLER || !secret.intel.includes(Clue.price)) {
    return false;
  }
  const [situation] = at(stories, state.c);
  const buyerPrice = state.secret[BUYER]?.money ?? secret.facts?.[Clue.price] ?? 100;
  return situation === LEAVE && !canAgree(secret.money, buyerPrice);
}

/** In a story with a silent buyer, she sometimes says nothing, more often when it is hard. */
function goesQuiet(state: MatchView, hasRoom: boolean, random: Random): boolean {
  if (!state.story || state.turn !== BUYER) {
    return false;
  }
  const [situation, level] = at(stories, state.c);
  const previous = state.log.at(-1);
  const mayGoQuiet =
    situation === SILENT &&
    previous !== undefined &&
    previous.id !== LISTEN &&
    !state.crisis[BUYER] &&
    hasRoom;
  return mayGoQuiet && random() < at([0.25, 0.35, 0.45], level);
}

/** The computer's move for whoever's turn it is, using only what that player can see. */
export function aiMove(state: MatchView, random: Random = Math.random): Move {
  const side = state.turn;
  const secret = ownSecret(state, side);
  const blockers = gates(visible(state, side));
  const rx = chooseReaction(state, secret, random);

  const isUnfavorable =
    side === BUYER ? state.rate >= secret.money : state.rate <= secret.money + 2;
  const hasRoom = state.log.length < 2 * state.limit - 3;
  const wantsMore = hasRoom && isUnfavorable && state.term !== secret.priority && random() < 0.72;
  if (canSignNow(state) && !wantsMore) {
    return { id: ACCEPT, rx: Reply.none };
  }

  if (shouldLeave(state, secret)) {
    return { id: WALK_AWAY, rx: Reply.none };
  }
  if (goesQuiet(state, hasRoom, random)) {
    return { id: LISTEN, rx: Reply.listen };
  }

  const term = secret.priority;
  const kind = chooseKind(state, { blockers, isUnfavorable, hasRoom }, random);
  if (!state.cards) {
    const id = chooseOldCard(state, secret, kind, random);
    return { id, rx, rate: chooseRate(state, secret, hasRoom, random), term };
  }

  const rate = chooseRate(state, secret, hasRoom, random);
  const triesLuck =
    secret.bonus.length > 0 &&
    (state.crisis[side] || random() < 0.22) &&
    hasRoom &&
    kind !== Kind.proof;
  const id = triesLuck
    ? at(secret.bonus, Math.floor(random() * secret.bonus.length))
    : pickCard(state, side, at(secret.hand, kind), { reaction: rx, term, rate }, random);

  return { id, rx, rate, term };
}
