// Watching: a replay, or two AIs playing.
import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';

import { ACCEPT, at, cash, otherSide, SIDES } from '../../engine';
import type { LogEntry, MatchView, Reaction } from '../../engine';
import { BUYER, Kind, Reply, SELLER } from '../../engine/codes';
import { d, useT } from '../../i18n';
import type { Text } from '../../i18n';
import { FREE_MODEL } from '../game/ai-match';
import { pauseAi } from '../game/ai-session';
import { openDialog, shownRecord } from '../game/app';
import { safeAlias } from '../game/leaderboard';
import { openSetup, replayFrom } from '../game/match';
import { isPublic } from '../game/types';
import type { AppState, Playback, PublicRecording } from '../game/types';
import {
  changeSpeed,
  jumpTo,
  leaveReplay,
  stepForward,
  togglePause,
  watchAgain,
} from '../game/watching';
import { CardArt, PersonArt, Portrait } from '../parts/Art';
import { Icon } from '../parts/Icon';
import { Ribbons, SplitBar } from '../parts/Ribbons';
import { effectLine } from '../texts/card-notes';
import {
  common,
  fullNames,
  money,
  paymentNames,
  perYear,
  plus,
  replyNames,
  riskNames,
  sideNames,
  trustNames,
} from '../texts/common';
import { cardName, lastMessage, messageAt, playedCards } from '../texts/dialogue';
import { endingOf, surpriseTexts } from '../texts/results';
import { storyTitle } from '../texts/stories';
import { effectAt, isTurningPoint, studyNote } from '../texts/study';
import { LuckNotes, Warning } from './Board';
import { Result } from './Result';

const text = {
  replay: d({ en: 'Replay', sv: 'Repris', ru: 'Повтор' }),
  computers: d({
    en: 'Computer against computer',
    sv: 'Dator mot dator',
    ru: 'Компьютер против компьютера',
  }),
  exit: d({ en: 'Exit', sv: 'Stäng', ru: 'Выйти' }),
  disconnect: d({ en: 'Disconnect', sv: 'Koppla från', ru: 'Отключить' }),
  back: d({ en: 'Back', sv: 'Tillbaka', ru: 'Назад' }),
  play: d({ en: 'Play', sv: 'Spela', ru: 'Пуск' }),
  pause: d({ en: 'Pause', sv: 'Paus', ru: 'Пауза' }),
  next: d({ en: 'Next', sv: 'Nästa', ru: 'Дальше' }),
  reconnect: d({
    en: 'Reconnect to continue.',
    sv: 'Anslut för att fortsätta.',
    ru: 'Подключитесь для продолжения.',
  }),
  replayFromHere: d({
    en: 'Replay from this turn',
    sv: 'Spela från detta drag',
    ru: 'Переиграть с этого хода',
  }),
  goldMarks: d({
    en: 'Gold marks turning points',
    sv: 'Guld markerar vändpunkter',
    ru: 'Золотым отмечены поворотные моменты',
  }),
  strategyNote: d({ en: 'Strategy note', sv: 'Strategitips', ru: 'Разбор хода' }),
  sameCard: d({
    en: 'Same card, different reactions. Changes shown before events.',
    sv: 'Samma kort, olika svar. Ändringar före händelser.',
    ru: 'Та же карта, разные реакции. Изменения до событий.',
  }),
  turningPoints: d({ en: 'Turning points', sv: 'Vändpunkter', ru: 'Поворотные моменты' }),
  backToLeaderboard: d({ en: 'Back to leaderboard', sv: 'Till topplistan', ru: 'К рейтингу' }),
  matchFilm: d({ en: 'Match film', sv: 'Matchfilm', ru: 'Запись игры' }),
};
export const exampleName = d({
  en: 'Luma · Guided replay',
  sv: 'Luma · Guidad repris',
  ru: 'Luma · Учебный разбор',
});
export const modelName = (model: string): Text => (model === FREE_MODEL ? common.freeAi : gptName);
const gptName = d({ en: 'GPT-5.4 mini', sv: 'GPT-5.4 mini', ru: 'GPT-5.4 mini' });

