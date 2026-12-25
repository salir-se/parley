// The cards in the player's hand, fanned out or in a row.
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactElement } from 'react';

import { cx } from '#css';
import { cardFrame } from '#recipes';
import type { MatchView, Side } from '#engine';
import { useT } from '#i18n';
import { isPriceCard } from '@/game/app';
import type { Choice } from '@/game/app';
import type { Draft } from '@/game/types';
import { CardFace, colourOf, isLuckCard } from '@/parts/CardFace';
import { stackColour } from '@/parts/suit.styles';
import { face } from '@/parts/CardFace.styles';
import { Icon } from '@/parts/Icon';
import { lift } from '@/parts/motion';
import { useHandHover } from '@/parts/use-hand-hover';
import { newCard, SCROLL_MARGIN } from './Hand.config';
import * as styles from './Hand.styles';

interface HandCardProps {
  match: MatchView;
  side: Side;
  card: number;
  draft: Draft;
  /** The place in the fan, counted from its middle and from the chosen card. */
  fromMiddle: number;
  fromChosen: number;
  isNew: boolean;
  /** All cards of a stack the player just opened come in together. */
  isDealt: boolean;
  /** A new card turns over once. */
  flips: boolean;
  onFlipped: () => void;
  onChoose: (card: number) => void;
}
function HandCard(props: HandCardProps): ReactElement {
  const { match, side, card, draft, fromMiddle, fromChosen, isNew, flips } = props;
  const { onFlipped, onChoose } = props;
  const { t } = useT();
  const isChosen = fromChosen === 0;
  const isLuck = isLuckCard(card);
  const rank = isLuck ? '✦' : String((card % 10) + 1).padStart(2, '0');
  const style = {
    '--pos': fromMiddle,
    '--drop': fromMiddle * fromMiddle,
    '--far': Math.abs(fromChosen),
    '--z': 10 - Math.abs(fromChosen),
  };
  const comesIn = flips ? 'flipped' : 'still';
  const arrives = props.isDealt ? 'dealt' : comesIn;
  return (
    <button
      data-act="intent"
      data-n={card}
      aria-pressed={isChosen}
      className={cx(
        cardFrame(),
        stackColour(colourOf(card)),
        face({ isLucky: isLuck }),
        styles.card({ isChosen, arrives }),
      )}
      style={style as CSSProperties}
      onAnimationEnd={onFlipped}
      onClick={(event) => {
        onChoose(card);
        lift(event.currentTarget);
      }}
    >
      <CardFace
        look="hand"
        match={match}
        side={side}
        card={card}
        reply={draft.reply}
        // Only a price card follows the price and terms being picked.
        offer={isPriceCard(card) ? draft : match}
      />
      {flips && <i className={styles.back} />}
      {isNew && <span className={styles.newLabel}>{t(newCard)}</span>}
      <span className={styles.rank({ corner: 'left' })}>{rank}</span>
      <span className={styles.rank({ corner: 'right' })} aria-hidden="true">
        {rank}
      </span>
      {isChosen && (
        <div className={styles.tick}>
          <Icon name="check" size={16} />
        </div>
      )}
    </button>
  );
}

interface HandProps {
  match: MatchView;
  side: Side;
  draft: Draft;
  choice: Choice;
  newCard: number | null;
  /** The player just opened another stack, so its cards are dealt out. */
  isDealt: boolean;
  onChoose: (card: number) => void;
}
export function Hand(props: HandProps): ReactElement {
  const { match, side, draft, choice, isDealt, onChoose } = props;
  const row = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState<string | null>(null);
  useHandHover();

  const { hand, card: chosen, stack } = choice;
  const turn = `${match.c}/${match.log.length}`;
  // On phones the hand is a row to swipe, and the chosen card should be in sight.
  useEffect(() => {
    const element = row.current;
    const card = element?.querySelector<HTMLElement>('[aria-pressed=true]');
    if (element && card && element.scrollWidth > element.clientWidth + SCROLL_MARGIN) {
      element.scrollLeft = card.offsetLeft + (card.offsetWidth - element.clientWidth) / 2;
    }
  }, [chosen, stack, turn]);

  const middle = (hand.length - 1) / 2;
  const chosenAt = hand.indexOf(chosen);
  const style = { '--steps': Math.max(1, hand.length - 1) };
  return (
    <div
      ref={row}
      key={`${turn}/${stack}`}
      data-part="hand"
      className={styles.hand}
      style={style as CSSProperties}
    >
      {hand.map((card, k) => (
        <HandCard
          key={card}
          {...{ match, side, card, draft, isDealt, onChoose }}
          fromMiddle={k - middle}
          fromChosen={k - chosenAt}
          isNew={card === props.newCard}
          flips={card === props.newCard && flipped !== turn}
          onFlipped={() => setFlipped(turn)}
        />
      ))}
    </div>
  );
}
