// Everything the player needs to answer: a reply, a card and the way to play them.
import { useEffect, useRef, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';

import { cx } from '#css';
import { buttonLook, layoutRow } from '#recipes';
import { at, catalog, LISTEN, ownSecret, suits, WALK_AWAY, which } from '#engine';
import type { LogEntry, MatchView, Reaction, Secret, Side } from '#engine';
import { Kind, Reply } from '#engine/codes';
import { useT } from '#i18n';
import { currentChoice, isPriceCard, openDialog } from '@/game/app';
import type { Choice } from '@/game/app';
import { chooseCard, chooseReply, chooseStack, listen, playChosenCard } from '@/game/match';
import { openPlannerFromTop } from '@/game/planning';
import { hasPlanned } from '@/game/storage';
import type { AppState, Draft } from '@/game/types';
import { StackArt } from '@/parts/Art';
import { stackColour } from '@/parts/suit.styles';
import { fetchPictures } from '@/parts/card-art';
import { Icon } from '@/parts/Icon';
import { LightRow } from '@/parts/Lights';
import { LimitsPanel } from '@/parts/LimitsPanel';
import { flyChosenCard, lift, pointToReplies } from '@/parts/motion';
import { PricePicker, TermsPicker } from '@/parts/OfferPickers';
import { common, priceLimitNames, replyNames, stackName } from '@/texts/common';
import { cardName, replyLine } from '@/texts/dialogue';
import { Hand } from './Hand';
import { openAllCards } from './Header';
import {
  text,
  handNames,
  planAdvice,
  NUDGED_TURNS,
  REPLIES,
  REPLY_ICONS,
} from './TurnChoices.config';
import * as styles from './TurnChoices.styles';

function PlanNudge({ side }: { side: Side }): ReactElement {
  const { t } = useT();
  return (
    <button data-act="testMove" className={styles.planNudge} onClick={openPlannerFromTop}>
      <Icon name="map" size={18} />
      <span>
        <b>{t(text.notSure)}</b> {t(planAdvice[side])}
      </span>
    </button>
  );
}

interface ReplyOptionProps {
  reply: Reaction;
  /** What the player would say. */
  line: string;
  isChosen: boolean;
  /** Whether any reply has been chosen yet. */
  isAnswered: boolean;
  onChoose: (reply: Reaction) => void;
}
function ReplyOption({
  reply,
  line,
  isChosen,
  isAnswered,
  onChoose,
}: ReplyOptionProps): ReactElement {
  const { t } = useT();
  return (
    <button
      data-act="rx"
      data-n={reply}
      className={styles.reply({ isAnswered })}
      aria-pressed={isChosen}
      onClick={(event) => {
        onChoose(reply);
        lift(event.currentTarget);
      }}
    >
      <b className={styles.replyName}>
        <Icon name={at(REPLY_ICONS, reply)} size={16} />
        {t(at(replyNames, reply))}
      </b>
      <span className={styles.replyWords}>{line}</span>
    </button>
  );
}

interface ReplyRowProps {
  match: MatchView;
  heard: LogEntry;
  draft: Draft;
  card: number;
}
function ReplyRow({ match, heard, draft, card }: ReplyRowProps): ReactElement {
  const { t } = useT();
  const { reply: chosen, rate, term } = draft;
  const isAnswered = chosen !== Reply.none;
  return (
    <div id="responses" className={styles.replyRow}>
      <h2 className={styles.replyHeading}>
        <i className={styles.replyNumber({ isAnswered })}>
          {isAnswered ? <Icon name="check" size={16} /> : 1}
        </i>
        {t(text.respond)}
        <small className={styles.replyHint({ isAnswered })}>
          {t(isAnswered ? text.replyChosen : text.pickOne)}
        </small>
      </h2>
      <div className={styles.replies}>
        {REPLIES.map((reply) => (
          <ReplyOption
            key={reply}
            reply={reply}
            line={replyLine(t, match, heard, reply, { id: card, rate, term })}
            isChosen={reply === chosen}
            isAnswered={isAnswered}
            onChoose={chooseReply}
          />
        ))}
      </div>
    </div>
  );
}

interface StackProps {
  side: Side;
  stack: number;
  /** How many cards it holds. */
  count: number;
  isOpen: boolean;
  hasNewCard: boolean;
  onOpen: (stack: number) => void;
}
function Stack({ side, stack, count, isOpen, hasNewCard, onOpen }: StackProps): ReactElement {
  const { t } = useT();
  const isLuck = stack === Kind.luck;
  return (
    <button
      data-act="suit"
      data-n={stack}
      className={cx(stackColour(stack), styles.stack)}
      aria-pressed={isOpen}
      onClick={() => onOpen(stack)}
    >
      {isLuck ? (
        <Icon name="star" size={24} />
      ) : (
        <StackArt
          side={side}
          stack={stack}
          className={styles.stackPicture({ column: stack % 2 === 0 ? 'left' : 'right' })}
        />
      )}
      <b className={styles.stackName}>{isLuck ? t(common.luckCards) : stackName(t, side, stack)}</b>
      <small className={styles.stackCount}>{count}</small>
      {hasNewCard && <span className={styles.newCardDot} title={t(text.newCard)} />}
    </button>
  );
}

interface StacksProps {
  side: Side;
  secret: Secret;
  open: number;
  onOpen: (stack: number) => void;
}
function Stacks({ side, secret, open, onOpen }: StacksProps): ReactElement {
  const { hand, bonus, fresh } = secret;
  const newStack = fresh === null || fresh === undefined ? null : which(fresh);
  const stacks = bonus.length > 0 ? [...suits, Kind.luck] : suits;
  return (
    <div className={styles.stacks}>
      {stacks.map((stack) => (
        <Stack
          key={stack}
          side={side}
          stack={stack}
          count={stack === Kind.luck ? bonus.length : at(hand, stack).length}
          isOpen={stack === open}
          hasNewCard={stack === newStack}
          onOpen={onOpen}
        />
      ))}
    </div>
  );
}

interface PlayBoxProps {
  side: Side;
  heard: LogEntry | undefined;
  reply: Reaction;
  isBusy: boolean;
}
function PlayBox({ side, heard, reply, isBusy }: PlayBoxProps): ReactElement {
  const { t } = useT();
  const playButton = useRef<HTMLButtonElement>(null);
  const hasReplied = !heard || reply !== Reply.none;
  useEffect(() => {
    if (reply !== Reply.none) {
      lift(playButton.current);
    }
  }, [reply]);

  const play = (): void => {
    flyChosenCard();
    playChosenCard();
  };
  return (
    <div>
      {!hasReplied && (
        <div className={styles.prompt} role="status">
          {t(text.pickReply)}
        </div>
      )}
      {hasReplied ? (
        <button
          ref={playButton}
          data-act="commit"
          className={cx(buttonLook({ look: 'primary' }), styles.playButton)}
          disabled={isBusy}
          onClick={play}
        >
          <Icon name="play" size={16} />
          {t(common.playTurn)}
        </button>
      ) : (
        <button
          data-act="needReply"
          className={cx(buttonLook({ look: 'primary' }), styles.playButton)}
          aria-controls="responses"
          onClick={pointToReplies}
        >
          <Icon name="chat" size={18} />
          {t(text.chooseReply)}
        </button>
      )}
      <div className={cx(layoutRow({ isSpread: true }), styles.otherMoves)}>
        <button
          data-act="walk"
          className={cx(buttonLook({ look: 'text' }), styles.leaveButton)}
          onClick={() => openDialog({ kind: 'leave' })}
        >
          {cardName(t, side, WALK_AWAY)}
        </button>
        {heard && heard.id !== LISTEN && (
          <button
            data-act="listen"
            className={cx(buttonLook({ look: 'text' }), styles.listenButton)}
            disabled={!hasReplied}
            onClick={listen}
          >
            <Icon name="chat" size={15} />
            {cardName(t, side, LISTEN)}
          </button>
        )}
      </div>
    </div>
  );
}

interface ControlRailProps {
  match: MatchView;
  side: Side;
  draft: Draft;
  choice: Choice;
  children: ReactNode;
}
function ControlRail({ match, side, draft, choice, children }: ControlRailProps): ReactElement {
  const { t } = useT();
  const { intel, reveals } = ownSecret(match, side);
  return (
    <div data-part="controls" className={styles.controls}>
      <LimitsPanel match={match} side={side} isOwn isCompact />
      <div className={cx(layoutRow({ isSpread: true }), styles.helpButtons)}>
        <button
          data-act="intel"
          className={cx(buttonLook({ look: 'text' }), styles.helpButton)}
          onClick={() => openDialog({ kind: 'clues' })}
        >
          <Icon name="chat" size={16} />
          {t(common.clues)} · {intel.length}/4 {reveals.length > 0 && `✦ ${reveals.length}`}
        </button>
        <button
          data-act="brief"
          className={cx(buttonLook({ look: 'text' }), styles.helpButton)}
          onClick={() => openDialog({ kind: 'limits' })}
        >
          <Icon name="target" size={16} />
          {t(common.secretLimits)}
        </button>
      </div>
      <LightRow match={match} side={side} />
      {isPriceCard(choice.card) && (
        <div data-part="offer" className={styles.offer}>
          <label className={styles.offerField}>
            {t(common.pricePerYear)}
            <PricePicker match={match} draft={draft} label={t(priceLimitNames[side])} />
          </label>
          <label className={styles.offerField}>
            {t(common.terms)}
            <TermsPicker draft={draft} />
          </label>
        </div>
      )}
      {children}
    </div>
  );
}

function HandTools({ state }: { state: AppState }): ReactElement {
  const { t } = useT();
  return (
    <>
      <button
        data-act="testMove"
        className={cx(buttonLook({ look: 'text' }), styles.planButton)}
        onClick={openPlannerFromTop}
      >
        <Icon name="map" size={17} />
        {t(common.whatIf)}
      </button>
      <button
        data-act="academy"
        className={cx(buttonLook({ look: 'text' }), styles.handToolButton)}
        onClick={() => openAllCards(state)}
      >
        <Icon name="cards" size={17} />
        {t(common.allCards)}
      </button>
      <button
        data-act="history"
        className={cx(buttonLook({ look: 'text' }), styles.handToolButton)}
        onClick={() => openDialog({ kind: 'chat' })}
      >
        <Icon name="history" size={16} />
        {t(common.chat)}
      </button>
    </>
  );
}

export function TurnChoices({ state, side }: { state: AppState; side: Side }): ReactElement {
  const { t } = useT();
  // The first stack is simply there. A stack the player opens is dealt out.
  const [isDealt, setIsDealt] = useState(false);
  const { game, draft, isRoomBusy } = state;
  const match = game.s;
  const secret = ownSecret(match, side);
  const cards = catalog(secret);
  const heard = match.log.at(-1);
  const choice = currentChoice(draft, match, side);

  const cardList = cards.join();
  useEffect(() => fetchPictures(side, cardList.split(',').map(Number)), [side, cardList]);

  const openStack = (stack: number): void => {
    setIsDealt(true);
    chooseStack(stack);
  };
  return (
    <>
      {!hasPlanned() && match.log.length < NUDGED_TURNS && <PlanNudge side={side} />}
      {heard && <ReplyRow match={match} heard={heard} draft={draft} card={choice.card} />}
      <section data-part="hand-area" className={styles.handArea}>
        <div className={cx(layoutRow({ isSpread: true }), styles.handTop)}>
          <h2 className={styles.handHeading}>
            <i className={styles.handNumber}>{heard ? 2 : 1}</i>
            {t(handNames[side])} · {cards.length}
          </h2>
          <div className={styles.divider} />
          <HandTools state={state} />
        </div>
        <div className={styles.field}>
          <Stacks side={side} secret={secret} open={choice.stack} onOpen={openStack} />
          <Hand
            {...{ match, side, draft, choice, isDealt }}
            newCard={secret.fresh ?? null}
            onChoose={chooseCard}
          />
          <ControlRail {...{ match, side, draft, choice }}>
            <PlayBox side={side} heard={heard} reply={draft.reply} isBusy={isRoomBusy} />
          </ControlRail>
        </div>
      </section>
    </>
  );
}
