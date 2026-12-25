// Scores from games played in the browser arrive as moves. They are played again here.
import { deals, DECK, limits, mission, moveDeal, rescueDeal, storyRules, suits } from '../engine';
import type { MatchState, Move, Secret, Side, StoryRules } from '../engine';
import type { Input } from './http';
import { isIntegerBetween, isOneOf, isRecord } from './http';

const isCardList = (cards: unknown): cards is number[] =>
  Array.isArray(cards) && cards.every((card) => Number.isInteger(card));

/** Each stack must hold exactly its own cards, split between the hand and the draw pile. */
function checkStack(hand: unknown, draw: unknown, suit: number, size: number): void {
  if (!isCardList(hand) || !isCardList(draw) || !isIntegerBetween(hand.length, 3, 5)) {
    throw new Error('stack');
  }
  const all = [...hand, ...draw].sort((a, b) => a - b);
  const isComplete = all.length === size && all.every((card, n) => card === suit * 10 + n);
  if (!isComplete) {
    throw new Error('stack');
  }
}

type Opening = Pick<Secret, 'money' | 'risk' | 'trust' | 'by' | 'priority' | 'hand' | 'draw'>;

function checkOpening(
  opening: unknown,
  side: Side,
  rules: StoryRules,
  { limit, size }: { limit: number; size: number },
): Opening {
  if (!isRecord(opening)) {
    throw new Error('opening');
  }

  const { money, risk, trust, by, priority, hand, draw } = opening;
  const areLimitsPossible =
    isOneOf(money, rules.money[side]) &&
    isOneOf(risk, rules.riskMax[side]) &&
    isOneOf(trust, rules.trustMin[side]) &&
    isIntegerBetween(by, 3, Math.min(limit, rules.latest)) &&
    isIntegerBetween(priority, 0, 1);
  if (!areLimitsPossible || !Array.isArray(hand) || !Array.isArray(draw)) {
    throw new Error('opening');
  }
  for (const suit of suits) {
    checkStack(hand[suit], draw[suit], suit, size);
  }

  return {
    money,
    risk,
    trust,
    by,
    priority,
    hand: (hand as number[][]).slice(0, suits.length),
    draw: (draw as number[][]).slice(0, suits.length),
  };
}

function startMatch(input: Input, story: number, limit: number): MatchState {
  // A match played before the ten-card stacks is checked with its own rules.
  const { cards, ...oldMatch } = mission(story, limit);
  const hasNewCards = Boolean(input['cards']);
  const match: MatchState = hasNewCards ? { ...oldMatch, cards } : oldMatch;
  const size = hasNewCards ? DECK : 6;

  const rules = storyRules(story);
  const { event, opening } = input;
  if (!isRecord(event) || !Array.isArray(opening)) {
    throw new Error('event');
  }
  const { when, type } = event;
  if (!isIntegerBetween(when, 3, 5) || !isOneOf(type, rules.events)) {
    throw new Error('event');
  }

  const [seller, buyer] = match.secret;
  return {
    ...match,
    surprise: { when, type },
    secret: [
      { ...seller, ...checkOpening(opening[0], 0, rules, { limit, size }) },
      { ...buyer, ...checkOpening(opening[1], 1, rules, { limit, size }) },
    ],
  };
}

/** The rolls decide the luck cards, so the same match gives the same result. */
function rollsOf(move: Input): number[] {
  const { rolls } = move;
  const isValid =
    Array.isArray(rolls) &&
    rolls.length <= 12 &&
    rolls.every((roll) => typeof roll === 'number' && roll >= 0 && roll < 1);
  return isValid ? (rolls as number[]).slice() : [];
}

/** Plays a submitted match again from its opening hands. Throws when anything does not add up. */
export function replaySubmission(input: Input): MatchState {
  const { c: story, limit, moves } = input;
  const isPuzzle = Boolean(input['challenge']);
  const isKnownLength = isPuzzle ? limit === 4 : isOneOf(limit, limits);
  if (isPuzzle !== (input['mode'] === 4) || !isKnownLength) {
    throw new Error('mode');
  }
  if (!isIntegerBetween(story, 0, deals.length - 1) || !Array.isArray(moves)) {
    throw new Error('story');
  }
  const rounds = Number(limit);
  if (moves.length > 2 * rounds) {
    throw new Error('moves');
  }

  let match = isPuzzle ? rescueDeal() : startMatch(input, story, rounds);
  for (const move of moves.slice(match.log.length) as unknown[]) {
    if (!isRecord(move)) {
      throw new Error('move');
    }
    const rolls = rollsOf(move);
    // The engine checks every field of the move itself.
    match = moveDeal(match, move as unknown as Move, () => rolls.shift() ?? 0.99);
  }
  return match;
}
