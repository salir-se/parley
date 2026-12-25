import { useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';

import { cx } from '#css';
import { actionRow, buttonLook, layoutRow } from '#recipes';
import { cap, cash } from '#engine';
import type { MatchView, Side } from '#engine';
import { BUYER } from '#engine/codes';
import { at } from '#engine';
import { useT } from '#i18n';
import { isWaitingForFriend, isWatching, openDialog, viewerOf } from '@/game/app';
import { openSetup, showHand } from '@/game/match';
import { Mode } from '@/game/modes';
import type { AppState, Game } from '@/game/types';
import { PersonArt } from '@/parts/Art';
import { Icon } from '@/parts/Icon';
import { animateBoard } from '@/parts/motion';
import * as titleRow from '@/parts/title-row.styles';
import { common, fullNames, modeNames, perYear, sideNames } from '@/texts/common';
import { storyTitle } from '@/texts/stories';
import { Board } from './Board';
import { Film, FilmTitle, LatestWords } from './Film';
import { Planner } from './Planner';
import { Result } from './Result';
import { text } from './MatchScreen.config';
import * as styles from './MatchScreen.styles';

function MatchTitle({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const { game, isHandHidden } = state;
  // Limits are secret, so they stay hidden along with the hand.
  const hidesLimits = isHandHidden || game.mode === Mode.watchAi;
  const match = game.s;
  const round = Math.min(cap(match), 1 + Math.floor(match.log.length / 2));
  return (
    <div data-part="title" className={cx(layoutRow({ isSpread: true }), titleRow.row)}>
      <div className={cx(layoutRow(), titleRow.names)}>
        <button
          data-act="brief"
          className={cx(buttonLook({ look: 'title' }), styles.storyButton)}
          aria-haspopup="dialog"
          onClick={() => openDialog({ kind: hidesLimits ? 'story' : 'limits' })}
        >
          <Icon name="case" size={18} />
          <strong className={styles.storyName}>{storyTitle(t, match.c)}</strong>
          <small className={styles.storyHint}>{t(common.story)}</small>
        </button>
        <span className={titleRow.detail}>{perYear(t, cash(match))}</span>
      </div>
      <b className={titleRow.middle}>
        {t(common.round)} {round} / {cap(match)}
      </b>
      <button
        data-act="setup"
        className={cx(buttonLook({ look: 'text' }), titleRow.button)}
        onClick={openSetup}
      >
        <Icon name="slider" size={16} />
        {t(at(modeNames, game.mode))}
        <Icon name="down" size={14} />
      </button>
    </div>
  );
}

function Lobby({ game }: { game: Game }): ReactElement {
  const { t } = useT();
  const [message, setMessage] = useState('');
  const { code = '', seat } = game;
  const link = `${location.origin}${location.pathname}#join=${code}`;
  // Without access to the clipboard, show the text so it can be copied by hand.
  const copy = async (copied: string): Promise<void> => {
    try {
      await navigator.clipboard.writeText(copied);
      setMessage(t(text.copied));
    } catch {
      setMessage(copied);
    }
  };
  return (
    <div className={styles.lobby}>
      <h2 className={styles.lobbyTitle}>{t(text.invite)}</h2>
      <p className={styles.lobbyText}>
        {t(text.yourSide)} · {t(sideNames[seat])}
      </p>
      <div className={styles.roomCode}>
        {code.slice(0, 5)} {code.slice(5)}
      </div>
      <div className={actionRow()}>
        <button
          data-act="copycode"
          className={buttonLook({ look: 'secondary' })}
          onClick={() => void copy(code)}
        >
          {t(text.copyCode)}
        </button>
        <button
          data-act="copylink"
          className={buttonLook({ look: 'primary' })}
          onClick={() => void copy(link)}
        >
          {t(text.copyLink)}
        </button>
      </div>
      <p id="copymsg" className={styles.lobbyText} role="status">
        {message}
      </p>
      <input
        data-part="invite-link"
        readOnly
        aria-label="URL"
        className={styles.link}
        value={link}
      />
      <p className={styles.lobbyText}>{t(text.sendLink)}</p>
    </div>
  );
}

/** Hides the next hand while the screen changes hands. */
function HandOver({ side }: { side: Side }): ReactElement {
  const { t } = useT();
  return (
    <div data-part="hand-over" className={styles.handOver}>
      <PersonArt side={side} className={styles.nextPlayer} />
      <h1 className={styles.nextName}>
        {t(sideNames[side])} · {fullNames[side]}
      </h1>
      <p>{t(text.passScreen)}</p>
      <button
        data-act="uncover"
        className={cx(buttonLook({ look: 'primary' }), styles.showCards)}
        onClick={showHand}
      >
        {t(text.showCards)}
      </button>
    </div>
  );
}

function Table({ state }: { state: AppState }): ReactElement {
  const { game, playback, isHandHidden, isPlanning } = state;
  const match = game.s;
  const isAiMatch = game.mode === Mode.watchAi;
  if (playback) {
    return <Film state={state} />;
  }
  if (match.over) {
    return (
      <>
        {isAiMatch && <LatestWords match={match} />}
        <Result state={state} />
      </>
    );
  }
  if (isWaitingForFriend(game)) {
    return <Lobby game={game} />;
  }
  const side = viewerOf(state, match);
  if (isHandHidden) {
    return <HandOver side={side} />;
  }
  if (isAiMatch) {
    return <Film state={state} />;
  }
  return isPlanning && match.turn === side ? <Planner state={state} /> : <Board state={state} />;
}

/** Changes when there is something new to look at, not every time a card is picked. */
function frameOf(state: AppState, match: MatchView): string {
  const view = (): string => {
    if (isWatching(state)) {
      return 'film';
    }
    if (state.isHandHidden) {
      return 'hidden';
    }
    return state.isPlanning ? 'plan' : 'turn';
  };
  return [state.game.id, match.log.length, view()].join(':');
}

export function MatchScreen({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const { playback, game, roomError, saveFailed } = state;
  const match = playback ? playback.record.s : game.s;
  const table = useRef<HTMLDivElement>(null);
  const frame = frameOf(state, match);
  const comesFromLeft = match.turn === BUYER;
  useEffect(() => {
    if (table.current) {
      animateBoard(table.current, comesFromLeft);
    }
  }, [frame, comesFromLeft]);

  return (
    <div ref={table}>
      {playback ? <FilmTitle playback={playback} /> : <MatchTitle state={state} />}
      {roomError && <p role="alert">{t(roomError)}</p>}
      {saveFailed && <p role="alert">{t(text.notSaved)}</p>}
      <Table state={state} />
    </div>
  );
}
