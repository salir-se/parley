// Shared scores. The server checks every result before it is listed.
import type { MatchView, Side } from '../../engine';
import { d } from '../../i18n';
import { app } from './app';
import { Mode, PRACTICE_BOARD, PUZZLE_BOARD } from './modes';
import { postForJson } from './requests';
import { owner } from './storage';
import { isPublic } from './types';
import type { AppState, Game, PublicRecording, Recording } from './types';
import { watchRecording } from './watching';

export interface Standing {
  alias: string;
  scenario: number;
  mode: number;
  seat: Side;
  cards: number;
  split: number;
  points: number;
  badges: number;
  /** Set when others may watch the match. */
  watchid?: string | null;
  /** The match ID, only on the player's own results. */
  mine?: string | null;
}
export interface Standings {
  rows: Standing[];
  /** Every result this player has shared, listed or not. */
  mine: string[];
}

const askResults = <T>(action: string, data: object): Promise<T> =>
  postForJson<T>('/api/results', { a: action, ...data, owner }, { timeout: 10_000 });

export const readStandings = (board: number, onlyWithReplay: boolean): Promise<Standings> =>
  askResults('board', { mode: board, watchable: onlyWithReplay });
export const removeScore = (matchId: string): Promise<unknown> =>
  askResults('remove', { matchid: matchId });
export const hideReplay = (matchId: string): Promise<unknown> =>
  askResults('hide', { matchid: matchId });

const watchReplay = d({ en: 'Watch replay', sv: 'Se repris', ru: 'Смотреть повтор' });
export async function watchShared(id: string): Promise<void> {
  const dialog = { kind: 'loading', title: watchReplay, error: null } as const;
  app.set({ dialog });
  const isOpen = (): boolean => app.get().dialog === dialog;
  try {
    const { record } = await askResults<{ record: PublicRecording }>('watch', { id });
    if (isOpen()) {
      watchRecording(record);
    }
  } catch {
    if (isOpen()) {
      app.set({ dialog: { kind: 'lostReplay' } });
    }
  }
}

function boardOf({ s: match, practice, mode }: Recording): number {
  if (match.challenge) {
    return PUZZLE_BOARD;
  }
  return practice ? PRACTICE_BOARD : mode;
}
const matchIdOf = ({ id, mode, seat, s: match }: Recording): string | null | undefined =>
  mode === Mode.online ? match.matchid?.[seat] : id;

/** The server checks an online result against its room, or against the copy it saved itself. */
export function canShare({ game }: AppState, record: Recording | PublicRecording): boolean {
  if (isPublic(record) || !record.s.signed || !matchIdOf(record)) {
    return false;
  }
  return record.mode !== Mode.online || Boolean(record.verified) || record.id === game.id;
}

/** What the server needs to play a match again and see the same result. */
const replayProof = (match: MatchView): object => ({
  challenge: Boolean(match.challenge),
  cards: match.cards,
  opening: match.openingHands,
  event: match.surprise,
  limit: match.limit,
  c: match.c,
  moves: match.log.map(({ id, rx, after }, turn) => ({
    ...{ id, rx, rate: after.rate, term: after.term },
    rolls: match.rollTape?.[turn],
  })),
});
function proofOf(recording: Recording, game: Game): object {
  if (recording.mode !== Mode.online) {
    return replayProof(recording.s);
  }
  return game.id === recording.id ? { key: game.key, code: game.code } : {};
}

/** Shares a result and returns the leaderboard it is on. */
export async function shareScore(
  recording: Recording,
  alias: string,
  withReplay: boolean,
): Promise<number> {
  const board = boardOf(recording);
  await askResults('post', {
    share: withReplay,
    archiveId: recording.id,
    matchid: matchIdOf(recording),
    ...{ mode: board, alias, seat: recording.seat },
    ...proofOf(recording, app.get().game),
  });
  return board;
}

export const ALIAS_LENGTH = 22;
/** Names come from other players, so only harmless characters stay. */
export const safeAlias = (name: string): string =>
  name.replace(/[^\p{L}\p{N} _.-]/gu, '').slice(0, ALIAS_LENGTH);
export const isGoodAlias = (alias: string): boolean =>
  alias.length >= 2 && alias === safeAlias(alias);
