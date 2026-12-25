import { useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';

import { cap, cash } from '../../engine';
import type { MatchView, Side } from '../../engine';
import { BUYER } from '../../engine/codes';
import { at } from '../../engine';
import { d, useT } from '../../i18n';
import { isWaitingForFriend, isWatching, openDialog, viewerOf } from '../game/app';
import { openSetup, showHand } from '../game/match';
import { Mode } from '../game/modes';
import type { AppState, Game } from '../game/types';
import { PersonArt } from '../parts/Art';
import { Icon } from '../parts/Icon';
import { animateBoard } from '../parts/motion';
import { common, fullNames, modeNames, perYear, sideNames } from '../texts/common';
import { storyTitle } from '../texts/stories';
import { Board } from './Board';
import { Film, FilmTitle, LatestWords } from './Film';
import { Planner } from './Planner';
import { Result } from './Result';

const text = {
  invite: d({ en: 'Invite a friend', sv: 'Bjud in en vän', ru: 'Пригласить друга' }),
  yourSide: d({ en: 'Your side', sv: 'Din sida', ru: 'Ваша сторона' }),
  copyCode: d({ en: 'Copy code', sv: 'Kopiera kod', ru: 'Копировать код' }),
  copyLink: d({ en: 'Copy invite link', sv: 'Kopiera inbjudan', ru: 'Копировать ссылку' }),
  copied: d({ en: 'Copied', sv: 'Kopierat', ru: 'Скопировано' }),
  sendLink: d({
    en: 'Send this link to a friend and keep this tab open. The game starts when they join. The link works for 24 hours.',
    sv: 'Skicka länken till en vän och låt fliken vara öppen. Spelet börjar när din vän är med. Länken gäller i 24 timmar.',
    ru: 'Отправьте ссылку другу и не закрывайте вкладку. Игра начнётся, когда друг войдёт. Ссылка работает 24 часа.',
  }),
  passScreen: d({
    en: 'Pass the screen over. Your cards are hidden.',
    sv: 'Lämna över skärmen. Dina kort är dolda.',
    ru: 'Передайте экран. Ваши карты скрыты.',
  }),
  showCards: d({ en: 'Show my cards', sv: 'Visa mina kort', ru: 'Показать мои карты' }),
  notSaved: d({
    en: 'Replay could not be saved.',
    sv: 'Kunde inte spara reprisen.',
    ru: 'Не удалось сохранить повтор.',
  }),
};

function MatchTitle({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const { game, isHandHidden } = state;
  // Limits are secret, so they stay hidden along with the hand.
  const hidesLimits = isHandHidden || game.mode === Mode.watchAi;
  const match = game.s;
  const round = Math.min(cap(match), 1 + Math.floor(match.log.length / 2));
  return (
    <div className="dealTitle flex line">
      <div className="flex">
        <button
          data-act="brief"
          className="title caseLink"
          aria-haspopup="dialog"
          onClick={() => openDialog({ kind: hidesLimits ? 'story' : 'limits' })}
        >
          <Icon name="case" size={18} />
          <strong>{storyTitle(t, match.c)}</strong>
          <small>{t(common.story)}</small>
        </button>
        <span>{perYear(t, cash(match))}</span>
      </div>
      <b>
        {t(common.round)} {round} / {cap(match)}
      </b>
      <button data-act="setup" className="gold" onClick={openSetup}>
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
    <div className="lobby">
      <h2>{t(text.invite)}</h2>
      <p>
        {t(text.yourSide)} · {t(sideNames[seat])}
      </p>
      <div className="roomcode">
        {code.slice(0, 5)} {code.slice(5)}
      </div>
      <div className="actions flex">
        <button data-act="copycode" className="secondary" onClick={() => void copy(code)}>
          {t(text.copyCode)}
        </button>
        <button data-act="copylink" className="primary" onClick={() => void copy(link)}>
          {t(text.copyLink)}
        </button>
      </div>
      <p id="copymsg" role="status">
        {message}
      </p>
      <input readOnly aria-label="URL" className="url" value={link} />
      <p>{t(text.sendLink)}</p>
    </div>
  );
}

/** Hides the next hand while the screen changes hands. */
function HandOver({ side }: { side: Side }): ReactElement {
  const { t } = useT();
  return (
    <div className="handoff">
      <PersonArt side={side} />
      <h1>
        {t(sideNames[side])} · {fullNames[side]}
      </h1>
      <p>{t(text.passScreen)}</p>
      <button data-act="uncover" className="primary" onClick={showHand}>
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
    <div ref={table} className="bare">
      {playback ? <FilmTitle playback={playback} /> : <MatchTitle state={state} />}
      {roomError && <p role="alert">{t(roomError)}</p>}
      {saveFailed && <p role="alert">{t(text.notSaved)}</p>}
      <Table state={state} />
    </div>
  );
}
