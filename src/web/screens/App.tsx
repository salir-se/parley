import { useEffect, useSyncExternalStore } from 'react';
import type { ReactElement } from 'react';

import { d, useT } from '../../i18n';
import type { Language } from '../../i18n';
import { DialogHost } from '../dialogs/DialogHost';
import { isAtMenu, isWatching, mustReadStory } from '../game/app';
import { Mode } from '../game/modes';
import { syncRoom } from '../game/room';
import type { AppState } from '../game/types';
import { advance, pauseBeforeNextTurn } from '../game/watching';
import { useApp } from '../parts/use-app';
import { pageTitle } from '../texts/common';
import { lastMessage } from '../texts/dialogue';
import { Header } from './Header';
import { HomeScreen } from './HomeScreen';
import { MatchScreen } from './MatchScreen';
import { StoryScreen } from './StoryScreen';

const text = {
  neededHelp: d({
    en: 'The AI got tongue-tied, so the computer picked this move.',
    sv: 'AI:n tappade tråden, så datorn valde det här draget.',
    ru: 'ИИ запнулся, и этот ход выбрал компьютер.',
  }),
};

function watchVisibility(onChange: () => void): () => void {
  document.addEventListener('visibilitychange', onChange);
  return () => document.removeEventListener('visibilitychange', onChange);
}
const useIsHidden = (): boolean =>
  useSyncExternalStore(
    watchVisibility,
    () => document.hidden,
    () => false,
  );

/** Plays the computer's turns and the turns of a replay, unless something else needs attention. */
function useAutoplay(state: AppState, isHidden: boolean): void {
  const { dialog, isPaused, ai, game, playback } = state;
  const isResting =
    isAtMenu(state) ||
    mustReadStory(state) ||
    dialog !== null ||
    isHidden ||
    isPaused ||
    ai.isThinking;
  const pause = isResting ? null : pauseBeforeNextTurn(state);
  const turn = playback ? playback.pos : game.s.log.length;
  useEffect(() => {
    if (pause === null) {
      return undefined;
    }
    const timer = setTimeout(advance, pause);
    return () => clearTimeout(timer);
  }, [pause, turn, game.id]);
}

const SYNC_PAUSE = 2300;
const HIDDEN_SYNC_PAUSE = 10_000;
/** Asks the room for news as long as the online match goes on. */
function useRoomNews({ game }: AppState, isHidden: boolean): void {
  const isLive = game.mode === Mode.online && !game.s.over;
  useEffect(() => {
    if (!isLive) {
      return undefined;
    }
    let timer: ReturnType<typeof setTimeout>;
    const wait = (): void => {
      timer = setTimeout(
        () => void syncRoom().then(wait),
        isHidden ? HIDDEN_SYNC_PAUSE : SYNC_PAUSE,
      );
    };
    wait();
    return () => clearTimeout(timer);
  }, [isLive, isHidden, game.id]);
}

/**
 * The text under the start screen comes with the page, for people and search engines, so it is
 * not drawn by React. Another language is fetched from the server.
 */
function useAboutText(language: Language, isShown: boolean): void {
  useEffect(() => {
    const about = document.querySelector<HTMLElement>('#about');
    if (!about) {
      return undefined;
    }
    about.dataset['on'] = '1';
    // Never show it in the wrong language while the right one is on its way.
    about.hidden = !isShown || about.lang !== language;
    if (!isShown || about.lang === language) {
      return undefined;
    }
    const request = new AbortController();
    const load = async (): Promise<void> => {
      const response = await fetch(`/about/${language}`, { signal: request.signal });
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      const next = page.querySelector<HTMLElement>('#about');
      if (next?.lang === language) {
        about.lang = language;
        about.innerHTML = next.innerHTML;
        about.hidden = false;
      }
    };
    load().catch(() => {
      // The text stays hidden. The game itself needs nothing from it.
    });
    return () => request.abort();
  }, [language, isShown]);
}

function usePageLanguage(language: Language, title: string): void {
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = title;
  }, [language, title]);
}

function Screen({ state }: { state: AppState }): ReactElement {
  const { game, hasMatch } = state;
  if (isAtMenu(state)) {
    return <HomeScreen resumable={hasMatch && !game.s.over ? game.s.c : null} />;
  }
  return mustReadStory(state) ? <StoryScreen game={game} /> : <MatchScreen state={state} />;
}

/** Reads out what the other side just said, for people who don't see the board. */
function Announcement({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const words = (): string => {
    if (state.ai.neededHelp) {
      return t(text.neededHelp);
    }
    const isOnBoard =
      !isAtMenu(state) && !mustReadStory(state) && !isWatching(state) && !state.isHandHidden;
    return isOnBoard ? lastMessage(t, state.game.s) : '';
  };
  return (
    <div className="sr" id="announce" role="status">
      {words()}
    </div>
  );
}

export function App(): ReactElement {
  const state = useApp();
  const { t, language } = useT();
  const isHidden = useIsHidden();
  usePageLanguage(language, t(pageTitle));
  useAboutText(language, isAtMenu(state));
  useAutoplay(state, isHidden);
  useRoomNews(state, isHidden);
  return (
    <>
      <Header state={state} />
      <main className="wrap" id="app">
        <Screen state={state} />
      </main>
      <DialogHost state={state} />
      <Announcement state={state} />
    </>
  );
}
