// The leaderboard, the player's awards and sharing a score.
import { useCallback, useEffect, useState } from 'react';
import type { ReactElement } from 'react';

import { cx } from '#css';
import { actionRow, buttonLook, optionButton } from '#recipes';
import { achievements, at, scoreDeal } from '#engine';
import { BUYER, SELLER } from '#engine/codes';
import { useT } from '#i18n';
import type { Text } from '#i18n';
import { track } from '@/analytics/analytics';
import { openDialog, shownRecord } from '@/game/app';
import {
  ALIAS_LENGTH,
  hideReplay,
  isGoodAlias,
  readStandings,
  removeScore,
  safeAlias,
  shareScore,
  watchShared,
} from '@/game/leaderboard';
import type { Standing, Standings } from '@/game/leaderboard';
import { allGames, library, openRecording, refreshLibrary } from '@/game/library';
import type { GameSummary } from '@/game/library';
import { hasOwnSeat, MODES } from '@/game/modes';
import { readAlias, saveAlias } from '@/game/storage';
import { isPublic } from '@/game/types';
import type { AppState } from '@/game/types';
import { ALL_BOARDS, watchExample } from '@/game/watching';
import { Icon, Trophy } from '@/parts/Icon';
import { Ribbons } from '@/parts/Ribbons';
import { useStore } from '@/parts/use-app';
import { exampleName } from '@/screens/Film.config';
import { awardNames, awardTexts, hasAward } from '@/texts/awards';
import { common, sideNames } from '@/texts/common';
import { storyTitle } from '@/texts/stories';
import { Frame } from './Frame';
import { text, boardNames, PODIUM } from './ScoreDialogs.config';
import * as styles from './ScoreDialogs.styles';

const winsOf = (games: readonly GameSummary[]): GameSummary[] =>
  games.filter(({ points }) => points !== null).sort((a, b) => (b.points ?? 0) - (a.points ?? 0));
const allBadges = (wins: readonly GameSummary[]): number =>
  wins.reduce((badges, win) => badges | (win.badges ?? 0), 0);
const useWins = (): GameSummary[] => winsOf(allGames(useStore(library).entries));

function MyStats({ wins }: { wins: readonly GameSummary[] }): ReactElement {
  const { t } = useT();
  const [best] = wins;
  const badges = allBadges(wins);
  const earned = awardNames.filter((_, award) => hasAward(badges, award)).length;
  return (
    <div className={styles.stats}>
      <b className={styles.best}>
        <Trophy /> {t(text.yourBest)} {best ? `${best.points ?? 0}/100` : '—'}
      </b>
      <span>
        {t(text.wins)} · {wins.length}
      </span>
      <button
        data-act="medals"
        className={buttonLook({ look: 'text' })}
        onClick={() => openDialog({ kind: 'medals' })}
      >
        <Icon name="star" size={15} />
        {earned}/{awardNames.length}
      </button>
    </div>
  );
}

const isSeated = (mode: number): boolean =>
  MODES.some((known) => known === mode && hasOwnSeat(known));
interface StandingRowProps {
  row: Standing;
  rank: number;
  onRemove: (matchId: string) => void;
  onHide: (matchId: string) => void;
}
function StandingRow({ row, rank, onRemove, onHide }: StandingRowProps): ReactElement {
  const { t } = useT();
  const { alias, scenario, mode, seat, cards, split, badges, points, watchid, mine } = row;
  return (
    <article className={styles.row}>
      <div className={styles.rank}>
        {rank <= PODIUM && <Trophy />}
        {rank}
      </div>
      <div className={styles.about}>
        <b>{safeAlias(alias)}</b> · {storyTitle(t, scenario)}
        <small className={styles.details}>
          {t(at(boardNames, mode))}
          {isSeated(mode) && ` · ${t(sideNames[seat])}`} · {cards} {t(text.cards)} ·{' '}
          {t(sideNames[SELLER])} {split}% / {t(sideNames[BUYER])} {100 - split}%
        </small>
        <Ribbons badges={badges} />
        {watchid && (
          <div className={styles.replayActions}>
            <button
              data-act="viewPublic"
              className={cx(buttonLook({ look: 'text' }), styles.watchButton)}
              onClick={() => void watchShared(watchid)}
            >
              <Icon name="play" size={14} />
              {t(common.watchReplay)}
            </button>
            {mine && (
              <button
                data-act="hideFilm"
                className={cx(buttonLook({ look: 'text' }), styles.withdrawButton)}
                onClick={() => onHide(mine)}
              >
                {t(text.withdraw)}
              </button>
            )}
          </div>
        )}
      </div>
      <div className={styles.score}>
        {points}
        <small className={styles.outOf}>/100</small>
        {mine && (
          <button
            data-act="unpost"
            className={cx(buttonLook({ look: 'text' }), styles.removeButton)}
            onClick={() => onRemove(mine)}
          >
            {t(text.remove)}
          </button>
        )}
      </div>
    </article>
  );
}

