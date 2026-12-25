import './browser';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import type { MatchView, Side } from '../../src/engine';
import { app, createGame, emptyDraft } from '../../src/web/game/app';
import type { Mode } from '../../src/web/game/modes';
import type { AppState } from '../../src/web/game/types';
import { App } from '../../src/web/screens/App';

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
