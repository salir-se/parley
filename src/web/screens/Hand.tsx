// The cards in the player's hand, fanned out or in a row.
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactElement } from 'react';

import type { MatchView, Side } from '../../engine';
import { d, useT } from '../../i18n';
import { isPriceCard } from '../game/app';
import type { Choice } from '../game/app';
import type { Draft } from '../game/types';
import { CardFace, colourOf, isLuckCard } from '../parts/CardFace';
import { Icon } from '../parts/Icon';
import { lift } from '../parts/motion';
import { useHandHover } from '../parts/use-hand-hover';

const newCard = d({ en: 'New', sv: 'Nytt', ru: 'Новая' });

interface HandCardProps {
  match: MatchView;
  side: Side;
  card: number;
  draft: Draft;
  /** The place in the fan, counted from its middle and from the chosen card. */
  fromMiddle: number;
  fromChosen: number;
  isNew: boolean;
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
  const sideOfChosen = fromChosen < 0 ? 'beforePick' : 'afterPick';
  const place = isChosen ? 'chosen' : sideOfChosen;
  return (
    <button
      data-act="intent"
      data-n={card}
      aria-pressed={isChosen}
      className={`card actionFace ${flips ? 'flipIn ' : ''}${isLuck ? 'lucky ' : ''}suit${colourOf(card)} ${place}`}
      style={style as CSSProperties}
      onAnimationEnd={onFlipped}
      onClick={(event) => {
        onChoose(card);
        lift(event.currentTarget);
      }}
    >
      <CardFace
        match={match}
        side={side}
        card={card}
        reply={draft.reply}
        // Only a price card follows the price and terms being picked.
        offer={isPriceCard(card) ? draft : match}
      />
      {flips && <i className="cardBack" />}
      {isNew && <span className="fresh">{t(newCard)}</span>}
      <span className="rank">{rank}</span>
      <span className="rank other" aria-hidden="true">
        {rank}
      </span>
      {isChosen && (
        <div className="tick">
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
const SCROLL_MARGIN = 20;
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
    const card = element?.querySelector<HTMLElement>('.chosen');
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
      className={`spread ${isDealt ? 'dealing' : ''}`}
      style={style as CSSProperties}
    >
      {hand.map((card, k) => (
        <HandCard
          key={card}
          {...{ match, side, card, draft, onChoose }}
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