interface StandingsState {
  standings: Standings | null;
  hasFailed: boolean;
  /** Changes one of the player's own results and reads the list again. */
  change: (action: Promise<unknown>) => void;
}
function useStandings(board: number, onlyWithReplay: boolean): StandingsState {
  const [standings, setStandings] = useState<Standings | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let isCurrent = true;
    const show = (rows: Standings | null): void => {
      if (isCurrent) {
        setStandings(rows);
        setHasFailed(rows === null);
      }
    };
    readStandings(board, onlyWithReplay).then(show, () => show(null));
    return () => {
      isCurrent = false;
    };
  }, [board, onlyWithReplay, version]);
  const change = useCallback((action: Promise<unknown>) => {
    action.then(
      () => setVersion((last) => last + 1),
      () => setHasFailed(true),
    );
  }, []);
  return { standings, hasFailed, change };
}

function NoScores({ onlyWithReplay }: { onlyWithReplay: boolean }): ReactElement {
  const { t } = useT();
  return (
    <div className={styles.empty}>
      <Trophy />
      <h3 className={styles.emptyTitle}>{t(onlyWithReplay ? text.noReplays : text.firstPlace)}</h3>
      <p>{t(text.howToShare)}</p>
    </div>
  );
}
interface BoardChoice {
  board: number;
  onlyWithReplay: boolean;
}
function StandingsList({ board, onlyWithReplay }: BoardChoice): ReactElement {
  const { t } = useT();
  const { standings, hasFailed, change } = useStandings(board, onlyWithReplay);
  if (hasFailed) {
    return <>{t(text.failed)}</>;
  }
  if (!standings) {
    return <>…</>;
  }
  const { rows, mine } = standings;
  const remove = (matchId: string): void => change(removeScore(matchId));
  const hide = (matchId: string): void => change(hideReplay(matchId));
  // The player's own scores that are not in the list, so they can be removed too.
  const unlisted = mine.filter((matchId) => !rows.some((row) => row.mine === matchId));
  return (
    <>
      {rows.map((row, k) => (
        <StandingRow
          // Only the player's own rows can go away, and those have an ID.
          key={row.mine ?? `rank ${k + 1}`}
          row={row}
          rank={k + 1}
          onRemove={remove}
          onHide={hide}
        />
      ))}
      {rows.length === 0 && <NoScores onlyWithReplay={onlyWithReplay} />}
      {unlisted.length > 0 && (
        <details>
          <summary>{t(text.otherScores)}</summary>
          {unlisted.map((matchId) => (
            <button
              key={matchId}
              data-act="unpost"
              className={optionButton()}
              onClick={() => remove(matchId)}
            >
              {t(text.remove)} · {matchId.slice(0, 7)}
            </button>
          ))}
        </details>
      )}
    </>
  );
}