const publicTitle = ({ sample, alias = '' }: PublicRecording): Text | string =>
  sample ? exampleName : safeAlias(alias);
const ReplayOwner = ({ record }: { record: PublicRecording }): ReactElement => {
  const { t } = useT();
  const title = publicTitle(record);
  return <>{typeof title === 'string' ? title : t(title)}</>;
};

function Transport({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const { playback, game, ai, isPaused, speed } = state;
  const { model } = game;
  const title = (): Text => {
    if (playback) {
      return text.replay;
    }
    return model ? modelName(model) : text.computers;
  };
  const exit = (): ReactElement => {
    if (playback) {
      return (
        <button data-act="exitWatch" className="gold" onClick={leaveReplay}>
          {t(text.exit)}
        </button>
      );
    }
    return model ? (
      <button data-act="disconnect" className="gold" onClick={pauseAi}>
        {t(text.disconnect)}
      </button>
    ) : (
      <button data-act="setup" className="gold" onClick={openSetup}>
        {t(common.newGame)}
      </button>
    );
  };
  return (
    <div className="transport flex line">
      <b>{t(title())}</b>
      <div className="flex">
        {playback && (
          <button
            data-act="prev"
            aria-label={t(text.back)}
            disabled={playback.pos === 0}
            onClick={() => jumpTo(playback.pos - 1)}
          >
            ◀
          </button>
        )}
        <button data-act="pause" className="secondary" onClick={togglePause}>
          {t(isPaused ? text.play : text.pause)}
        </button>
        <button
          data-act="next"
          aria-label={t(text.next)}
          disabled={ai.isThinking}
          onClick={stepForward}
        >
          ▶
        </button>
        <button data-act="speed" onClick={changeSpeed}>
          {speed}×
        </button>
      </div>
      {exit()}
    </div>
  );
}

interface TurnProps {
  match: MatchView;
  turn: number;
}
function Explanation({ match, turn }: TurnProps): ReactElement {
  const { t } = useT();
  const entry = at(match.log, turn);
  const { i: side, id, rx, before, after, event } = entry;
  const effect = id < ACCEPT ? effectAt(match, turn, rx) : null;
  return (
    <div className="explain">
      {effect ? effectLine(t, side, effect, match.c) : t(endingOf(after.over))}
      {event > 0 && <p>{t(at(surpriseTexts, event))}</p>}
      <LuckNotes match={match} entry={entry} />
      <p>
        {SIDES.map((k) => (
          <span key={k}>
            {k > 0 && <br />}
            {t(riskNames[k])} {before.risk[k]} → {after.risk[k]} · {t(trustNames[k])}{' '}
            {before.trust[k]} → {after.trust[k]}
          </span>
        ))}
      </p>
    </div>
  );
}
function Frame({ match, turn }: TurnProps): ReactElement {
  const { t } = useT();
  const entry = at(match.log, turn);
  const { i: side, id, kind, after } = entry;
  return (
    <div className="stage step1 story">
      <div className="actor land">
        <PersonArt side={side} />
        <h2>{fullNames[side]}</h2>
        {t(sideNames[side])}
      </div>
      <div className="focus">
        <div className="kicker">
          {turn + 1} · {playedCards(t, entry)}
        </div>
        <blockquote>“{messageAt(t, match, turn)}”</blockquote>
        <Explanation match={match} turn={turn} />
      </div>
      <div className="card">
        <CardArt side={side} card={id} fallback={Math.min(kind, Kind.sign)} />
        <div className="paper">
          <strong>{cardName(t, side, id)}</strong>
          <span>{money(t, cash(match, after.rate))}</span>
        </div>
      </div>
    </div>
  );
}

/** Who spoke last. Before the first turn that is the buyer. */
export function LatestWords({ match }: { match: MatchView }): ReactElement {
  const { t } = useT();
  const latest = match.log.at(-1);
  const side = latest?.i ?? BUYER;
  return (
    <div className="talk flex">
      <Portrait side={side} />
      <div>
        <div className="identity">
          <b>{fullNames[side]}</b> · {t(sideNames[side])}
        </div>
        <blockquote>“{lastMessage(t, match)}”</blockquote>
        <div className="tag">
          <Icon name="chat" size={16} />
          {latest ? playedCards(t, latest) : t(common.firstWords)}
        </div>
      </div>
    </div>
  );
}

const REPLIES: readonly Reaction[] = [Reply.pushBack, Reply.listen, Reply.playSafe];
/** What the same card would have done after each of the three replies. */
function Alternatives({ match, turn }: TurnProps): ReactElement {
  const { t } = useT();
  const { i: side, rx: chosen } = at(match.log, turn);
  return (
    <div>
      <div className="alternatives">
        {REPLIES.map((reply, k) => {
          const effect = effectAt(match, turn, reply);
          const isChosen = reply === chosen;
          return (
            <div key={reply} className={`alt ${isChosen ? 'chosen' : ''}`}>
              <b>
                {isChosen && '✓ '}
                {t(at(replyNames, k))}
              </b>
              <small>
                {t(riskNames[side])} {plus(effect?.mine ?? 0)}
              </small>
              <small>
                {t(sideNames[otherSide(side)])} · {t(common.trust)} {plus(effect?.trust ?? 0)}
              </small>
            </div>
          );
        })}
      </div>
      <small>{t(text.sameCard)}</small>
    </div>
  );
}
function StudyStrip({ match, turn }: TurnProps): ReactElement {
  const { t } = useT();
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const step = rail.current?.querySelector<HTMLElement>('[aria-pressed=true]');
    if (rail.current && step) {
      const { offsetLeft, clientWidth } = rail.current;
      rail.current.scrollLeft = step.offsetLeft - offsetLeft - (clientWidth - step.clientWidth) / 2;
    }
  }, [turn]);

  const entry = at(match.log, turn);
  return (
    <section className="studyStrip">
      <div className="flex line">
        <b>
          {t(common.turn)} {turn + 1} / {match.log.length}
        </b>
        <span>{t(text.goldMarks)}</span>
      </div>
      <div ref={rail} className="filmRail">
        {match.log.map((step, k) => (
          <button
            key={k}
            data-act="filmJump"
            data-n={k}
            className={`filmStep${isTurningPoint(step) ? ' landmark' : ''}`}
            aria-pressed={k === turn}
            onClick={() => jumpTo(k)}
          >
            <small>
              {String(k + 1).padStart(2, '0')} · {t(sideNames[step.i])}
            </small>
            <b>{cardName(t, step.i, step.id)}</b>
          </button>
        ))}
      </div>
      <div className="studyInsight">
        <div>
          <div className="kicker">
            <Icon name="coach" size={17} />
            {t(text.strategyNote)}
          </div>
          <p>{studyNote(t, match, entry)}</p>
        </div>
        {entry.rx >= 0 && <Alternatives match={match} turn={turn} />}
      </div>
    </section>
  );
}

