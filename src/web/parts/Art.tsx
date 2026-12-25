import type { ReactElement } from 'react';

import { cx } from '#css';
import type { Side } from '#engine';
import { SELLER } from '#engine/codes';
import { cardPicture, focusOf, pictureAddress } from './card-art';
import { PERSON } from './Art.config';

interface StackArtProps {
  side: Side;
  stack: number;
  className?: string | undefined;
}
/** A picture from the sheet of one side: one of its stacks. */
export function StackArt({ side, stack, className }: StackArtProps): ReactElement {
  const sheet = side === SELLER ? '' : 'buyArt';
  return <div aria-hidden="true" className={cx('art', sheet, `a${stack}`, className)} />;
}
interface PersonArtProps {
  side: Side;
  className?: string | undefined;
}
/** Alex or Maya. Their portraits sit on each other's sheet. */
export function PersonArt({ side, className }: PersonArtProps): ReactElement {
  const sheet = side === SELLER ? 'buyArt' : '';
  return <div aria-hidden="true" className={cx('art', sheet, `a${PERSON}`, className)} />;
}
export function Portrait({ side, className }: PersonArtProps): ReactElement {
  return (
    <div className={cx('portrait', className)}>
      <PersonArt side={side} />
    </div>
  );
}

interface CardArtProps {
  side: Side;
  card: number;
  /** The stack to show for moves without a picture of their own. */
  fallback: number;
  className?: string | undefined;
}
export function CardArt({ side, card, fallback, className }: CardArtProps): ReactElement {
  const picture = cardPicture(side, card);
  if (!picture) {
    return <StackArt side={side} stack={fallback} className={className} />;
  }
  return (
    <div
      aria-hidden="true"
      className={cx('art own', className)}
      style={{
        backgroundImage: `url(${pictureAddress(picture)})`,
        backgroundPositionY: `${focusOf(side, card)}%`,
      }}
    />
  );
}
