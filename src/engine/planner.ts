import { aiMove, cardValue } from './ai';
import type { Offer } from './ai';
import { at, otherSide } from './at';
import { BUYER, DISCOUNT_CARD, Kind, OLD_DECK, Reply, SELLER } from './codes';
import {
  ACCEPT,
  bonusBy,
  DECK,
  dossier,
  eligible,
  lights,
  oneOf,
  ownSecret,
  priceFits,
  shuffle,
  suits,
  which,
} from './match';
import { moveDeal } from './move';
import { scoreDeal } from './scoring';
import { PLAIN, storyRules } from './scenarios';
import type {
  MatchState,
  MatchView,
  Move,
  PlanNode,
  PricedMove,
  Random,
  Reaction,
  Secret,
  Side,
} from './types';

/** The option "sign now", next to the five stacks and the luck cards (5). */
export const SIGN = 7;

/** One guess at the hidden half of the match, with its own random numbers. */
interface World {
  random: Random;
  state: MatchState;
}

interface AnsweredWorld extends World {
  id: number;
}

/** xorshift: the same number always gives the same guesses, so scores don't flicker. */
function seeded(n: number): Random {
  let v = Math.imul(n + 33, 0x9e3779b1) || 1;
  return () => {
    v ^= v << 13;
    v ^= v >>> 17;
    v ^= v << 5;
    return (v >>> 0) / 4294967296;
  };
}

function applyKnownFacts(guess: Secret, me: Secret): void {
  for (const known of me.intel) {
    const value = me.facts?.[known];
    if (value === undefined || value === null) {
      continue;
    }
    const field = at(['money', 'priority', 'risk', 'by'] as const, known);
    guess[field] = value;
  }
}

/** Puts every card this player has seen into the guessed hand. */
function applySeenCards(guess: Secret, seen: number[]): void {
  for (const id of seen) {
    const hand = at(guess.hand, which(id));
    const pile = at(guess.draw, which(id));
    if (hand.includes(id)) {
      continue;
    }

    // Swap it for a card we haven't seen, so the draw pile never runs dry.
    const swap = hand.findIndex((card) => !seen.includes(card));
    pile.splice(pile.indexOf(id), 1);
    if (swap < 0) {
      hand.push(id);
    } else {
      pile.push(at(hand, swap));
      hand[swap] = id;
    }
  }
}

/** One possible full position that agrees with everything this player knows. */
function sampleWorld(base: MatchView, side: Side, random: Random): MatchState {
  const me = ownSecret(base, side);
  const other = otherSide(side);
  const rules = base.story ? storyRules(base.c) : PLAIN;
  const cards = dossier(other, random, rules, base.cards ? DECK : OLD_DECK);
  const guess: Secret = { ...cards, by: bonusBy(base.limit, random, rules) };

  applyKnownFacts(guess, me);
  if (base.canAccept) {
    // They just asked for a signature, so today's numbers must suit them.
    guess.money =
      other === BUYER ? Math.max(guess.money, base.rate) : Math.min(guess.money, base.rate);
    guess.risk = Math.max(guess.risk, base.risk[other]);
    guess.trust = Math.min(guess.trust, base.trust[other]);
  }
  applySeenCards(guess, me.reveals);

  const from = Math.max(3, base.log.length + 1);
  const surprise = base.event
    ? null
    : {
        when: from + Math.floor(random() * Math.max(1, 6 - from)),
        type: oneOf(rules.events, random),
      };
  const mine: Secret = { ...me, draw: me.draw.map((pile) => shuffle(pile, random)) };

  return {
    ...base,
    openingHands: null,
    rollTape: null,
    secret: side === SELLER ? [mine, guess] : [guess, mine],
    surprise,
  };
}

function plannedReaction(state: MatchView, secret: Secret, first: PricedMove | null): Reaction {
  if (state.log.length === 0) {
    return Reply.none;
  }
  if (first && first.rx >= 0) {
    return first.rx;
  }
  return state.risk[state.turn] > secret.risk - 10 ? Reply.playSafe : Reply.listen;
}

