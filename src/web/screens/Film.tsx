// Watching: a replay, or two AIs playing.
import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';

import { cx } from '#css';
import {
  actionRow,
  buttonLook,
  cardFrame,
  cardPaper,
  kickerText,
  layoutRow,
  optionButton,
} from '#recipes';
import { ACCEPT, at, cash, otherSide, SIDES } from '#engine';
import type { LogEntry, MatchView, Reaction } from '#engine';
import { BUYER, Kind, SELLER } from '#engine/codes';
import { useT } from '#i18n';
import type { Text } from '#i18n';
import { FREE_MODEL } from '@/game/ai-match';
import { pauseAi } from '@/game/ai-session';
import { openDialog, shownRecord } from '@/game/app';
import { safeAlias } from '@/game/leaderboard';
import { openSetup, replayFrom } from '@/game/match';
import { isPublic } from '@/game/types';
import type { AppState, Playback, PublicRecording } from '@/game/types';
import {
  changeSpeed,
  jumpTo,
  leaveReplay,
  stepForward,
  togglePause,
  watchAgain,
} from '@/game/watching';
import { CardArt, PersonArt, Portrait } from '@/parts/Art';
import { Icon } from '@/parts/Icon';
import { Ribbons, SplitBar } from '@/parts/Ribbons';
import * as titleRow from '@/parts/title-row.styles';
import { effectLine } from '@/texts/card-notes';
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
} from '@/texts/common';
import { cardName, lastMessage, messageAt, playedCards } from '@/texts/dialogue';
import { endingOf, surpriseTexts } from '@/texts/results';
import { storyTitle } from '@/texts/stories';
import { effectAt, isTurningPoint, studyNote } from '@/texts/study';
import { LuckNotes, Warning } from './Board';
import { Result } from './Result';
import { text, exampleName, gptName, REPLIES } from './Film.config';
import * as styles from './Film.styles';
import * as boardStyles from './Board.styles';
import * as resultStyles from './Result.styles';

