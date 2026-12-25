import { at, otherSide } from './at';
import { prices } from './classic';
import { PLAIN, storyRules } from './scenarios';
import type { MatchState, MatchView, Random, Secret, Side, StoryRules } from './types';

/** The five stacks: ask, benefit, proof, price, sign. */
export const suits = [0, 1, 2, 3, 4];

/** Card ids: 0-49 stacks of ten, 50-59 luck cards, then the three moves without a card. */
export const LISTEN = 60;
export const ACCEPT = 70;
export const WALK_AWAY = 80;

/** Ten cards a stack. Matches recorded before that keep their six. */
export const DECK = 10;

export const which = (id: number): number => Math.floor(id / 10);

export function shuffle(cards: readonly number[], random: Random = Math.random): number[] {
  const mixed = cards.slice();

  for (let n = mixed.length; n > 1; n -= 1) {
    const j = Math.floor(random() * n);
    const last = at(mixed, n - 1);
    mixed[n - 1] = at(mixed, j);
    mixed[j] = last;
  }

  return mixed;
}

export const oneOf = (choices: readonly number[], random: Random): number =>
  at(choices, Math.floor(random() * choices.length));

/** Deals one player's cards and secret limits, without the bonus round. */
export function dossier(
  side: Side,
  random: Random,
  rules: StoryRules,
  size: number,
): Omit<Secret, 'by'> {
  const draw = suits.map((suit) =>
    shuffle(
      Array.from({ length: size }, (_, n) => 10 * suit + n),
      random,
    ),
  );
  const hand = draw.map((pile) => pile.splice(0, 3 + Math.floor(random() * 3)));

  return {
    hand,
    draw,
    bonus: [],
    earned: [],
    stars: [],
    intel: [],
    reveals: [],
    money: oneOf(rules.money[side], random),
    risk: oneOf(rules.riskMax[side], random),
    trust: oneOf(rules.trustMin[side], random),
    priority: Math.floor(random() * 2),
  };
}

/** The bonus round is random, but a buyer in a rush wants it early. */
export const bonusBy = (limit: number, random: Random, rules: StoryRules): number =>
  Math.min(limit, rules.latest, 3 + Math.floor(random() * Math.min(limit - 2, 5)));

/**
 * Starts a match. `plain` gives the rules used by recordings made before stories
 * had their own, which have no story mark.
 */
export function mission(
  c: number,
  limit = 10,
  random: Random = Math.random,
  plain = false,
): MatchState {
  const rules = plain ? PLAIN : storyRules(c);
  const size = plain ? 6 : DECK;

  // Both hands are dealt before either bonus round, so seeded matches stay the same.
  const seller = dossier(0, random, rules, size);
  const buyer = dossier(1, random, rules, size);
  const secret: [Secret, Secret] = [
    { ...seller, by: bonusBy(limit, random, rules) },
    { ...buyer, by: bonusBy(limit, random, rules) },
  ];

  return {
    edition: 3,
    ...(plain ? {} : { story: 1, cards: 1 }),
    c,
    limit,
    secret,
    openingHands: structuredClone(secret),
    rollTape: [],
    turn: 0,
    log: [],
    risk: [...rules.risk],
    trust: [...rules.trust],
    crisis: [false, false],
    rate: 100,
    term: 0,
    seen: [false, false, false, false, false],
    signed: false,
    over: '',
    event: 0,
    surprise: { when: 3 + Math.floor(random() * 3), type: oneOf(rules.events, random) },
    count: [0, 0],
  };
}

/** The secret a player must be able to see. Asking for the other side's is a mistake. */
export function ownSecret(state: MatchView, side: Side): Secret {
  const secret = state.secret[side];
  if (!secret) {
    throw new Error('This view does not include the secret of side ' + String(side));
  }
  return secret;
}

export const cash = (state: Pick<MatchView, 'c' | 'rate'>, rate = state.rate): number =>
  Math.round((at(prices, state.c) * rate) / 100);

export const catalog = (player: Pick<Secret, 'hand' | 'bonus'>): number[] =>
  player.hand.flat().concat(player.bonus);

/** Why a deal can't be signed yet. */
export type Blocker = 'floor' | 'budget' | 'delivery' | 'security' | 'trust' | 'proof' | 'offer';

export const priceFits = (side: Side, rate: number, limit: number): boolean =>
  side === 0 ? rate >= limit : rate <= limit;

export function gates(state: MatchView): Blocker[] {
  const blockers: Blocker[] = [];

  for (const side of [0, 1] as const) {
    const secret = state.secret[side];
    if (!secret) {
      continue;
    }
    if (!priceFits(side, state.rate, secret.money)) {
      blockers.push(side === 0 ? 'floor' : 'budget');
    }
    if (state.risk[side] > secret.risk) {
      blockers.push(side === 0 ? 'delivery' : 'security');
    }
    if (state.trust[side] < secret.trust) {
      blockers.push('trust');
    }
  }

  if (!state.seen[2]) {
    blockers.push('proof');
  }
  if (!state.seen[3]) {
    blockers.push('offer');
  }

  return blockers;
}

/** The other side has just asked for a signature and nothing stands in the way. */
export const canSignNow = (state: MatchView): boolean =>
  state.log.at(-1)?.kind === 4 && gates(state).length === 0;

export const eligible = (state: MatchView): boolean => !state.over && canSignNow(state);

/** Hides everything `side` must not know. Only this may leave a live room. */
export function visible(state: MatchView, side: Side): MatchView {
  // Classic games share the room code but have nothing to hide. The type can't say so until
  // the server is converted.
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (!state.edition) {
    return state;
  }

  // A match ID claims a leaderboard entry, so each seat only ever receives its own.
  const own = state.matchid
    ? { ...state, matchid: state.matchid.map((id, seat) => (seat === side ? id : null)) }
    : state;
  if (own.over) {
    return own;
  }

  const secret = ownSecret(own, side);
  const theirs = own.secret[otherSide(side)];
  const facts = [theirs?.money, theirs?.priority, theirs?.risk, theirs?.by].map((value, n) =>
    secret.intel.includes(n) ? (value ?? secret.facts?.[n]) : null,
  );
  // The order of the draw pile would give away the next card.
  const draw = secret.draw.map((pile) => pile.slice().sort((x, y) => x - y));
  const view = { ...secret, facts, draw };

  return {
    ...own,
    openingHands: null,
    rollTape: null,
    canAccept: own.canAccept ?? canSignNow(own),
    secret: side === 0 ? [view, null] : [null, view],
    surprise: null,
  };
}

/**
 * The four things a deal needs: proof, a price that fits, trust and calm.
 * 0 is missing, 1 is fine, 2 is in trouble, 3 is close to trouble. Unknown limits are skipped.
 */
export function lights(state: MatchView): number[] {
  let price = state.seen[3] ? 1 : 0;
  let trust = 1;
  let calm = state.crisis.some(Boolean) ? 2 : 1;

  for (const side of [0, 1] as const) {
    const secret = state.secret[side];
    if (!secret) {
      continue;
    }
    if (price && !priceFits(side, state.rate, secret.money)) {
      price = 2;
    }
    if (state.trust[side] < secret.trust) {
      trust = 2;
    } else if (trust === 1 && state.trust[side] < secret.trust + 6) {
      trust = 3;
    }
    if (calm === 1 && state.risk[side] > secret.risk - 6) {
      calm = 3;
    }
  }

  return [state.seen[2] ? 1 : 0, price, trust, calm];
}
