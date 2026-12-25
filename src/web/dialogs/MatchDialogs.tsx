// Dialogs about the match on the table.
import type { ReactElement } from 'react';

import { cx } from '#css';
import { buttonLook, warningBox } from '#recipes';
import { at, cash, LEAVE, otherSide, ownSecret, WALK_AWAY } from '#engine';
import type { LogEntry, MatchView, Side } from '#engine';
import { Kind, SELLER } from '#engine/codes';
import { useT } from '#i18n';
import type { Translate } from '#i18n';
import { closeDialog, openDialog, shownRecord, viewerOf } from '@/game/app';
import { startPuzzle, walkAway } from '@/game/match';
import type { AppState } from '@/game/types';
import { watchFrom } from '@/game/watching';
import { PersonArt, StackArt } from '@/parts/Art';
import { Icon } from '@/parts/Icon';
import { LightRules } from '@/parts/Lights';
import { LimitsPanel } from '@/parts/LimitsPanel';
import { OpeningScene } from '@/parts/OpeningScene';
import {
  atMost,
  common,
  fullNames,
  money,
  paymentNames,
  priceLimitNames,
  riskNames,
} from '@/texts/common';
import { cardLine, cardName, messageAt } from '@/texts/dialogue';
import { surpriseTexts } from '@/texts/results';
import { situationKind } from '@/texts/situations';
import { storyTitle } from '@/texts/stories';
import { priceChange } from '@/texts/study';
import { Frame } from './Frame';
import {
  text,
  playForClues,
  planHelp,
  ifISay,
  tapAnyCard,
  notAlwaysRight,
  PUZZLE_RISK,
  PUZZLE_LIMIT,
} from './MatchDialogs.config';
import * as styles from './MatchDialogs.styles';