function ReplayEnd({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  return (
    <>
      <div className="actions flex">
        <button data-act="exitWatch" className="secondary" onClick={leaveReplay}>
          {t(common.backToGame)}
        </button>
        <button data-act="fromStart" className="primary" onClick={watchAgain}>
          {t(text.replay)}
        </button>
      </div>
      {shownRecord(state).s.over && <Result state={state} />}
    </>
  );
}
function PublicEnd({ record }: { record: PublicRecording }): ReactElement {
  const { t } = useT();
  const { s: match, split, points, badges, sample } = record;
  return (
    <div className="summary">
      <div className="kicker">
        <ReplayOwner record={record} />
      </div>
      <h1>
        {t(endingOf('signed'))} · {points}/100
      </h1>
      <div className="flex line">
        <b>
          {t(sideNames[SELLER])} {split}%
        </b>
        <b>
          {t(sideNames[BUYER])} {100 - split}%
        </b>
      </div>
      <SplitBar sellerShare={split} />
      <Ribbons badges={badges} />
      <p>
        {perYear(t, cash(match))} · {t(at(paymentNames, match.term))}
      </p>
      <div className="actions flex">
        <button data-act="exitWatch" className="primary" onClick={leaveReplay}>
          {t(text.backToLeaderboard)}
        </button>
        <button data-act="fromStart" className="secondary" onClick={watchAgain}>
          <Icon name="restart" size={16} />
          {t(common.watchReplay)}
        </button>
        {sample && (
          <button
            data-act="challenge"
            className="gold"
            onClick={() => openDialog({ kind: 'puzzle' })}
          >
            {t(common.puzzle)}
          </button>
        )}
      </div>
      <h2>{t(text.turningPoints)}</h2>
      {match.log.map(
        (entry: LogEntry, k) =>
          isTurningPoint(entry) && (
            <button
              key={k}
              data-act="filmJump"
              data-n={k}
              className="option"
              onClick={() => jumpTo(k)}
            >
              <span>
                <b>
                  {k + 1} · {cardName(t, entry.i, entry.id)}
                </b>
                <small>{studyNote(t, match, entry)}</small>
              </span>
              <Icon name="play" size={16} />
            </button>
          ),
      )}
    </div>
  );
}

function ReconnectNote({ error }: { error: Text | null }): ReactElement {
  const { t } = useT();
  return (
    <Warning>
      {t(error ?? text.reconnect)}{' '}
      <button
        data-act="resumeKey"
        className="gold"
        onClick={() => openDialog({ kind: 'ai', isResuming: true })}
      >
        {t(common.connect)}
      </button>
    </Warning>
  );
}

export function FilmTitle({ playback }: { playback: Playback }): ReactElement {
  const { t } = useT();
  const { record, pos, fromArchive } = playback;
  const match = record.s;
  const isShared = isPublic(record);
  const wayOut = fromArchive ? common.pastGames : common.backToGame;
  // The last screen of a public replay has its own way out.
  const hasOwnExit = isShared && pos >= match.log.length;
  return (
    <div className="dealTitle flex line">
      <div className="flex">
        <b>{isShared ? <ReplayOwner record={record} /> : t(text.matchFilm)}</b>
        <span>{storyTitle(t, match.c)}</span>
      </div>
      <b>{perYear(t, cash(match, match.log[pos]?.after.rate ?? match.rate))}</b>
      {!hasOwnExit && (
        <button data-act="exitWatch" className="gold" onClick={leaveReplay}>
          {t(isShared ? text.backToLeaderboard : wayOut)}
        </button>
      )}
    </div>
  );
}

export function Film({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const { playback, game, ai } = state;
  const record = shownRecord(state);
  const match = record.s;
  const turn = playback ? playback.pos : match.log.length - 1;
  if (playback && turn >= match.log.length) {
    return isPublic(record) ? <PublicEnd record={record} /> : <ReplayEnd state={state} />;
  }
  const isLiveModel = !playback && game.model !== undefined;
  const hasTurn = turn >= 0;
  return (
    <>
      <Transport state={state} />
      {isLiveModel && (ai.error || !ai.grant) && <ReconnectNote error={ai.error} />}
      {hasTurn ? <Frame key={turn} match={match} turn={turn} /> : <LatestWords match={match} />}
      {playback && <StudyStrip match={match} turn={turn} />}
      {playback && match.over && match.openingHands && (
        <div className="actions flex">
          <button
            data-act="retryMove"
            data-n={turn}
            className="secondary"
            onClick={() => replayFrom(turn)}
          >
            <Icon name="restart" size={16} />
            {t(text.replayFromHere)}
          </button>
        </div>
      )}
      {ai.isThinking && game.model && (
        <div className="waitingMove">{t(modelName(game.model))} …</div>
      )}
    </>
  );
}
