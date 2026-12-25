// The negotiating table: what was said, what changed, and the player's choices.
import type { ReactElement, ReactNode } from 'react';

import { cx } from '#css';
import { buttonLook, layoutRow, warningBox } from '#recipes';
import { ACCEPT, canSignNow, cash, gates, otherSide, ruleOf, SIDES, visible } from '#engine';
import { at } from '#engine';
import type { LogEntry, MatchView, Side } from '#engine';
import { BUYER, Kind, SELLER } from '#engine/codes';
import { useT } from '#i18n';
import { viewerOf } from '@/game/app';
import { sign } from '@/game/match';
import { Mode } from '@/game/modes';
import type { AppState } from '@/game/types';
import { Portrait } from '@/parts/Art';
import { Icon } from '@/parts/Icon';
import { effectWords, luckLine } from '@/texts/card-notes';
import { common, firstNames, fullNames, money, paymentNames, sideNames } from '@/texts/common';
import { cardName, lastMessage, wordsBefore } from '@/texts/dialogue';
import { surpriseTexts } from '@/texts/results';
import { situationOf } from '@/texts/situations';
import { annualSavings, ownStory, storyFacts } from '@/texts/stories';
import { TurnChoices } from './TurnChoices';
import {
  text,
  aboutToGiveUp,
  goalsOfOwnStories,
  showWorth,
  worksForEveryone,
  PUZZLE_START,
  blockerNames,
} from './Board.config';
import * as styles from './Board.styles';

export function Warning({ children }: { children: ReactNode }): ReactElement {
  return <div className={warningBox()}>{children}</div>;
}

function Party({ match, side, tag }: { match: MatchView; side: Side; tag: string }): ReactElement {
  const { t } = useT();
  const place = side === SELLER ? 'left' : 'right';
  const goal = (): string => {
    if (ownStory(match.c)) {
      return t(goalsOfOwnStories[side]);
    }
    return side === SELLER
      ? t(showWorth, { value: money(t, annualSavings(match.c)) })
      : t(worksForEveryone);
  };
  return (
    <div className={cx(layoutRow(), styles.party({ place }))}>
      <Portrait side={side} className={styles.portrait({ place })} />
      <div>
        <div className={styles.seatTag}>
          {t(sideNames[side])}
          {tag && ` · ${tag}`}
        </div>
        <h2 className={styles.partyName({ place })}>{fullNames[side]}</h2>
        <p className={styles.partyGoal}>{goal()}</p>
      </div>
    </div>
  );
}

interface SceneProps {
  match: MatchView;
  side: Side;
  /** Whether the other side is the computer. */
  isAgainstComputer: boolean;
}
export function Scene({ match, side, isAgainstComputer }: SceneProps): ReactElement {
  const { t } = useT();
  const latest = match.log.at(-1);
  const speaker = latest?.i ?? BUYER;
  const isStarted = latest !== undefined;
  const party = (k: Side): ReactElement => {
    const otherTag = isAgainstComputer ? t(text.ai) : '';
    return <Party match={match} side={k} tag={k === side ? t(common.you) : otherTag} />;
  };
  return (
    <section className={styles.scene({ isStarted })}>
      {party(SELLER)}
      <div data-part="exchange" className={styles.exchange}>
        {latest && (
          <div className={styles.wordsBefore}>
            <b className={styles.speakerBefore}>{firstNames[otherSide(speaker)]}</b> “
            {wordsBefore(t, match)}”
          </div>
        )}
        <div className={styles.seatTag}>
          {fullNames[speaker]} · {latest ? cardName(t, latest.i, latest.id) : t(common.firstWords)}
        </div>
        <blockquote className={styles.words({ isStarted })}>“{lastMessage(t, match)}”</blockquote>
        <div className={styles.facts}>
          {match.story && (
            <>
              <b>{t(situationOf(match.c).name)}</b> ·{' '}
            </>
          )}
          {!ownStory(match.c) && `${t(text.testResult)} · `}
          {storyFacts(t, match.c)}
        </div>
      </div>
      {party(BUYER)}
    </section>
  );
}

