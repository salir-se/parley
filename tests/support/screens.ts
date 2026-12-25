import './browser';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import type { MatchView, Side } from '#engine';
import { app, createGame, emptyDraft } from '@/game/app';
import type { Mode } from '@/game/modes';
import type { AppState } from '@/game/types';
import { App } from '@/screens/App';

/** Everything on the page, with its quotes as the player reads them. */
export const drawPage = (): string =>
  renderToStaticMarkup(createElement(App)).replaceAll('&#x27;', "'").replaceAll('&quot;', '"');

const start = app.get();
/** Forgets everything the last test did. */
export const resetApp = (): void => app.set(start);

interface OpenMatch extends Partial<AppState> {
  match: MatchView;
  mode: Mode;
  side?: Side;
  showBrief?: boolean;
}
/** Puts this match on the table. */
export function openMatch({ match, mode, side = 0, showBrief = false, ...rest }: OpenMatch): void {
  app.set({
    ...{
      dialog: null,
      isAtMenu: false,
      hasMatch: true,
      isHandHidden: false,
      draft: emptyDraft(match),
    },
    game: createGame({ mode, seat: side, joined: true, showBrief, s: match }),
    ...rest,
  });
}