export const modelName = (model: string): Text => (model === FREE_MODEL ? common.freeAi : gptName);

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
        <button
          data-act="exitWatch"
          className={cx(buttonLook({ look: 'text' }), styles.exitButton)}
          onClick={leaveReplay}
        >
          {t(text.exit)}
        </button>
      );
    }
    return model ? (
      <button
        data-act="disconnect"
        className={cx(buttonLook({ look: 'text' }), styles.exitButton)}
        onClick={pauseAi}
      >
        {t(text.disconnect)}
      </button>
    ) : (
      <button
        data-act="setup"
        className={cx(buttonLook({ look: 'text' }), styles.exitButton)}
        onClick={openSetup}
      >
        {t(common.newGame)}
      </button>
    );
  };
  return (
    <div className={cx(layoutRow({ isSpread: true }), styles.transport)}>
      <b className={styles.transportTitle}>{t(title())}</b>
      <div className={cx(layoutRow(), styles.transportButtons)}>
        {playback && (
          <button
            data-act="prev"
            className={styles.transportButton}
            aria-label={t(text.back)}
            disabled={playback.pos === 0}
            onClick={() => jumpTo(playback.pos - 1)}
          >
            ◀
          </button>
        )}
        <button
          data-act="pause"
          className={cx(buttonLook({ look: 'secondary' }), styles.pauseButton)}
          onClick={togglePause}
        >
          {t(isPaused ? text.play : text.pause)}
        </button>
        <button
          data-act="next"
          className={styles.transportButton}
          aria-label={t(text.next)}
          disabled={ai.isThinking}
          onClick={stepForward}
        >
          ▶
        </button>
        <button data-act="speed" className={styles.transportButton} onClick={changeSpeed}>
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
    <div className={styles.explanation}>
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
function Frame({ match, turn, isReplay }: TurnProps & { isReplay: boolean }): ReactElement {
  const { t } = useT();
  const entry = at(match.log, turn);
  const { i: side, id, kind, after } = entry;
  return (
    <div className={styles.stage({ isReplay })}>
      <div className={styles.actor}>
        <PersonArt side={side} className={styles.actorPicture} />
        <h2 className={styles.actorName}>{fullNames[side]}</h2>
        {t(sideNames[side])}
      </div>
      <div className={styles.focus({ isReplay })}>
        <div className={cx(kickerText(), styles.played)}>
          {turn + 1} · {playedCards(t, entry)}
        </div>
        <blockquote className={styles.words}>“{messageAt(t, match, turn)}”</blockquote>
        <Explanation match={match} turn={turn} />
      </div>
      <div className={cx(cardFrame(), styles.card({ isReplay }))}>
        <CardArt side={side} card={id} fallback={Math.min(kind, Kind.sign)} />
        <div className={cx(cardPaper(), styles.paper)}>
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
    <div className={cx(layoutRow(), styles.talk)}>
      <Portrait side={side} className={styles.talkPicture} />
      <div>
        <div className={styles.identity}>
          <b className={styles.speaker}>{fullNames[side]}</b> · {t(sideNames[side])}
        </div>
        <blockquote className={styles.talkWords}>“{lastMessage(t, match)}”</blockquote>
        <div className={styles.tag}>
          <Icon name="chat" size={16} />
          {latest ? playedCards(t, latest) : t(common.firstWords)}
        </div>
      </div>
    </div>
  );
}

interface AlternativeProps {
  match: MatchView;
  turn: number;
  reply: Reaction;
}
function Alternative({ match, turn, reply }: AlternativeProps): ReactElement {
  const { t } = useT();
  const { i: side, rx: chosen } = at(match.log, turn);
  const effect = effectAt(match, turn, reply);
  const isChosen = reply === chosen;
  return (
    <div className={styles.alternative({ isChosen })}>
      <b className={styles.alternativeName}>
        {isChosen && '✓ '}
        {t(at(replyNames, reply))}
      </b>
      <small className={styles.alternativeEffect}>
        {t(riskNames[side])} {plus(effect?.mine ?? 0)}
      </small>
      <small className={styles.alternativeEffect}>
        {t(sideNames[otherSide(side)])} · {t(common.trust)} {plus(effect?.trust ?? 0)}
      </small>
    </div>
  );
}

/** What the same card would have done after each of the three replies. */
function Alternatives({ match, turn }: TurnProps): ReactElement {
  const { t } = useT();
  return (
    <div>
      <div className={styles.alternatives}>
        {REPLIES.map((reply) => (
          <Alternative key={reply} match={match} turn={turn} reply={reply} />
        ))}
      </div>
      <small className={styles.alternativesNote}>{t(text.sameCard)}</small>
    </div>
  );
}
interface FilmStepProps {
  entry: LogEntry;
  turn: number;
  isOpen: boolean;
}
function FilmStep({ entry, turn, isOpen }: FilmStepProps): ReactElement {
  const { t } = useT();
  return (
    <button
      data-act="filmJump"
      data-n={turn}
      className={styles.step({ isTurningPoint: isTurningPoint(entry) })}
      aria-pressed={isOpen}
      onClick={() => jumpTo(turn)}
    >
      <small className={styles.stepNumber}>
        {String(turn + 1).padStart(2, '0')} · {t(sideNames[entry.i])}
      </small>
      <b>{cardName(t, entry.i, entry.id)}</b>
    </button>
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
    <section className={styles.strip}>
      <div className={cx(layoutRow({ isSpread: true }), styles.stripTop)}>
        <b className={styles.stripTurn}>
          {t(common.turn)} {turn + 1} / {match.log.length}
        </b>
        <span className={styles.stripHint}>{t(text.goldMarks)}</span>
      </div>
      <div ref={rail} className={styles.rail}>
        {match.log.map((step, k) => (
          <FilmStep key={k} entry={step} turn={k} isOpen={k === turn} />
        ))}
      </div>
      <div className={styles.insight}>
        <div>
          <div className={kickerText()}>
            <Icon name="coach" size={17} />
            {t(text.strategyNote)}
          </div>
          <p className={styles.insightWords}>{studyNote(t, match, entry)}</p>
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
      <div className={actionRow()}>
        <button
          data-act="exitWatch"
          className={buttonLook({ look: 'secondary' })}
          onClick={leaveReplay}
        >
          {t(common.backToGame)}
        </button>
        <button
          data-act="fromStart"
          className={buttonLook({ look: 'primary' })}
          onClick={watchAgain}
        >
          {t(text.replay)}
        </button>
      </div>
      {shownRecord(state).s.over && <Result state={state} />}
    </>
  );
}
interface TurningPointProps {
  match: MatchView;
  entry: LogEntry;
  turn: number;
}
function TurningPoint({ match, entry, turn }: TurningPointProps): ReactElement {
  const { t } = useT();
  return (
    <button
      data-act="filmJump"
      data-n={turn}
      className={optionButton()}
      onClick={() => jumpTo(turn)}
    >
      <span>
        <b>
          {turn + 1} · {cardName(t, entry.i, entry.id)}
        </b>
        <small>{studyNote(t, match, entry)}</small>
      </span>
      <Icon name="play" size={16} />
    </button>
  );
}
function PublicEnd({ record }: { record: PublicRecording }): ReactElement {
  const { t } = useT();
  const { s: match, split, points, badges, sample } = record;
  return (
    <div data-part="summary" className={resultStyles.summary}>
      <div className={kickerText()}>
        <ReplayOwner record={record} />
      </div>
      <h1 className={resultStyles.title}>
        {t(endingOf('signed'))} · {points}/100
      </h1>
      <div className={cx(layoutRow({ isSpread: true }), resultStyles.shares)}>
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
      <div className={actionRow()}>
        <button
          data-act="exitWatch"
          className={buttonLook({ look: 'primary' })}
          onClick={leaveReplay}
        >
          {t(text.backToLeaderboard)}
        </button>
        <button
          data-act="fromStart"
          className={buttonLook({ look: 'secondary' })}
          onClick={watchAgain}
        >
          <Icon name="restart" size={16} />
          {t(common.watchReplay)}
        </button>
        {sample && (
          <button
            data-act="challenge"
            className={buttonLook({ look: 'text' })}
            onClick={() => openDialog({ kind: 'puzzle' })}
          >
            {t(common.puzzle)}
          </button>
        )}
      </div>
      <h2>{t(text.turningPoints)}</h2>
      {match.log.map(
        (entry, k) =>
          isTurningPoint(entry) && <TurningPoint key={k} match={match} entry={entry} turn={k} />,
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
        className={buttonLook({ look: 'text' })}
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
    <div data-part="title" className={cx(layoutRow({ isSpread: true }), titleRow.row)}>
      <div className={cx(layoutRow(), titleRow.names)}>
        <b>{isShared ? <ReplayOwner record={record} /> : t(text.matchFilm)}</b>
        <span className={titleRow.detail}>{storyTitle(t, match.c)}</span>
      </div>
      <b className={titleRow.middle}>
        {perYear(t, cash(match, match.log[pos]?.after.rate ?? match.rate))}
      </b>
      {!hasOwnExit && (
        <button
          data-act="exitWatch"
          className={cx(buttonLook({ look: 'text' }), titleRow.button)}
          onClick={leaveReplay}
        >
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
      {hasTurn ? (
        <Frame key={turn} match={match} turn={turn} isReplay={Boolean(playback)} />
      ) : (
        <LatestWords match={match} />
      )}
      {playback && <StudyStrip match={match} turn={turn} />}
      {playback && match.over && match.openingHands && (
        <div className={actionRow()}>
          <button
            data-act="retryMove"
            data-n={turn}
            className={buttonLook({ look: 'secondary' })}
            onClick={() => replayFrom(turn)}
          >
            <Icon name="restart" size={16} />
            {t(text.replayFromHere)}
          </button>
        </div>
      )}
      {ai.isThinking && game.model && (
        <div data-part="waiting" className={boardStyles.waiting}>
          {t(modelName(game.model))} …
        </div>
      )}
    </>
  );
}
