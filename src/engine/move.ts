import { at, otherSide, SIDES } from './at';
import { intentEffect } from './card-effects';
import { luckChance, ruleOf } from './card-rules';
import { clamp } from './classic';
import { ACCEPT, canSignNow, catalog, LISTEN, WALK_AWAY, which } from './match';
import type {
  CardEffect,
  CardRule,
  LogEntry,
  LuckEnd,
  MatchState,
  Move,
  Outcome,
  Random,
  Secret,
  Side,
} from './types';

const PRICE_STEPS = [80, 85, 90, 95, 100];
const LUCK_CARDS = [50, 51, 52, 53, 54, 55];

/** Everything one move works on. `next` is a private copy, so changing it is safe. */
interface Turn {
  readonly side: Side;
  readonly state: MatchState;
  readonly next: MatchState;
  readonly entry: Omit<LogEntry, 'after'>;
  readonly me: Secret;
  readonly them: Secret;
  /** Draws a random number and records it, so a replay can repeat the move. */
  readonly draw: Random;
}

export function outcomeState(state: Outcome): Outcome {
  return {
    trust: [...state.trust],
    risk: [...state.risk],
    rate: state.rate,
    term: state.term,
    crisis: [...state.crisis],
    count: [...state.count],
    seen: [...state.seen],
    over: state.over,
  };
}

const copySecret = (secret: Secret): Secret => ({
  ...secret,
  hand: secret.hand.map((pile) => pile.slice()),
  draw: secret.draw.map((pile) => pile.slice()),
  intel: secret.intel.slice(),
  reveals: secret.reveals.slice(),
  bonus: secret.bonus.slice(),
  earned: secret.earned.slice(),
  stars: secret.stars?.slice() ?? [],
});

/** Moves can come from another player's browser, so every field is checked. */
function checkMove(state: MatchState, move: Move): void {
  if (state.over) {
    throw new Error('finished');
  }
  if (move.id === ACCEPT) {
    if (!canSignNow(state)) {
      throw new Error('blocked');
    }
    return;
  }
  if (move.id === WALK_AWAY) {
    return;
  }

  const previous = state.log.at(-1);
  const reactionFits = previous ? [0, 1, 2].includes(move.rx) : move.rx === -1;
  if (!reactionFits) {
    throw new Error('reaction');
  }

  const canListen = previous !== undefined && previous.id !== LISTEN;
  const hasCard = catalog(state.secret[state.turn]).includes(move.id);
  if (move.id === LISTEN ? !canListen : !hasCard) {
    throw new Error('card');
  }

  const termsFit = PRICE_STEPS.includes(move.rate ?? -1) && [0, 1].includes(move.term ?? -1);
  if (which(move.id) === 3 && !termsFit) {
    throw new Error('terms');
  }
}

function addEffect({ next }: Turn, side: Side, effect: CardEffect | undefined): void {
  const other = otherSide(side);
  next.trust[other] += effect?.trust ?? 0;
  next.risk[side] += effect?.mine ?? 0;
  next.risk[other] += effect?.other ?? 0;
}

function keepInRange({ trust, risk }: MatchState): void {
  for (const side of SIDES) {
    trust[side] = clamp(trust[side], 0, 100);
    risk[side] = clamp(risk[side], 0, 100);
  }
}

/** Finds out the first secret in `order` that is not known yet, and returns which one. */
function learn(player: Secret, order: number[]): number | undefined {
  const found = order.find((secret) => !player.intel.includes(secret));
  if (found !== undefined) {
    player.intel.push(found);
  }
  return found;
}

const clueFirst = (first: number | undefined, rest: number[]): number[] =>
  first === undefined ? rest : [first, ...rest];

/** `reason` is what earned the card. Each reason counts once per player. */
function giveLuckCard({ state, draw }: Turn, player: Secret, reason: number): void {
  if (player.earned.includes(reason)) {
    return;
  }
  player.earned.push(reason);

  if (!state.cards) {
    player.bonus.push(reason);
    return;
  }

  // Which luck card you win is a surprise, and nobody gets the same one twice.
  const won = (player.stars ??= []);
  const left = LUCK_CARDS.filter((card) => !won.includes(card));
  const card = at(left, Math.floor(draw() * left.length));
  won.push(card);
  player.bonus.push(card);
}

/** A trick comes back at the start of your next turn, or when the deal is signed. */
function settleOldTricks(turn: Turn): void {
  const { state, next, entry } = turn;
  const now = state.log.length + 1;
  const waiting = state.later ?? [];
  const due = waiting.filter((trick) => trick.at <= now || entry.id === ACCEPT);
  next.later = waiting.filter((trick) => !due.includes(trick));

  for (const trick of due) {
    addEffect(turn, trick.i, ruleOf(trick.i, trick.id)?.later);
    entry.late = [...(entry.late ?? []), trick.id];
  }
  if (due.length > 0) {
    keepInRange(next);
  }
}

function tryLuck(turn: Turn, luck: NonNullable<CardRule['luck']>): LuckEnd {
  const { state, side, entry, me } = turn;
  const wentWell = turn.draw() * 100 < (luckChance(state, side, entry.id) ?? 0);
  const end = wentWell ? luck[1] : luck[2];
  entry.luck = wentWell ? 1 : 0;

  addEffect(turn, side, end);
  for (let n = 0; n < (end.clues ?? 0); n += 1) {
    learn(me, [0, 1, 2, 3]);
  }

  return end;
}

/** Puts the played card at the bottom of its stack and draws the next one into the same place. */
function replaceCard({ state, entry, me, them }: Turn): void {
  const hand = at(me.hand, entry.kind);
  const pile = at(me.draw, entry.kind);
  const drawn = at(pile, 0);

  pile.shift();
  hand[hand.indexOf(entry.id)] = drawn;
  pile.push(entry.id);
  if (state.cards) {
    me.fresh = drawn;
  }
  them.reveals = them.reveals.filter((card) => card !== entry.id);
}