export function LimitsDialog({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const match = state.game.s;
  const side = viewerOf(state, match);
  return (
    <Frame title={t(common.secretLimits)}>
      <LimitsPanel match={match} side={side} isOwn={!match.over} />
      <p>{t(text.onlyYou)}</p>
      <details>
        <summary>{t(common.story)}</summary>
        <OpeningScene match={match} side={side} />
      </details>
      <button
        data-act="help"
        className={buttonLook({ look: 'secondary' })}
        onClick={() => openDialog({ kind: 'guide' })}
      >
        {t(common.howToPlay)}
      </button>
    </Frame>
  );
}
export function StoryDialog({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const match = shownRecord(state).s;
  return (
    <Frame title={storyTitle(t, match.c)}>
      <OpeningScene match={match} />
    </Frame>
  );
}

/** The four facts about the other side, in the order of the clue numbers. */
function factTexts(t: Translate, match: MatchView, side: Side): string[] {
  const other = otherSide(side);
  const theirs = match.secret[other];
  // Online, the server sends only the facts the player has found.
  const { facts = [] } = ownSecret(match, side);
  const priceLimit = theirs?.money ?? facts[0] ?? 0;
  const wish = theirs?.priority ?? facts[1] ?? 0;
  const riskLimit = theirs?.risk ?? facts[2] ?? 0;
  const bonusRound = theirs?.by ?? facts[3] ?? 0;
  return [
    `${t(priceLimitNames[other])} · ${money(t, cash(match, priceLimit))}`,
    `${t(text.wishesFor)} · ${t(at(paymentNames, wish))}`,
    `${t(riskNames[other])} · ${atMost(t, riskLimit)}`,
    `${t(common.bonusTime)} ${bonusRound}`,
  ];
}
export function CluesDialog({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const match = state.game.s;
  const side = viewerOf(state, match);
  const other = otherSide(side);
  const { intel, reveals } = ownSecret(match, side);
  const facts = factTexts(t, match, side);
  return (
    <Frame title={t(common.clues)}>
      <p>
        {t(text.foundOut)} · {intel.length}/4
      </p>
      {intel.map((clue) => (
        <article key={clue}>
          <Icon name="check" size={16} /> {at(facts, clue)}
        </article>
      ))}
      <h3>{t(text.spotted)}</h3>
      {reveals.length === 0 && '—'}
      {reveals.map((card) => (
        <article key={card}>
          {cardName(t, other, card)}
          <p>{cardLine(t, match, other, { id: card, rate: match.rate, term: match.term })}</p>
        </article>
      ))}
      <p>
        {t(playForClues[side])}
        {t(text.toFindClue)}
      </p>
    </Frame>
  );
}

function ChatLine({ match, entry, turn }: ChatLineProps): ReactElement {
  const { t } = useT();
  const { i: side, id, kind, event, after } = entry;
  const from = side === SELLER ? 'left' : 'right';
  return (
    <>
      <article className={styles.line({ from })}>
        <div className={styles.picture({ from })}>
          <PersonArt side={side} />
        </div>
        <div className={styles.bubble({ from })}>
          <header className={styles.bubbleTop}>
            <b>{fullNames[side]}</b>
            <small className={styles.played}>
              {turn + 1} · {cardName(t, side, id)}
            </small>
            <button
              data-act="seek"
              data-n={turn}
              className={cx(buttonLook({ look: 'text' }), styles.watchButton)}
              onClick={() => watchFrom(turn)}
            >
              <Icon name="play" size={13} />
              {t(text.watch)}
            </button>
          </header>
          <p className={styles.words}>{messageAt(t, match, turn)}</p>
          {kind === Kind.price && (
            <small className={styles.offer}>
              {priceChange(t, match, entry)} · {t(at(paymentNames, after.term))}
            </small>
          )}
        </div>
      </article>
      {event > 0 && <div className={styles.surprise}>{t(at(surpriseTexts, event))}</div>}
    </>
  );
}
interface ChatLineProps {
  match: MatchView;
  entry: LogEntry;
  turn: number;
}
export function ChatDialog({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const match = shownRecord(state).s;
  return (
    <Frame title={t(common.chat)}>
      <h3>{storyTitle(t, match.c)}</h3>
      <OpeningScene match={match} />
      <div className={styles.chat}>
        {match.log.map((entry, turn) => (
          <ChatLine key={turn} match={match} entry={entry} turn={turn} />
        ))}
      </div>
    </Frame>
  );
}

export function LeaveDialog({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const match = state.game.s;
  const leave = cardName(t, viewerOf(state, match), WALK_AWAY);
  const canBeRight = match.story && situationKind(match.c) === LEAVE;
  return (
    <Frame title={leave}>
      <p>{t(canBeRight ? text.leaveAsFriends : text.endGame)}</p>
      <button data-act="quit" className={buttonLook({ look: 'primary' })} onClick={walkAway}>
        {leave}
      </button>
    </Frame>
  );
}

export function PlanHelpDialog({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  const other = otherSide(viewerOf(state, state.game.s));
  const rules = [
    [t(planHelp.chess), t(ifISay[other])],
    [t(planHelp.pick), t(planHelp.gut)],
    [t(planHelp.scores), t(planHelp.number)],
    [t(planHelp.follow), t(tapAnyCard[other])],
    [t(common.fourLights), <LightRules key="lights" />],
    [t(planHelp.isItRight), t(notAlwaysRight[other])],
  ];
  return (
    <Frame title={t(common.whatIf)}>
      <div className={styles.planRules}>
        {rules.map(([heading, words], k) => [
          <h3 key={`heading ${k}`}>{heading}</h3>,
          <p key={`words ${k}`}>{words}</p>,
        ])}
        <button
          data-act="dismiss"
          className={buttonLook({ look: 'primary' })}
          onClick={closeDialog}
        >
          {t(text.tryIt)}
        </button>
      </div>
    </Frame>
  );
}

export function PuzzleDialog(): ReactElement {
  const { t } = useT();
  return (
    <Frame title={t(common.puzzle)}>
      <div className={styles.puzzlePicture}>
        <StackArt side={SELLER} stack={Kind.proof} />
      </div>
      <p>{t(text.puzzleStory)}</p>
      <div className={warningBox()}>
        {t(riskNames[SELLER])} <b>{PUZZLE_RISK}</b> · {t(text.max)} {PUZZLE_LIMIT}
      </div>
      <p>{t(text.puzzleHint)}</p>
      <button data-act="rescue" className={buttonLook({ look: 'primary' })} onClick={startPuzzle}>
        <Icon name="play" size={16} />
        {t(text.playAsSeller)}
      </button>
    </Frame>
  );
}
