// One practice turn as Alex, scored by the real rules.
import { useState } from 'react';
import type { ReactElement } from 'react';

import { cx } from '#css';
import { buttonLook } from '#recipes';
import { at, intentEffect, mission, which } from '#engine';
import type { IntentEffect, LogEntry, MatchView, Reaction } from '#engine';
import { BUYER, Kind, Reply, SELLER } from '#engine/codes';
import { useT } from '#i18n';
import type { Text } from '#i18n';
import { PersonArt, StackArt } from '@/parts/Art';
import { Icon } from '@/parts/Icon';
import { common, plus, replyNames, stackName, trustNames } from '@/texts/common';
import * as styles from './PracticePage.styles';
import { actionButton, labelText, smallText } from './shared.styles';
import { mayaAsks, text, replies, cards, notes } from './PracticePage.config';
import type { PracticeCard } from './PracticePage.config';

/** The buyer just named a price, and nothing else has happened. */
function practiceMatch(): MatchView {
  const match = mission(0, 10, () => 0, true);
  const outcome = { ...match, over: '' as const };
  const buyersPrice: LogEntry = {
    ...{ i: BUYER, id: 10 * Kind.price, kind: Kind.price, rx: Reply.none, event: 0 },
    ...{ before: outcome, after: outcome },
  };
  return { ...match, term: 0, seen: [false, false, false, true, false], log: [buyersPrice] };
}

/** Why the chosen reply and card work well together, or not. */
function noteOn(effect: IntentEffect, card: number): Text {
  if (effect.combo) {
    return which(card) === Kind.ask ? notes.listened : notes.sample;
  }
  return effect.pressure ? notes.pressure : notes.compare;
}
interface ResultProps {
  reply: Reaction;
  card: PracticeCard | null;
  isPlayed: boolean;
}
function PracticeResult({ reply, card, isPlayed }: ResultProps): ReactElement {
  const { t } = useT();
  if (reply === Reply.none || !card) {
    return <>{t(text.start)}</>;
  }
  const effect = intentEffect(practiceMatch(), SELLER, card.id, reply);
  return (
    <>
      <b className={styles.effect}>
        {t(trustNames[BUYER])} {plus(effect.trust)} &nbsp; · &nbsp; {t(text.yourRisk)}{' '}
        {plus(effect.mine)}
      </b>
      <br />
      {t(isPlayed ? card.result : noteOn(effect, card.id))}
    </>
  );
}

/** Where a stack's picture sits on the sheet. */
function rowOf(stack: number): 'top' | 'middle' | 'bottom' {
  if (stack === Kind.ask) {
    return 'top';
  }
  return stack === Kind.sign ? 'bottom' : 'middle';
}

interface ReplyChoiceProps {
  reply: Reaction;
  line: Text;
  isChosen: boolean;
  onChoose: (reply: Reaction) => void;
}
function ReplyChoice({ reply, line, isChosen, onChoose }: ReplyChoiceProps): ReactElement {
  const { t } = useT();
  return (
    <button
      data-act="lessonReply"
      data-n={reply}
      className={styles.reply}
      aria-pressed={isChosen}
      onClick={() => onChoose(reply)}
    >
      <b className={styles.replyName}>{t(at(replyNames, reply))}</b>
      {t(line)}
    </button>
  );
}

interface CardChoiceProps {
  card: PracticeCard;
  /** Its place in the row. */
  place: number;
  isChosen: boolean;
  onChoose: (place: number) => void;
}
function CardChoice({ card, place, isChosen, onChoose }: CardChoiceProps): ReactElement {
  const { t } = useT();
  const stack = which(card.id);
  return (
    <button
      data-act="lessonCard"
      data-n={place}
      className={styles.card}
      aria-pressed={isChosen}
      onClick={() => onChoose(place)}
    >
      <StackArt side={SELLER} stack={stack} className={styles.cardPicture({ row: rowOf(stack) })} />
      <span className={styles.cardWords}>
        <b className={styles.cardName}>{stackName(t, SELLER, stack)}</b>“{t(card.line)}”
      </span>
    </button>
  );
}

export function PracticePage(): ReactElement {
  const { t } = useT();
  const [reply, setReply] = useState<Reaction>(Reply.none);
  const [pick, setPick] = useState<number | null>(null);
  const [isPlayed, setIsPlayed] = useState(false);
  const isReady = reply !== Reply.none && pick !== null;
  const chooseReply = (chosen: Reaction): void => {
    setReply(chosen);
    setIsPlayed(false);
  };
  const chooseCard = (place: number): void => {
    setPick(place);
    setIsPlayed(false);
  };
  const startAgain = (): void => {
    setReply(Reply.none);
    setPick(null);
    setIsPlayed(false);
  };
  return (
    <div>
      <div className={styles.prompt}>
        <PersonArt side={BUYER} className={styles.promptPicture} />
        <div>
          <small className={smallText}>{t(text.practice)}</small>
          <h4 className={styles.question}>“{t(mayaAsks)}”</h4>
        </div>
      </div>
      <h5 className={labelText}>1 · {t(text.howAnswer)}</h5>
      <div className={styles.options}>
        {replies.map(({ reply: option, line }) => (
          <ReplyChoice
            key={option}
            reply={option}
            line={line}
            isChosen={option === reply}
            onChoose={chooseReply}
          />
        ))}
      </div>
      <h5 className={labelText}>2 · {t(text.whichCard)}</h5>
      <div className={styles.options}>
        {cards.map((card, k) => (
          <CardChoice
            key={card.id}
            card={card}
            place={k}
            isChosen={k === pick}
            onChoose={chooseCard}
          />
        ))}
      </div>
      <div data-part="result" className={styles.result} role="status">
        <div>
          <PracticeResult
            reply={reply}
            card={pick === null ? null : at(cards, pick)}
            isPlayed={isPlayed}
          />
        </div>
        {isPlayed ? (
          <button
            data-act="lessonAgain"
            className={cx(buttonLook({ look: 'secondary' }), actionButton)}
            onClick={startAgain}
          >
            <Icon name="restart" size={16} />
            {t(text.tryAgain)}
          </button>
        ) : (
          <button
            data-act="lessonPlay"
            className={cx(buttonLook({ look: 'primary' }), actionButton)}
            disabled={!isReady}
            onClick={() => setIsPlayed(true)}
          >
            <Icon name="play" size={16} />
            {t(common.playTurn)}
          </button>
        )}
      </div>
    </div>
  );
}
