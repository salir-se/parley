// Everything the player needs to answer: a reply, a card and the way to play them.
import { useEffect, useRef, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';

import { at, catalog, LISTEN, ownSecret, suits, WALK_AWAY, which } from '../../engine';
import type { LogEntry, MatchView, Reaction, Secret, Side } from '../../engine';
import { Kind, Reply } from '../../engine/codes';
import { d, useT } from '../../i18n';
import { currentChoice, isPriceCard, openDialog } from '../game/app';
import type { Choice } from '../game/app';
import { chooseCard, chooseReply, chooseStack, listen, playChosenCard } from '../game/match';
import { openPlannerFromTop } from '../game/planning';
import { hasPlanned } from '../game/storage';
import type { AppState, Draft } from '../game/types';
import { StackArt } from '../parts/Art';
import { fetchPictures } from '../parts/card-art';
import { Icon } from '../parts/Icon';
import { LightRow } from '../parts/Lights';
import { LimitsPanel } from '../parts/LimitsPanel';
import { flyChosenCard, lift, pointToReplies } from '../parts/motion';
import { PricePicker, TermsPicker } from '../parts/OfferPickers';
import { common, priceLimitNames, replyNames, stackName } from '../texts/common';
import type { BySide } from '../texts/common';
import { cardName, replyLine } from '../texts/dialogue';
import { Hand } from './Hand';
import { openAllCards } from './Header';

const text = {
  respond: d({ en: 'Respond', sv: 'Svara', ru: 'Ответьте' }),
  replyChosen: d({ en: 'Reply chosen', sv: 'Svar valt', ru: 'Ответ выбран' }),
  pickOne: d({ en: 'Pick one', sv: 'Välj ett', ru: 'Выберите один' }),
  newCard: d({ en: 'New card', sv: 'Nytt kort', ru: 'Новая карта' }),
  notSure: d({
    en: 'Not sure what to say?',
    sv: 'Osäker på vad du ska säga?',
    ru: 'Не знаете, что сказать?',
  }),
  chooseReply: d({
    en: 'Choose a reply first',
    sv: 'Välj ett svar först',
    ru: 'Сначала выберите ответ',
  }),
  pickReply: d({
    en: 'Pick 1 of 3 replies to unlock Play turn.',
    sv: 'Välj ett av tre svar för att spela ditt drag.',
    ru: 'Выберите один из трёх ответов, чтобы сыграть ход.',
  }),
};
const handNames: BySide = [
  d({ en: 'Seller’s hand', sv: 'Säljarens kort', ru: 'Карты продавца' }),
  d({ en: 'Buyer’s hand', sv: 'Köparens kort', ru: 'Карты покупателя' }),
];
/** By the side of the player who gets the advice. */
const planAdvice: BySide = [
  d({
    en: 'Try it in What if? first and see how Maya might answer.',
    sv: 'Prova i Tänk om? först och se vad Maya kan svara.',
    ru: 'Сначала проверьте в «А что, если?» и посмотрите, что могут ответить.',
  }),
  d({
    en: 'Try it in What if? first and see how Alex might answer.',
    sv: 'Prova i Tänk om? först och se vad Alex kan svara.',
    ru: 'Сначала проверьте в «А что, если?» и посмотрите, что могут ответить.',
  }),
];

/** Points new players to the planning screen until they have opened it once. */
const NUDGED_TURNS = 3;
function PlanNudge({ side }: { side: Side }): ReactElement {
  const { t } = useT();
  return (
    <button data-act="testMove" className="planNudge" onClick={openPlannerFromTop}>
      <Icon name="map" size={18} />
      <span>
        <b>{t(text.notSure)}</b> {t(planAdvice[side])}
      </span>
    </button>
  );
}

interface ReplyRowProps {
  match: MatchView;
  heard: LogEntry;
  draft: Draft;
  card: number;
}
const REPLIES: readonly Reaction[] = [Reply.pushBack, Reply.listen, Reply.playSafe];
const REPLY_ICONS = ['target', 'check', 'case'] as const;
function ReplyRow({ match, heard, draft, card }: ReplyRowProps): ReactElement {
  const { t } = useT();
  const { reply: chosen, rate, term } = draft;
  const isAnswered = chosen !== Reply.none;
  return (
    <div id="responses" className={`reactionRow ${isAnswered ? 'answered' : 'unanswered'}`}>
      <h2>
        <i>{isAnswered ? <Icon name="check" size={16} /> : 1}</i>
        {t(text.respond)}
        <small>{t(isAnswered ? text.replyChosen : text.pickOne)}</small>
      </h2>
      <div className="reactions">
        {REPLIES.map((reply, k) => (
          <button
            key={reply}
            data-act="rx"
            data-n={reply}
            className="rx"
            aria-pressed={chosen === reply}
            onClick={(event) => {
              chooseReply(reply);
              lift(event.currentTarget);
            }}
          >
            <b>
              <Icon name={at(REPLY_ICONS, k)} size={16} />
              {t(at(replyNames, k))}
            </b>
            <span>{replyLine(t, match, heard, reply, { id: card, rate, term })}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

interface StacksProps {
  side: Side;
  secret: Secret;
  open: number;
  onOpen: (stack: number) => void;
}
function Stacks({ side, secret, open, onOpen }: StacksProps): ReactElement {
  const { t } = useT();
  const { hand, bonus, fresh } = secret;
  const newStack = fresh === null || fresh === undefined ? null : which(fresh);
  const stacks = bonus.length > 0 ? [...suits, Kind.luck] : suits;
  return (
    <div className="piles">
      {stacks.map((stack) => (
        <button
          key={stack}
          data-act="suit"
          data-n={stack}
          className={`pile suit${stack}`}
          aria-pressed={stack === open}
          onClick={() => onOpen(stack)}
        >
          {stack === Kind.luck ? (
            <Icon name="star" size={24} />
          ) : (
            <StackArt side={side} stack={stack} />
          )}
          <b>{stack === Kind.luck ? t(common.luckCards) : stackName(t, side, stack)}</b>
          <small>{stack === Kind.luck ? bonus.length : at(hand, stack).length}</small>
          {stack === newStack && <span className="freshDot" title={t(text.newCard)} />}
        </button>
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
    <div className="moveBox">
      {!hasReplied && (
        <div className="prompt" role="status">
          {t(text.pickReply)}
        </div>
      )}
      {hasReplied ? (
        <button
          ref={playButton}
          data-act="commit"
          className="primary"
          disabled={isBusy}
          onClick={play}
        >
          <Icon name="play" size={16} />
          {t(common.playTurn)}
        </button>
      ) : (
        <button
          data-act="needReply"
          className="primary goReply"
          aria-controls="responses"
          onClick={pointToReplies}
        >
          <Icon name="chat" size={18} />
          {t(text.chooseReply)}
        </button>
      )}
      <div className="below flex line">
        <button data-act="walk" className="gold" onClick={() => openDialog({ kind: 'leave' })}>
          {cardName(t, side, WALK_AWAY)}
        </button>
        {heard && heard.id !== LISTEN && (
          <button data-act="listen" className="gold" disabled={!hasReplied} onClick={listen}>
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
    <div className="controlRail">
      <LimitsPanel match={match} side={side} isOwn />
      <div className="flex line">
        <button data-act="intel" className="gold" onClick={() => openDialog({ kind: 'clues' })}>
          <Icon name="chat" size={16} />
          {t(common.clues)} · {intel.length}/4 {reveals.length > 0 && `✦ ${reveals.length}`}
        </button>
        <button data-act="brief" className="gold" onClick={() => openDialog({ kind: 'limits' })}>
          <Icon name="target" size={16} />
          {t(common.secretLimits)}
        </button>
      </div>
      <LightRow match={match} side={side} />
      {isPriceCard(choice.card) && (
        <div className="bidFields">
          <label>
            {t(common.pricePerYear)}
            <PricePicker match={match} draft={draft} label={t(priceLimitNames[side])} />
          </label>
          <label>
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
      <button data-act="testMove" className="gold testMove" onClick={openPlannerFromTop}>
        <Icon name="map" size={17} />
        {t(common.whatIf)}
      </button>
      <button data-act="academy" className="gold" onClick={() => openAllCards(state)}>
        <Icon name="cards" size={17} />
        {t(common.allCards)}
      </button>
      <button data-act="history" className="gold" onClick={() => openDialog({ kind: 'chat' })}>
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
      <section className="handArea">
        <div className="playhead flex line">
          <h2>
            <i>{heard ? 2 : 1}</i>
            {t(handNames[side])} · {cards.length}
          </h2>
          <div className="rule" />
          <HandTools state={state} />
        </div>
        <div className="field">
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