interface NoteProps {
  tone: 'good' | 'bad';
  sign: string;
  title: string;
  children: ReactNode;
}
function Note({ tone, sign: mark, title, children }: NoteProps): ReactElement {
  return (
    <div className={styles.note({ tone })}>
      <i className={styles.noteSign}>{mark}</i>
      <span>
        <b className={styles.noteTitle({ tone })}>{title}</b> {children}
      </span>
    </div>
  );
}
/** Tells both players how a luck card turned out, and when an old trick catches up. */
export function LuckNotes({ match, entry }: { match: MatchView; entry: LogEntry }): ReactNode {
  const { t } = useT();
  const { i: side, id, luck, late = [] } = entry;
  const rule = match.cards ? ruleOf(side, id) : null;
  const hasWon = luck === 1;
  return (
    <>
      {rule?.luck && luck !== undefined && (
        <Note
          tone={hasWon ? 'good' : 'bad'}
          sign={hasWon ? '☀' : '☁'}
          title={`${cardName(t, side, id)}: ${luckLine(t, side, id, hasWon)}`}
        >
          {effectWords(t, side, rule.luck[hasWon ? 1 : 2])}
        </Note>
      )}
      {late.map((trick) => (
        <Note
          key={trick}
          tone="bad"
          sign="↩"
          title={`${cardName(t, side, trick)}: ${t(text.trickCaughtUp)}`}
        >
          {effectWords(t, side, ruleOf(side, trick)?.later ?? {})}
        </Note>
      ))}
    </>
  );
}

interface SideInTrouble {
  match: MatchView;
  side: Side;
  inTrouble: Side;
}
/** Only the player in trouble may see the exact limit. */
function CrisisWarning({ match, side, inTrouble }: SideInTrouble): ReactElement {
  const { t } = useT();
  const words = (): string => {
    if (inTrouble !== side) {
      return t(aboutToGiveUp[inTrouble]);
    }
    return match.turn === side
      ? t(text.lastChance, { limit: match.secret[side]?.risk ?? 0 })
      : t(text.riskTooHigh);
  };
  return <Warning>{words()}</Warning>;
}

function News({ match, side }: { match: MatchView; side: Side }): ReactElement {
  const { t } = useT();
  const { log, challenge, crisis, turn } = match;
  if (challenge && log.length === PUZZLE_START) {
    return (
      <Warning>
        <Icon name="star" size={14} /> {t(common.puzzle)} · {t(text.cutYourRisk)}
      </Warning>
    );
  }
  const event = log.at(-1)?.event ?? 0;
  const latest = log.slice(-2);
  const newCard = match.secret[side]?.fresh ?? null;
  return (
    <>
      {event > 0 && <Warning>{t(at(surpriseTexts, event))}</Warning>}
      {latest.map((entry, k) => (
        // The turn's number. A note keeps its place when a new one arrives.
        <LuckNotes key={log.length - latest.length + k} match={match} entry={entry} />
      ))}
      {newCard !== null && turn === side && log.length > 1 && (
        <div className={styles.newCard}>
          <Icon name="cards" size={16} /> {t(text.drewCard)}: <b>{cardName(t, side, newCard)}</b>
        </div>
      )}
      {SIDES.filter((k) => crisis[k]).map((k) => (
        <CrisisWarning key={k} match={match} side={side} inTrouble={k} />
      ))}
    </>
  );
}

interface SigningCallProps {
  match: MatchView;
  side: Side;
  canSign: boolean;
}
/** The other side asked for a signature: sign, or see what is still in the way. */
function SigningCall({ match, side, canSign }: SigningCallProps): ReactElement {
  const { t } = useT();
  if (canSign) {
    return (
      <div className={cx(layoutRow({ isSpread: true }), styles.signingCall)}>
        <b>
          {money(t, cash(match))} · {t(at(paymentNames, match.term))}
        </b>
        <button data-act="sign" className={buttonLook({ look: 'primary' })} onClick={sign}>
          <Icon name="check" />
          {cardName(t, side, ACCEPT)}
        </button>
      </div>
    );
  }
  const blockers = gates(visible(match, side)).map((blocker) => t(blockerNames[blocker]));
  const problems = [...new Set(blockers)].join(', ');
  return (
    <Warning>
      {t(text.cantSign)}
      {problems || t(text.theirProblem)}.
    </Warning>
  );
}

export function Board({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const match = state.game.s;
  const side = viewerOf(state, match);
  const wasAskedToSign = match.log.at(-1)?.kind === Kind.sign;
  // Online, only the server knows both hands, so it says whether signing is possible.
  const canSign = match.canAccept ?? canSignNow(match);
  const isMyTurn = side === match.turn;
  const isLastTurn = match.log.length === 2 * match.limit - 1;
  return (
    <>
      {isLastTurn && !canSign && <Warning>{t(text.lastTurn)}</Warning>}
      <News match={match} side={side} />
      <Scene match={match} side={side} isAgainstComputer={state.game.mode === Mode.computer} />
      {wasAskedToSign && isMyTurn && <SigningCall match={match} side={side} canSign={canSign} />}
      {isMyTurn ? (
        <TurnChoices key={match.log.length} state={state} side={side} />
      ) : (
        <div data-part="waiting" className={styles.waiting}>
          <i className={styles.dot} />
          <i className={styles.dot} />
          <i className={styles.dot} /> {t(text.waitingFor)} {fullNames[match.turn]}…
        </div>
      )}
    </>
  );
}
