// The part of a signed match that everybody may watch. Every field is named here on purpose,
// so a new field in the engine stays private until somebody adds it to this list.
import type { LogEntry, MatchView, Outcome } from '../engine';
import { EDITION } from './sent-match';

const publicOutcome = (outcome: Outcome): Outcome => ({
  rate: outcome.rate,
  term: outcome.term,
  trust: outcome.trust,
  risk: outcome.risk,
  crisis: outcome.crisis,
  seen: outcome.seen,
  count: outcome.count,
  over: outcome.over,
});

const publicEntry = (entry: LogEntry): LogEntry => ({
  i: entry.i,
  id: entry.id,
  kind: entry.kind,
  rx: entry.rx,
  event: entry.event,
  pressure: Boolean(entry.pressure),
  ...(entry.luck === undefined ? {} : { luck: entry.luck }),
  before: publicOutcome(entry.before),
  after: publicOutcome(entry.after),
});

/** The moves and the public numbers, never a hand or a limit. */
export const publicReplay = (match: MatchView): object => ({
  edition: EDITION,
  ...(match.story ? { story: match.story } : {}),
  ...(match.cards ? { cards: match.cards } : {}),
  c: match.c,
  limit: match.limit,
  turn: match.turn,
  log: match.log.map(publicEntry),
  signed: true,
  over: 'signed',
  rate: match.rate,
  term: match.term,
  count: match.count,
});