export function ScoresDialog({ board: firstBoard }: { board: number }): ReactElement {
  const { t } = useT();
  const [board, setBoard] = useState(firstBoard);
  const [onlyWithReplay, setOnlyWithReplay] = useState(false);
  const wins = useWins();
  const [best] = wins;
  // The archive can hold better matches than this device.
  useEffect(() => void refreshLibrary(), []);
  return (
    <Frame title={t(common.leaderboard)}>
      <MyStats wins={wins} />
      <p>{t(text.explain)}</p>
      <div className={styles.toolbar}>
        <select
          data-dpick="rank"
          className={styles.boardPicker}
          aria-label={t(common.leaderboard)}
          value={board}
          onChange={(event) => setBoard(Number(event.target.value))}
        >
          <option value={ALL_BOARDS}>{t(text.allModes)}</option>
          {boardNames.map((name, k) => (
            <option key={k} value={k}>
              {t(name)}
            </option>
          ))}
        </select>
        <button
          data-act="filterFilm"
          className={styles.replayFilter}
          aria-pressed={onlyWithReplay}
          onClick={() => setOnlyWithReplay(!onlyWithReplay)}
        >
          <Icon name="play" size={15} />
          {t(text.withReplay)}
        </button>
      </div>
      <button data-act="sampleFilm" className={styles.exampleButton} onClick={watchExample}>
        <Icon name="play" size={15} />
        {t(exampleName)}
      </button>
      <div id="standings" role="status">
        <StandingsList
          key={`${board} ${String(onlyWithReplay)}`}
          board={board}
          onlyWithReplay={onlyWithReplay}
        />
      </div>
      <div className={actionRow()}>
        {best && (
          <button
            data-act="bestRun"
            className={buttonLook({ look: 'secondary' })}
            onClick={() => void openRecording(best.id, true)}
          >
            {t(text.reviewBest)}
          </button>
        )}
        <button
          data-act="medals"
          className={buttonLook({ look: 'secondary' })}
          onClick={() => openDialog({ kind: 'medals' })}
        >
          {t(common.achievements)}
        </button>
        <button
          data-act="challenge"
          className={buttonLook({ look: 'text' })}
          onClick={() => openDialog({ kind: 'puzzle' })}
        >
          {t(common.puzzle)}
        </button>
      </div>
    </Frame>
  );
}

export function MedalsDialog(): ReactElement {
  const { t } = useT();
  const badges = allBadges(useWins());
  return (
    <Frame title={t(common.achievements)}>
      {awardNames.map((name, award) => {
        const isEarned = hasAward(badges, award);
        return (
          <article key={award}>
            <b className={isEarned ? styles.earned : ''}>
              <Icon name={isEarned ? 'star' : 'target'} size={15} /> {t(name)}
            </b>
            <p>{t(at(awardTexts, award))}</p>
          </article>
        );
      })}
      <button
        data-act="leader"
        className={buttonLook({ look: 'primary' })}
        onClick={() => openDialog({ kind: 'scores', board: ALL_BOARDS })}
      >
        {t(common.leaderboard)}
      </button>
    </Frame>
  );
}

export function ShareDialog({ state }: { state: AppState }): ReactElement | null {
  const { t } = useT();
  const [alias, setAlias] = useState(() => safeAlias(readAlias()));
  const [withReplay, setWithReplay] = useState(false);
  const [error, setError] = useState<Text | null>(null);
  const [isSending, setIsSending] = useState(false);
  const record = shownRecord(state);
  if (isPublic(record)) {
    return null;
  }

  const match = record.s;
  const { points, share } = scoreDeal(match);
  const send = async (): Promise<void> => {
    const name = alias.trim();
    if (!isGoodAlias(name)) {
      setError(text.badAlias);
      return;
    }
    setIsSending(true);
    try {
      const board = await shareScore(record, name, withReplay);
      track('score_shared', { with_replay: withReplay });
      saveAlias(name);
      openDialog({ kind: 'scores', board });
    } catch {
      setError(text.failed);
      setIsSending(false);
    }
  };
  return (
    <Frame title={t(common.shareScore)}>
      <h3>
        {storyTitle(t, match.c)} · {points}/100 · {share.join('/')}
      </h3>
      <Ribbons badges={achievements(match)} />
      <p>{t(text.everyoneSees)}</p>
      <input
        id="alias"
        className={styles.nickname}
        maxLength={ALIAS_LENGTH}
        aria-label={t(text.nickname)}
        value={alias}
        onChange={(event) => setAlias(event.target.value)}
      />
      <label className={styles.replayChoice}>
        <input
          type="checkbox"
          id="shareReplay"
          className={styles.replayCheckbox}
          checked={withReplay}
          onChange={(event) => setWithReplay(event.target.checked)}
        />
        <span>
          <b>{t(text.letWatch)}</b>
          <small className={styles.replayHint}>{t(text.theyWillSee)}</small>
        </span>
      </label>
      <p id="rankError" role="alert">
        {error && t(error)}
      </p>
      <button
        data-act="publishScore"
        className={buttonLook({ look: 'primary' })}
        disabled={isSending}
        onClick={() => void send()}
      >
        {t(common.shareScore)}
      </button>
    </Frame>
  );
}
