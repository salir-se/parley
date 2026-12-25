// Watching a match again, one turn at a time.
import { ACCEPT, achievements, aiMove, at, moveDeal, rescueDeal, scoreDeal } from '../../engine';
import { Kind, SELLER } from '../../engine/codes';
import { playNextAiMove } from './ai-match';
import { app, scrollToTop, shownRecord, tidyAddress } from './app';
import { Mode } from './modes';
import { isPublic } from './types';
import type { AppState, PublicRecording, Recording } from './types';

function watch(record: Recording | PublicRecording, pos = 0, fromArchive = false): void {
  app.set({
    playback: { record, pos, fromArchive },
    ...{ isPaused: false, isPlanning: false, dialog: null },
  });
}
export function watchAgain(): void {
  const state = app.get();
  watch(shownRecord(state), 0, state.playback?.fromArchive);
}
export function watchFrom(turn: number): void {
  const state = app.get();
  watch(shownRecord(state), turn, state.playback?.fromArchive);
  app.set({ isPaused: true });
}
export function watchRecording(record: Recording | PublicRecording, pos = 0): void {
  tidyAddress();
  watch(record, pos, !isPublic(record));
  scrollToTop();
}

/** A teaching example outside the rankings. Fixed "random" numbers make it the same every time. */
export function watchExample(): void {
  const fixed = (): number => 0.77;
  const LUCK_CARD = 50;
  let match = rescueDeal();
  match = moveDeal(match, { id: LUCK_CARD, rx: 2 }, fixed);
  match = moveDeal(match, aiMove(match, fixed), fixed);
  match = moveDeal(match, { id: at(at(match.secret[SELLER].hand, Kind.sign), 0), rx: 1 }, fixed);
  match = moveDeal(match, { id: ACCEPT, rx: -1 }, fixed);
  const { points, share } = scoreDeal(match);
  watchRecording({
    publicView: true,
    sample: true,
    mode: Mode.computer,
    ...{ points, split: share[SELLER], badges: achievements(match) },
    // A public replay contains no secrets, so the example has none either.
    s: { ...match, secret: [null, null], openingHands: null, rollTape: null, surprise: null },
  });
}

function movePlayback(state: AppState, pos: number): void {
  if (state.playback) {
    app.set({ playback: { ...state.playback, pos } });
  }
}
export function jumpTo(turn: number): void {
  movePlayback(app.get(), turn);
  app.set({ isPaused: true });
}
/** The next turn of a replay, or the next move of the computer. */
export function advance(): void {
  const state = app.get();
  if (state.playback) {
    movePlayback(state, state.playback.pos + 1);
    return;
  }
  void playNextAiMove();
}
export function stepForward(): void {
  app.set({ isPaused: true });
  advance();
}
export function togglePause(): void {
  app.set({ isPaused: !app.get().isPaused });
}
const SPEEDS = [0.5, 1, 2, 4];
export function changeSpeed(): void {
  const next = SPEEDS.indexOf(app.get().speed) + 1;
  app.set({ speed: SPEEDS[next] ?? at(SPEEDS, 0) });
}

/** Leads back to where the replay was opened from. */
export function leaveReplay(): void {
  const { playback } = app.get();
  if (!playback) {
    return;
  }
  app.set({ playback: null, isPaused: false });
  if (isPublic(playback.record)) {
    app.set({ dialog: { kind: 'scores', board: ALL_BOARDS } });
  } else if (playback.fromArchive) {
    app.set({ dialog: { kind: 'archive' } });
  }
}
/** The leaderboard of all modes together. */
export const ALL_BOARDS = -1;

const REPLAY_PAUSE = 5200;
const FIRST_AI_PAUSE = 900;
const AI_PAUSE = 6200;
const COMPUTER_PAUSE = 3000;
/** How long until the next turn plays by itself, or null when the player has to do something. */
export function pauseBeforeNextTurn({ playback, game, speed, ai }: AppState): number | null {
  if (playback) {
    return playback.pos < playback.record.s.log.length ? REPLAY_PAUSE / speed : null;
  }
  const { s: match, mode, seat, model } = game;
  if (match.over) {
    return null;
  }
  const canAsk = !model || (ai.grant !== '' && !ai.error);
  if (mode === Mode.watchAi && canAsk) {
    return (match.log.length > 0 ? AI_PAUSE : FIRST_AI_PAUSE) / speed;
  }
  return mode === Mode.computer && match.turn !== seat ? COMPUTER_PAUSE : null;
}
