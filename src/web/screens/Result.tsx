import type { ReactElement } from 'react';

import { cx } from '#css';
import { actionRow, buttonLook, layoutRow } from '#recipes';
import { achievements, at, cash, goodWalk, scoreDeal, SIDES, TRICK_COST, tricks } from '#engine';
import type { LogEntry, MatchView } from '#engine';
import { BUYER, SELLER } from '#engine/codes';
import { useT } from '#i18n';
import { openDialog, shownRecord } from '@/game/app';
import { canShare } from '@/game/leaderboard';
import { openSetup, quickGame } from '@/game/match';
import { hasOwnSeat } from '@/game/modes';
import type { AppState } from '@/game/types';
import { ALL_BOARDS, watchAgain, watchFrom } from '@/game/watching';
import { Icon, Trophy } from '@/parts/Icon';
import { LimitsPanel } from '@/parts/LimitsPanel';
import { Ribbons, SplitBar } from '@/parts/Ribbons';
import { common, money, paymentNames, perYear, sideNames } from '@/texts/common';
import { cardName } from '@/texts/dialogue';
import { endingOf, takeaway } from '@/texts/results';
import { situationOf } from '@/texts/situations';
import { lessonOf } from '@/texts/stories';
import { progressText } from './HomeScreen';
import { text, SHOWN_MOMENTS } from './Result.config';
import * as styles from './Result.styles';

function SignedResult({ match }: { match: MatchView }): ReactElement {
  const { t } = useT();
  const { share, gain, total } = scoreDeal(match);
  return (
    <>
      <div className={cx(layoutRow({ isSpread: true }), styles.shares)}>
        {SIDES.map((side) => (
          <b key={side}>
            {t(sideNames[side])} {share[side]}% · {money(t, gain[side])}
          </b>
        ))}
      </div>
      <SplitBar sellerShare={share[SELLER]} />
      <p>
        {t(text.wonTogether)} {money(t, total)} · {perYear(t, cash(match))} ·{' '}
        {t(at(paymentNames, match.term))}
      </p>
    </>
  );
}

const isBigMoment = ({ before, after, pressure }: LogEntry): boolean =>
  before.crisis.some(Boolean) ||
  after.crisis.some(Boolean) ||
  Boolean(pressure) ||
  after.over !== '';
function BigMoments({ match }: { match: MatchView }): ReactElement {
  const { t } = useT();
  const moments = match.log
    .map((entry, turn) => ({ entry, turn }))
    .filter(({ entry }) => isBigMoment(entry));
  return (
    <>
      {moments.length > 0 && <p>{t(text.bigMoment)}</p>}
      <div className={actionRow()}>
        {moments.slice(-SHOWN_MOMENTS).map(({ entry, turn }) => (
          <button
            key={turn}
            data-act="seek"
            data-n={turn}
            className={buttonLook({ look: 'secondary' })}
            onClick={() => watchFrom(turn)}
          >
            <Icon name="play" size={12} />
            {turn + 1} · {cardName(t, entry.i, entry.id)}
          </button>
        ))}
      </div>
    </>
  );
}

/** Some names are questions, and those need no full stop. */
const asSentence = (words: string): string => (words.endsWith('?') ? words : `${words}.`);

/** How the match on screen ended. */
export function Result({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const { game, playback } = state;
  const record = shownRecord(state);
  const match = record.s;
  const hasLeftWisely = goodWalk(match);
  const isWin = match.signed || hasLeftWisely;
  const isOwnMatch = hasOwnSeat(game.mode) && !playback;
  const trickCount = match.signed ? tricks(match).length : 0;
  const situation = situationOf(match.c);
  const openPuzzle = (): void => openDialog({ kind: 'puzzle' });
  return (
    <div data-part="summary" className={styles.summary}>
      {match.challenge && (
        <button data-act="challenge" className={buttonLook({ look: 'text' })} onClick={openPuzzle}>
          <Icon name="restart" size={16} />
          {t(common.puzzle)}
        </button>
      )}
      <h1 className={styles.title}>
        {t(hasLeftWisely ? text.goodCall : endingOf(match.over))}
        {isWin && ` · ${scoreDeal(match).points}/100`}
      </h1>
      <p data-part="takeaway" className={styles.takeaway}>
        {t(takeaway(match, isOwnMatch ? game.seat : SELLER))}
      </p>
      {trickCount > 0 && (
        <p className={styles.lesson}>
          <b>
            {t(text.tricksUsed)}: {trickCount} · −{TRICK_COST * trickCount}.
          </b>{' '}
          {t(text.tricksRemembered)}
        </p>
      )}
      {match.story && !match.challenge && (
        <p className={styles.lesson}>
          <b>{asSentence(t(situation.name))}</b> {t(lessonOf(match.c))}
        </p>
      )}
      {isWin && isOwnMatch && <p className={styles.progress}>{progressText(t)}</p>}
      {match.signed && <SignedResult match={match} />}
      {!isWin && <p>{t(text.noDeal)}</p>}
      <Ribbons badges={achievements(match)} />
      <div className={actionRow()}>
        {canShare(state, record) && (
          <button
            data-act="postScore"
            className={buttonLook({ look: 'secondary' })}
            onClick={() => openDialog({ kind: 'share' })}
          >
            <Trophy />
            {t(common.shareScore)}
          </button>
        )}
        <button
          data-act="leader"
          className={buttonLook({ look: 'text' })}
          onClick={() => openDialog({ kind: 'scores', board: ALL_BOARDS })}
        >
          {t(common.leaderboard)}
        </button>
      </div>
      <div className={actionRow()}>
        <button data-act="quick" className={buttonLook({ look: 'primary' })} onClick={quickGame}>
          <Icon name="play" size={16} />
          {t(text.playAgain)}
        </button>
        <button data-act="watch" className={buttonLook({ look: 'secondary' })} onClick={watchAgain}>
          <Icon name="history" />
          {t(text.watchAgain)}
        </button>
      </div>
      <details className={styles.numbers}>
        <summary className={styles.numbersTitle}>{t(text.seeSecrets)}</summary>
        <div className={styles.bothLimits}>
          {SIDES.map((side) => (
            <LimitsPanel key={side} match={match} side={side} isOwn={false} />
          ))}
        </div>
        <p>
          {t(text.cardsPlayed)} · {t(sideNames[SELLER])} {match.count[SELLER]} /{' '}
          {t(sideNames[BUYER])} {match.count[BUYER]}
        </p>
      </details>
      <BigMoments match={match} />
      <div className={actionRow()}>
        <button data-act="setup" className={buttonLook({ look: 'text' })} onClick={openSetup}>
          {t(text.changeGame)}
        </button>
      </div>
    </div>
  );
}
