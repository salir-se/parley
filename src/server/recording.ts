import { achievements, cap, deals, goodWalk, limits, scoreDeal } from '../engine';
import type { MatchView } from '../engine';
import type { Input } from './http';
import { isIntegerBetween, isOneOf, isRecord } from './http';
import { isUuid } from './identity';

export interface Recording {
  id: string;
  date: number;
  mode: number;
  seat: number;
  practice: boolean;
  model: string | null;
  s: MatchView;
  rolls: number[];
  aiRolls: number[];
}

export interface RecordingSummary {
  id: string;
  date: number;
  mode: number;
  seat: number;
  c: number;
  limit: number;
  edition: number;
  result: string;
  turns: number;
  model: string | null;
  practice: boolean;
  challenge: boolean;
  points: number | null;
  badges: number;
}

const DAY = 86_400_000;
const MODELS = ['gpt-5.4-mini', 'openrouter-free'];
const ENDINGS = ['', 'signed', 'time', 'walk', 'trust', 'risk'];
const FORBIDDEN_FIELDS = ['token', 'key', 'owner', 'code', 'grant', 'constructor', 'prototype'];
const MATCH_FIELDS = [
  ...['edition', 'story', 'cards', 'later', 'c', 'limit', 'turn', 'log', 'secret'],
  ...['trust', 'risk', 'crisis', 'rate', 'term', 'seen', 'over', 'event', 'count'],
  ...['failed', 'signed', 'openingHands', 'surprise', 'rollTape', 'challenge'],
  ...['matchid', 'canAccept'],
];

/**
 * Saved play consists of card choices, random draws, public flags and outcome codes.
 * Anything else, such as free text or credentials, is refused.
 */
function checkValue(value: unknown, depth: number): void {
  if (depth > 10) {
    throw new Error('depth');
  }
  if (value === null || typeof value === 'boolean' || Number.isFinite(value)) {
    return;
  }
  if (isOneOf(value, ENDINGS) || isUuid(value)) {
    return;
  }
  if (typeof value !== 'object') {
    throw new Error('value');
  }

  for (const [name, item] of Object.entries(value)) {
    if (!/^[a-zA-Z0-9]{1,20}$/.test(name) || FORBIDDEN_FIELDS.includes(name)) {
      throw new Error('field');
    }
    checkValue(item, depth + 1);
  }
}

const isMatchEntry = (entry: unknown): boolean =>
  isRecord(entry) &&
  isOneOf(entry['i'], [0, 1]) &&
  Number.isInteger(entry['id']) &&
  isRecord(entry['before']) &&
  isRecord(entry['after']);

function checkGame(game: unknown): MatchView {
  if (!isRecord(game)) {
    throw new Error('state');
  }

  const { log, limit = 5 } = game;
  const isKnownStory = isIntegerBetween(game['c'], 0, deals.length - 1);
  // The puzzle has four rounds, which nobody can choose for a normal match.
  const isKnownLength = isOneOf(limit, [4, ...limits]);
  if (!isKnownStory || !isKnownLength || !Array.isArray(log) || log.length > 100) {
    throw new Error('state');
  }
  const isValid =
    game['edition'] === 3 &&
    log.length > 0 &&
    log.every(isMatchEntry) &&
    Array.isArray(game['secret']) &&
    isOneOf(game['over'], ENDINGS);
  if (!isValid) {
    throw new Error('game');
  }

  const kept = Object.fromEntries(
    MATCH_FIELDS.filter((name) => Object.hasOwn(game, name)).map((name) => [name, game[name]]),
  );
  checkValue(kept, 0);

  // The checks above are what makes this true. The compiler can't follow them.
  return kept as unknown as MatchView;
}

const checkRolls = (rolls: unknown): number[] =>
  Array.isArray(rolls) &&
  rolls.length <= 50 &&
  rolls.every((roll): roll is number => isIntegerBetween(roll, 0, 99))
    ? rolls
    : [];

/** Turns what a browser wants to save into a recording, or throws. */
export function checkRecording(input: unknown): Recording {
  if (!isRecord(input)) {
    throw new Error('record');
  }

  const { id, date, mode, seat, model }: Input = input;
  const hasValidDate = isIntegerBetween(date, 0, Date.now() + DAY);
  const hasValidSeat = isIntegerBetween(mode, 0, 3) && isIntegerBetween(seat, 0, 1);
  if (!isUuid(id) || !hasValidDate || !hasValidSeat) {
    throw new Error('record');
  }

  return {
    id,
    date,
    mode,
    seat,
    practice: Boolean(input['practice']),
    model: isOneOf(model, MODELS) ? model : null,
    s: checkGame(input['s']),
    rolls: checkRolls(input['rolls']),
    aiRolls: checkRolls(input['aiRolls']),
  };
}

/** Grows with every move, so an older copy never replaces a newer one. */
export const revisionOf = (game: MatchView): number => game.log.length * 2;

export function summarize({ s: game, ...recording }: Recording): RecordingSummary {
  const { id, date, mode, seat, model, practice } = recording;
  return {
    id,
    date,
    mode,
    seat,
    c: game.c,
    limit: cap(game),
    edition: game.edition,
    result: game.over,
    turns: game.log.length,
    model,
    practice,
    challenge: Boolean(game.challenge),
    points: game.signed || goodWalk(game) ? scoreDeal(game).points : null,
    badges: achievements(game),
  };
}
