// The leaderboard, the player's awards and sharing a score.
import { useCallback, useEffect, useState } from 'react';
import type { ReactElement } from 'react';

import { achievements, at, scoreDeal } from '../../engine';
import { BUYER, SELLER } from '../../engine/codes';
import { d, useT } from '../../i18n';
import type { Text } from '../../i18n';
import { openDialog, shownRecord } from '../game/app';
import {
  ALIAS_LENGTH,
  hideReplay,
  isGoodAlias,
  readStandings,
  removeScore,
  safeAlias,
  shareScore,
  watchShared,
} from '../game/leaderboard';
import type { Standing, Standings } from '../game/leaderboard';
import { allGames, library, openRecording, refreshLibrary } from '../game/library';
import type { GameSummary } from '../game/library';
import { hasOwnSeat, MODES } from '../game/modes';
import { readAlias, saveAlias } from '../game/storage';
import { isPublic } from '../game/types';
import type { AppState } from '../game/types';
import { ALL_BOARDS, watchExample } from '../game/watching';
import { Icon, Trophy } from '../parts/Icon';
import { Ribbons } from '../parts/Ribbons';
import { useStore } from '../parts/use-app';
import { exampleName } from '../screens/Film';
import { awardNames, awardTexts, hasAward } from '../texts/awards';
import { common, modeNames, sideNames } from '../texts/common';
import { storyTitle } from '../texts/stories';
import { Frame } from './Frame';

