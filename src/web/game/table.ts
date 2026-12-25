import { disconnectAi } from './ai-session';
import { app, emptyDraft, scrollToTop, tidyAddress } from './app';
import type { Game } from './types';

/** Puts a match on the table, instead of whatever was there. */
export function enterMatch(game: Game): void {
  disconnectAi();
  tidyAddress('#play');
  app.set({
    ...{ isAtMenu: false, hasMatch: true, game, draft: emptyDraft(game.s) },
    ...{ isHandHidden: false, isPlanning: false, plan: null, playback: null, isPaused: false },
    ...{ roomError: null, dialog: null },
  });
  scrollToTop();
}