/** Questions and benefits find a clue, and often show one of the other side's cards. */
function findOut(turn: Turn, card: CardRule | null): void {
  const { side, entry, me, them, draw } = turn;
  const { id, kind } = entry;

  let order = kind === 0 ? [0, 3, 1, 2] : [1, 2, 0, 3];
  if (id % 10 === 5 || (side === 1 && id === 3)) {
    order = [3, 0, 1, 2];
  }
  const found = learn(me, clueFirst(card?.clue, order));
  if (found !== undefined) {
    giveLuckCard(turn, me, 50 + (found % 2));
  }

  const seesCard = draw() < 0.65;
  if (!seesCard && !card?.peek) {
    return;
  }
  const unseen = catalog(them).filter((other) => other < 50 && !me.reveals.includes(other));
  if (unseen.length > 0) {
    me.reveals.push(at(unseen, Math.floor(draw() * unseen.length)));
  }
}

function surprise({ state, next, entry }: Turn): void {
  const event = state.surprise;
  if (event?.when !== state.log.length + 1) {
    return;
  }

  entry.event = event.type;
  next.event = entry.event;
  switch (entry.event) {
    case 1:
      next.risk[1] += 31;
      break;
    case 2:
      next.risk[0] += 30;
      break;
    case 3:
      next.trust[0] += 8;
      next.trust[1] += 8;
      break;
    case 4:
      next.risk[1] += 19;
      next.risk[0] += 19;
      break;
    case 5:
      next.trust[1] -= 10;
      break;
    default:
      break;
  }
}

/** The talk ends when trust runs out, or when a player leaves their own risk too high twice. */
function checkEnding({ state, next, side: mover }: Turn): void {
  for (const side of SIDES) {
    const limits = next.secret[side];
    next.crisis[side] = next.risk[side] > limits.risk;

    if (next.trust[side] < limits.trust) {
      next.over = 'trust';
      next.failed = side;
      return;
    }
    if (next.crisis[side] && state.crisis[side] && side === mover) {
      next.over = 'risk';
      next.failed = side;
      return;
    }
  }

  if (state.log.length + 1 >= 2 * state.limit) {
    next.over = 'time';
  }
}

function playCard(turn: Turn, move: Move): void {
  const { side, state, next, entry, me, them } = turn;
  const { id, kind } = entry;
  const term = move.term ?? state.term;
  const rate = move.rate ?? state.rate;

  const effect = intentEffect(state, side, id, move.rx, term, rate);
  entry.combo = effect.combo;
  entry.pressure = effect.pressure;
  addEffect(turn, side, effect);

  const card = state.cards && kind < 6 ? ruleOf(side, id) : null;
  const luckEnd = card?.luck ? tryLuck(turn, card.luck) : null;
  if (card?.give || luckEnd?.give) {
    learn(them, [1, 3, 2, 0]);
  }
  if (card?.later) {
    (next.later ??= []).push({ at: state.log.length + 3, i: side, id });
  }
  if (id !== LISTEN) {
    next.count[side] += 1;
  }

  if (kind < 5) {
    if (!card?.weak) {
      next.seen[kind] = true;
    }
    replaceCard(turn);
  } else if (kind === 5) {
    me.bonus.splice(me.bonus.indexOf(id), 1);
    if (luckEnd?.proof) {
      next.seen[2] = true;
    }
    if (state.cards) {
      me.fresh = null;
    }
  }

  if (kind === 3) {
    next.rate = rate;
    next.term = term;
    if (rate < 100 && side === 0) {
      giveLuckCard(turn, them, 51);
    }
  }
  if (kind === 2 && side === 0 && !card?.weak) {
    giveLuckCard(turn, them, 50);
  }

  // Some proof, price and signing cards find a clue too.
  if (kind > 1 && kind < 5 && card?.clue !== undefined) {
    learn(me, clueFirst(card.clue, [0, 1, 2, 3]));
  }
  if (kind < 2) {
    findOut(turn, card);
  }

  surprise(turn);
  // Limit both sides before looking for an ending, which stops at the first one it finds.
  keepInRange(next);
  checkEnding(turn);
}

/**
 * Plays one move and returns the new match. The given state is never changed.
 * Throws when the move is not allowed.
 */
export function moveDeal(state: MatchState, move: Move, random: Random = Math.random): MatchState {
  checkMove(state, move);

  const side = state.turn;
  const samples: number[] = [];
  const secret: [Secret, Secret] = [copySecret(state.secret[0]), copySecret(state.secret[1])];
  const next: MatchState = { ...state, ...outcomeState(state), secret };
  const hasNoReply = move.id === ACCEPT || move.id === WALK_AWAY;
  const entry: Turn['entry'] = {
    i: side,
    id: move.id,
    kind: which(move.id),
    rx: hasNoReply ? -1 : move.rx,
    event: 0,
    before: outcomeState(state),
  };
  const turn: Turn = {
    side,
    state,
    next,
    entry,
    me: secret[side],
    them: secret[otherSide(side)],
    draw: () => {
      const value = random();
      samples.push(value);
      return value;
    },
  };

  if (state.cards) {
    settleOldTricks(turn);
  }
  if (move.id === ACCEPT) {
    next.over = 'signed';
    next.signed = true;
  } else if (move.id === WALK_AWAY) {
    next.over = 'walk';
  } else {
    playCard(turn, move);
  }

  next.turn = otherSide(side);
  next.log = state.log.concat({ ...entry, after: outcomeState(next) });
  if (state.rollTape) {
    next.rollTape = [...state.rollTape, samples];
  }

  return next;
}
