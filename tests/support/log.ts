import { at, mission, moveDeal, WALK_AWAY, which } from '#engine';
import type { LogEntry, Side } from '#engine';

/** A talk in which these cards were played. Nobody replied with "I hear you", which some rules reward. */
export function logOf(plays: { side: Side; card: number }[]): LogEntry[] {
  const { before } = at(moveDeal(mission(0), { id: WALK_AWAY, rx: -1 }).log, 0);
  return plays.map(({ side, card }) => ({
    i: side,
    id: card,
    kind: which(card),
    rx: -1,
    event: 0,
    before,
    after: before,
  }));
}