function plannedRate(state: MatchView, secret: Secret): number | undefined {
  const side = state.turn;
  const fits = (rate: number): boolean => priceFits(side, rate, secret.money);
  if (state.seen[Kind.price] && fits(state.rate)) {
    return state.rate;
  }

  const possible = [95, 90, 85, 80, 100].filter(fits);
  const modest = side === BUYER ? possible.find((rate) => rate <= 90) : undefined;
  return modest ?? possible[0];
}

/** The card with the highest value. The first one wins a tie. */
function bestCard(state: MatchView, side: Side, cards: number[], offer: Offer): number {
  let best = at(cards, 0);
  let bestValue = cardValue(state, side, best, offer);
  for (const card of cards.slice(1)) {
    const value = cardValue(state, side, card, offer);
    if (value > bestValue) {
      best = card;
      bestValue = value;
    }
  }
  return best;
}

/** The move a sensible player makes from one pile. A discount is never offered as a question. */
export function planMove(state: MatchView, option: number, first: PricedMove | null): Move {
  if (option === SIGN) {
    return { id: ACCEPT, rx: Reply.none };
  }

  const side = state.turn;
  const secret = ownSecret(state, side);
  const hand = option === Kind.luck ? secret.bonus : at(secret.hand, option);
  const sensible = hand.filter((id) => side === BUYER || id !== DISCOUNT_CARD);
  const pool = sensible.length > 0 ? sensible : hand;

  const rx = plannedReaction(state, secret, first);
  const rate = first ? first.rate : (plannedRate(state, secret) ?? state.rate);
  const term = first ? first.term : secret.priority;

  if (first && hand.includes(first.id)) {
    return { id: first.id, rx, rate, term };
  }
  // Matches with the old cards always took the first one.
  const id = state.cards ? bestCard(state, side, pool, { reaction: rx, term, rate }) : at(pool, 0);
  return { id, rx, rate, term };
}

export const planPiles = (state: MatchView, side: Side): number[] => [
  ...(eligible(state) || state.canAccept ? [SIGN] : []),
  ...suits,
  ...(ownSecret(state, side).bonus.length > 0 ? [Kind.luck] : []),
];

const pointsOf = ({ state }: World): number => scoreDeal(state).points;
const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0);

function playOn(world: World, choose: (state: MatchState, random: Random) => Move): World {
  const random = seeded(Math.floor(world.random() * 1e9));
  return { random, state: moveDeal(world.state, choose(world.state, random), random) };
}

/** For each of the four lights, the colour seen in most worlds. */
function usualLights(worlds: World[]): number[] {
  const all = worlds.map(({ state }) => lights(state));
  return [0, 1, 2, 3].map((light) => {
    const counts = [0, 1, 2, 3].map((colour) => all.filter((l) => l[light] === colour).length);
    return counts.indexOf(Math.max(...counts));
  });
}

/** The card played in most worlds. The lowest number wins a tie. */
function usualCard(ids: number[]): number {
  const counts = new Map<number, number>();
  for (const id of ids) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  const ranked = [...counts].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  return at(ranked, 0)[0];
}

/** Falls back to a playable option in worlds where the chosen one is missing. */
function availableOption(state: MatchState, side: Side, option: number, isFirst: boolean): number {
  if (option === SIGN && !eligible(state) && !(state.canAccept && isFirst)) {
    return Kind.sign;
  }
  if (option === Kind.luck && state.secret[side].bonus.length === 0) {
    return Kind.proof;
  }
  return option;
}

/** Lets the computer finish every world and returns the average points. */
function* averageToTheEnd(worlds: World[]): Generator<undefined, number, unknown> {
  let total = 0;
  for (const [n, world] of worlds.entries()) {
    let { state } = world;
    while (!state.over) {
      state = moveDeal(state, aiMove(state, world.random), world.random);
    }
    total += scoreDeal(state).points;
    if ((n + 1) % 30 === 0) {
      yield;
    }
  }
  return Math.round(total / worlds.length);
}