const text = {
  yourBest: d({ en: 'Your best', sv: 'Ditt bästa', ru: 'Ваш рекорд' }),
  wins: d({ en: 'Wins', sv: 'Vinster', ru: 'Победы' }),
  reviewBest: d({ en: 'Review personal best', sv: 'Visa ditt rekord', ru: 'Мой рекорд' }),
  explain: d({
    en: 'Top 50 shared deals. Both players share the score. Fewer cards break ties. Online results are verified against the room. Other modes are practice results from players’ devices.',
    sv: 'Topp 50 delade avtal. Båda delar poängen. Färre kort vinner vid lika resultat. Onlinedueller verifieras i spelrummet. Övriga resultat är övning från spelarnas enheter.',
    ru: '50 лучших сделок с общим счётом. При равенстве выигрывает пара с меньшим числом карт. Сетевые партии проверяются по комнате. Остальные результаты тренировочные, с устройств игроков.',
  }),
  allModes: d({ en: 'All modes', sv: 'Alla lägen', ru: 'Все режимы' }),
  withReplay: d({ en: 'With replay', sv: 'Med repris', ru: 'С повтором' }),
  cards: d({ en: 'cards', sv: 'kort', ru: 'карт' }),
  withdraw: d({ en: 'Withdraw replay', sv: 'Dölj repris', ru: 'Скрыть повтор' }),
  remove: d({ en: 'Remove score', sv: 'Ta bort resultat', ru: 'Убрать результат' }),
  noReplays: d({
    en: 'No shared replays yet',
    sv: 'Inga delade repriser än',
    ru: 'Пока нет общих повторов',
  }),
  firstPlace: d({
    en: 'The first place is open',
    sv: 'Förstaplatsen är ledig',
    ru: 'Первое место свободно',
  }),
  howToShare: d({
    en: 'Sign a deal, then choose Share score.',
    sv: 'Skriv på en affär och välj sedan Dela resultat.',
    ru: 'Заключите сделку, а потом нажмите «Опубликовать результат».',
  }),
  otherScores: d({
    en: 'Manage my other scores',
    sv: 'Hantera övriga resultat',
    ru: 'Остальные мои результаты',
  }),
  failed: d({
    en: 'Could not update standings. Check your connection. Online results need an active room.',
    sv: 'Kunde inte uppdatera listan. Kontrollera anslutningen. Onlineresultat kräver ett aktivt rum.',
    ru: 'Не удалось обновить рейтинг. Проверьте соединение. Для сетевого результата нужна активная комната.',
  }),
  everyoneSees: d({
    en: 'Everyone will see your nickname, score and awards, plus which story and side you played. Your secret limits stay secret.',
    sv: 'Alla ser ditt smeknamn, dina poäng och utmärkelser, och vilken berättelse och sida du spelade. Dina hemliga gränser förblir hemliga.',
    ru: 'Все увидят ваш ник, очки и награды, а ещё историю и сторону, за которую вы играли. Тайные границы останутся тайными.',
  }),
  nickname: d({ en: 'Nickname', sv: 'Smeknamn', ru: 'Ник' }),
  letWatch: d({
    en: 'Let others watch this game',
    sv: 'Låt andra se matchen',
    ru: 'Разрешить смотреть эту игру',
  }),
  theyWillSee: d({
    en: 'They’ll see the cards, the chat and the prices. Leave it off to share only your score.',
    sv: 'De ser korten, samtalet och priserna. Lämna rutan tom för att bara dela poängen.',
    ru: 'Будут видны карты, разговор и цены. Не ставьте галочку, если хотите поделиться только счётом.',
  }),
  badAlias: d({
    en: 'Use 2–22 letters, numbers, spaces or . _ -',
    sv: 'Använd 2–22 bokstäver, siffror, mellanslag eller . _ -',
    ru: 'Введите 2–22 буквы, цифры, пробелы или . _ -',
  }),
};
/** The lists of the leaderboard, by number. */
const boardNames: readonly Text[] = [
  ...modeNames,
  d({ en: 'Luma challenge', sv: 'Luma-utmaning', ru: 'Испытание Luma' }),
  common.practice,
];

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
    <div className="myStats">
      <b>
        <Trophy /> {t(text.yourBest)} {best ? `${best.points ?? 0}/100` : '—'}
      </b>
      <span>
        {t(text.wins)} · {wins.length}
      </span>
      <button data-act="medals" className="gold" onClick={() => openDialog({ kind: 'medals' })}>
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
const PODIUM = 3;
function StandingRow({ row, rank, onRemove, onHide }: StandingRowProps): ReactElement {
  const { t } = useT();
  const { alias, scenario, mode, seat, cards, split, badges, points, watchid, mine } = row;
  return (
    <article className="result">
      <div className="rank">
        {rank <= PODIUM && <Trophy />}
        {rank}
      </div>
      <div>
        <b>{safeAlias(alias)}</b> · {storyTitle(t, scenario)}
        <small>
          {t(at(boardNames, mode))}
          {isSeated(mode) && ` · ${t(sideNames[seat])}`} · {cards} {t(text.cards)} ·{' '}
          {t(sideNames[SELLER])} {split}% / {t(sideNames[BUYER])} {100 - split}%
        </small>
        <Ribbons badges={badges} />
        {watchid && (
          <div className="filmLinks">
            <button
              data-act="viewPublic"
              className="gold"
              onClick={() => void watchShared(watchid)}
            >
              <Icon name="play" size={14} />
              {t(common.watchReplay)}
            </button>
            {mine && (
              <button data-act="hideFilm" className="gold" onClick={() => onHide(mine)}>
                {t(text.withdraw)}
              </button>
            )}
          </div>
        )}
      </div>
      <div className="rankscore">
        {points}
        <small>/100</small>
        {mine && (
          <button data-act="unpost" className="gold" onClick={() => onRemove(mine)}>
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
    <div className="emptyRanks">
      <Trophy />
      <h3>{t(onlyWithReplay ? text.noReplays : text.firstPlace)}</h3>
      <p>{t(text.howToShare)}</p>
    </div>
  );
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
        <StandingRow key={k} row={row} rank={k + 1} onRemove={remove} onHide={hide} />
      ))}
      {rows.length === 0 && <NoScores onlyWithReplay={onlyWithReplay} />}
      {unlisted.length > 0 && (
        <details>
          <summary>{t(text.otherScores)}</summary>
          {unlisted.map((matchId) => (
            <button
              key={matchId}
              data-act="unpost"
              className="option"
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
interface BoardChoice {
  board: number;
  onlyWithReplay: boolean;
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
      <div className="standToolbar">
        <select
          data-dpick="rank"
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
          className="filterFilm"
          aria-pressed={onlyWithReplay}
          onClick={() => setOnlyWithReplay(!onlyWithReplay)}
        >
          <Icon name="play" size={15} />
          {t(text.withReplay)}
        </button>
      </div>
      <button data-act="sampleFilm" className="sampleFilm" onClick={watchExample}>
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
      <div className="actions flex">
        {best && (
          <button
            data-act="bestRun"
            className="secondary"
            onClick={() => void openRecording(best.id, true)}
          >
            {t(text.reviewBest)}
          </button>
        )}
        <button
          data-act="medals"
          className="secondary"
          onClick={() => openDialog({ kind: 'medals' })}
        >
          {t(common.achievements)}
        </button>
        <button
          data-act="challenge"
          className="gold"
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
            <b className={isEarned ? 'gold' : ''}>
              <Icon name={isEarned ? 'star' : 'target'} size={15} /> {t(name)}
            </b>
            <p>{t(at(awardTexts, award))}</p>
          </article>
        );
      })}
      <button
        data-act="leader"
        className="primary"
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
        maxLength={ALIAS_LENGTH}
        aria-label={t(text.nickname)}
        value={alias}
        onChange={(event) => setAlias(event.target.value)}
      />
      <label className="shareReplay">
        <input
          type="checkbox"
          id="shareReplay"
          checked={withReplay}
          onChange={(event) => setWithReplay(event.target.checked)}
        />
        <span>
          <b>{t(text.letWatch)}</b>
          <small>{t(text.theyWillSee)}</small>
        </span>
      </label>
      <p id="rankError" role="alert">
        {error && t(error)}
      </p>
      <button
        data-act="publishScore"
        className="primary"
        disabled={isSending}
        onClick={() => void send()}
      >
        {t(common.shareScore)}
      </button>
    </Frame>
  );
}
