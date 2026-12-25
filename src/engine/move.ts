import { at, clamp, otherSide, SIDES } from './at';
import { BUYER, Clue, FIRST_LUCK_CARD, Kind, Reply, SELLER, Surprises } from './codes';
import { intentEffect } from './card-effects';
import { luckChance, ruleOf } from './card-rules';
import { ACCEPT, canSignNow, catalog, LISTEN, WALK_AWAY, which } from './match';
import type {
  CardEffect,
  CardRule,
  LogEntry,
  LuckEnd,
  MatchState,
  Move,
  Outcome,
  Pair,
  Random,
  Secret,
  Side,
} from './types';

const PRICE_STEPS = [80, 85, 90, 95, 100];
const LUCK_CARDS = [50, 51, 52, 53, 54, 55];

/**
 * A player can earn two luck cards. Showing proof or learning a price or risk limit fills the
 * first slot. Getting a discount or learning a wish or the bonus round fills the second.
 * Matches with the old cards gave the card with this number.
 */
const LuckSlot = { first: 50, second: 51 } as const;

/** How often a question or benefit shows one of the other side's cards. */
const SEE_CARD_CHANCE = 0.65;

const ANY_CLUE = [Clue.price, Clue.wish, Clue.risk, Clue.bonusRound];

/** What each surprise adds, for the seller and the buyer. */
const SURPRISE_EFFECTS: Record<number, { trust?: Pair<number>; risk?: Pair<number> }> = {
  [Surprises.safetyQuestions]: { risk: [0, 31] },
  [Surprises.busyCrew]: { risk: [30, 0] },
  [Surprises.happyBoss]: { trust: [8, 8] },
  [Surprises.closerDeadline]: { risk: [19, 19] },
  [Surprises.rivalCalls]: { trust: [0, -10] },
};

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
  const reactionFits = previous
    ? [Reply.pushBack, Reply.listen, Reply.playSafe].some((reply) => reply === move.rx)
    : move.rx === Reply.none;
  if (!reactionFits) {
    throw new Error('reaction');
  }

  const canListen = previous !== undefined && previous.id !== LISTEN;
  const hasCard = catalog(state.secret[state.turn]).includes(move.id);
  const isPossible = move.id === LISTEN ? canListen : hasCard;
  if (!isPossible) {
    throw new Error('card');
  }

  const termsFit = PRICE_STEPS.includes(move.rate ?? -1) && [0, 1].includes(move.term ?? -1);
  if (which(move.id) === Kind.price && !termsFit) {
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
function learn(player: Secret, order: readonly number[]): number | undefined {
  const found = order.find((secret) => !player.intel.includes(secret));
  if (found !== undefined) {
    player.intel.push(found);
  }
  return found;
}

const clueFirst = (first: number | undefined, rest: readonly number[]): readonly number[] =>
  first === undefined ? rest : [first, ...rest];

/** Each slot gives one card per player. */
function giveLuckCard({ state, draw }: Turn, player: Secret, slot: number): void {
  if (player.earned.includes(slot)) {
    return;
  }
  player.earned.push(slot);

  if (!state.cards) {
    player.bonus.push(slot);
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
    learn(me, ANY_CLUE);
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

/** Which secrets a question or benefit looks for, when the card has no clue of its own. */
function clueOrder(side: Side, id: number): readonly number[] {
  const asksAboutTime = id % 10 === 5 || (side === BUYER && id === 3);
  if (asksAboutTime) {
    return [Clue.bonusRound, Clue.price, Clue.wish, Clue.risk];
  }
  return which(id) === Kind.ask
    ? [Clue.price, Clue.bonusRound, Clue.wish, Clue.risk]
    : [Clue.wish, Clue.risk, Clue.price, Clue.bonusRound];
}

/** Questions and benefits find a clue, and often show one of the other side's cards. */
function findOut(turn: Turn, card: CardRule | null): void {
  const { side, entry, me, them, draw } = turn;
  const found = learn(me, clueFirst(card?.clue, clueOrder(side, entry.id)));
  if (found !== undefined) {
    giveLuckCard(turn, me, found % 2 === 0 ? LuckSlot.first : LuckSlot.second);
  }

  const seesCard = draw() < SEE_CARD_CHANCE;
  if (!seesCard && !card?.peek) {
    return;
  }
  const unseen = catalog(them).filter(
    (other) => other < FIRST_LUCK_CARD && !me.reveals.includes(other),
  );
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
  next.event = event.type;
  const effect = SURPRISE_EFFECTS[event.type];
  for (const side of SIDES) {
    next.trust[side] += effect?.trust?.[side] ?? 0;
    next.risk[side] += effect?.risk?.[side] ?? 0;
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

/** Takes the card out of the hand and marks its part of the talk as done. */
function applyCard(turn: Turn, card: CardRule | null, luckEnd: LuckEnd | null): void {
  const { state, next, entry, me } = turn;
  if (entry.kind < Kind.luck) {
    if (!card?.weak) {
      next.seen[entry.kind] = true;
    }
    replaceCard(turn);
    return;
  }
  if (entry.kind !== Kind.luck) {
    return;
  }

  me.bonus.splice(me.bonus.indexOf(entry.id), 1);
  if (luckEnd?.proof) {
    next.seen[Kind.proof] = true;
  }
  if (state.cards) {
    me.fresh = null;
  }
}

/** The part of a card that depends on its stack: a new price, clues and earned luck cards. */
function playStackEffect(turn: Turn, card: CardRule | null, rate: number, term: number): void {
  const { side, next, entry, me, them } = turn;
  switch (entry.kind) {
    case Kind.ask:
    case Kind.benefit:
      findOut(turn, card);
      return;
    case Kind.proof:
      if (side === SELLER && !card?.weak) {
        giveLuckCard(turn, them, LuckSlot.first);
      }
      break;
    case Kind.price:
      next.rate = rate;
      next.term = term;
      if (side === SELLER && rate < 100) {
        giveLuckCard(turn, them, LuckSlot.second);
      }
      break;
    case Kind.sign:
      break;
    default:
      return;
  }

  // Some proof, price and signing cards find a clue too.
  if (card?.clue !== undefined) {
    learn(me, clueFirst(card.clue, ANY_CLUE));
  }
}

function playCard(turn: Turn, move: Move): void {
  const { side, state, next, entry, them } = turn;
  const { id } = entry;
  const term = move.term ?? state.term;
  const rate = move.rate ?? state.rate;

  const effect = intentEffect(state, side, id, move.rx, term, rate);
  entry.combo = effect.combo;
  entry.pressure = effect.pressure;
  addEffect(turn, side, effect);

  const card = state.cards ? ruleOf(side, id) : null;
  const luckEnd = card?.luck ? tryLuck(turn, card.luck) : null;
  if (card?.give || luckEnd?.give) {
    learn(them, [Clue.wish, Clue.bonusRound, Clue.risk, Clue.price]);
  }
  if (card?.later) {
    (next.later ??= []).push({ at: state.log.length + 3, i: side, id });
  }
  if (id !== LISTEN) {
    next.count[side] += 1;
  }

  applyCard(turn, card, luckEnd);
  playStackEffect(turn, card, rate, term);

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
    rx: hasNoReply ? Reply.none : move.rx,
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