/** Groups the worlds by the stack the other side answers from, most common first. */
function answersByStack(worlds: World[]): [stack: number, answers: AnsweredWorld[]][] {
  const groups = new Map<number, AnsweredWorld[]>();
  for (const { state, random } of worlds) {
    const answer = aiMove(state, random);
    const next = { random, state: moveDeal(state, answer, random), id: answer.id };
    const group = groups.get(which(answer.id));
    if (group) {
      group.push(next);
    } else {
      groups.set(which(answer.id), [next]);
    }
  }

  const rareLimit = Math.max(6, worlds.length * 0.08);
  return [...groups]
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 3)
    .filter(([, group], n) => n === 0 || group.length >= rareLimit);
}

/**
 * Scores every option for this player's next three turns, with the other side's likely
 * answers between them. A score is the average result when the talk is played on to the end.
 *
 * It is a generator so the screen stays responsive: each yield is a chance to pause.
 */
export function* planTree(
  base: MatchView,
  side: Side,
  first: PricedMove | null,
  size = 260,
): Generator<undefined, PlanNode[], unknown> {
  const start = Array.from({ length: size }, (_, n): World => {
    const random = seeded(n);
    return { random, state: sampleWorld(base, side, random) };
  });

  function* answers(
    worlds: World[],
    all: number,
    depth: number,
  ): Generator<undefined, PlanNode[], unknown> {
    const nodes: PlanNode[] = [];
    for (const [stack, group] of answersByStack(worlds)) {
      const open = group.filter(({ state }) => !state.over);
      const closed = group.filter(({ state }) => state.over);
      const kids = open.length >= group.length / 2 ? yield* options(open, depth + 1) : [];

      const best = kids.length > 0 ? Math.max(...kids.map((kid) => kid.v)) * open.length : 0;
      const weight = kids.length > 0 ? group.length : Math.max(1, closed.length);
      nodes.push({
        k: stack,
        id: usualCard(group.map(({ id }) => id)),
        share: group.length / all,
        lights: usualLights(group),
        kids,
        v: Math.round((best + sum(closed.map(pointsOf))) / weight),
      });
    }
    return nodes;
  }

  function* options(worlds: World[], depth: number): Generator<undefined, PlanNode[], unknown> {
    const inMost = (test: (state: MatchState) => boolean): boolean =>
      worlds.filter(({ state }) => test(state)).length >= worlds.length / 2;
    const laterPiles = [
      ...(inMost(eligible) ? [SIGN] : []),
      ...suits,
      ...(inMost((state) => state.secret[side].bonus.length > 0) ? [Kind.luck] : []),
    ];

    const nodes: PlanNode[] = [];
    for (const option of depth === 0 ? planPiles(base, side) : laterPiles) {
      const ids: number[] = [];
      const after = worlds.map((world) =>
        playOn(world, (state) => {
          const playable = availableOption(state, side, option, depth === 0);
          const move = planMove(state, playable, depth === 0 ? first : null);
          ids.push(move.id);
          return move;
        }),
      );
      yield;

      const live = after.filter(({ state }) => !state.over);
      const ended = after.filter(({ state }) => state.over);
      const node = { k: option, id: usualCard(ids), lights: usualLights(after) };
      if (depth === 2 || live.length < after.length / 5) {
        nodes.push({ ...node, kids: [], v: yield* averageToTheEnd(after) });
        continue;
      }

      yield;
      const kids = yield* answers(live, after.length, depth);
      const shown = sum(kids.map((kid) => kid.share ?? 0));
      const average = sum(kids.map((kid) => kid.v * (kid.share ?? 0))) / shown;
      const total = average * live.length + sum(ended.map(pointsOf));
      nodes.push({ ...node, kids, v: Math.round(total / after.length) });
    }
    return nodes;
  }

  return yield* options(start, 0);
}
