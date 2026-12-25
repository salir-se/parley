import type { ReactElement } from 'react';

import type { Side } from '../../engine';
import { SELLER } from '../../engine/codes';
import { cardPicture, focusOf, pictureAddress } from './card-art';

/** The sheets hold the five stacks and, in this place, a person. */
const PERSON = 5;

/** A picture from the sheet of one side: one of its stacks. */
export function StackArt({ side, stack }: { side: Side; stack: number }): ReactElement {
  return <div aria-hidden="true" className={`art ${side === SELLER ? '' : 'buyArt '}a${stack}`} />;
}
/** Alex or Maya. Their portraits sit on each other's sheet. */
export function PersonArt({ side }: { side: Side }): ReactElement {
  return <div aria-hidden="true" className={`art ${side === SELLER ? 'buyArt ' : ''}a${PERSON}`} />;
}
export function Portrait({ side }: { side: Side }): ReactElement {
  return (
    <div className="portrait">
      <PersonArt side={side} />
    </div>
  );
}

interface CardArtProps {
  side: Side;
  card: number;
  /** The stack to show for moves without a picture of their own. */
  fallback: number;
}
export function CardArt({ side, card, fallback }: CardArtProps): ReactElement {
  const picture = cardPicture(side, card);
  if (!picture) {
    return <StackArt side={side} stack={fallback} />;
  }
  return (
    <div
      aria-hidden="true"
      className="art own"
      style={{
        backgroundImage: `url(${pictureAddress(picture)})`,
        backgroundPositionY: `${focusOf(side, card)}%`,
      }}
    />
  );
}
