// Every card has its own picture. AVIF is smaller, and browsers that can't choose get WebP.
import { ACCEPT, at, LISTEN, WALK_AWAY, which } from '../../engine';
import type { Side } from '../../engine';
import { BUYER, FIRST_LUCK_CARD } from '../../engine/codes';

const canChooseFormat =
  typeof CSS !== 'undefined' &&
  CSS.supports('background-image', 'image-set(url("a") type("image/avif"))');
const FORMAT = canChooseFormat ? 'avif' : 'webp';

/** Which part of a picture stays visible in a wide, low frame, in percent from the top. */
const artFocus: readonly [seller: number[][], buyer: number[][]] = [
  [
    [40, 50, 20, 45, 35, 45],
    [20, 30, 35, 55, 80, 45],
    [30, 55, 45, 60, 30, 45],
    [45, 35, 45, 50, 50, 40],
    [45, 50, 50, 45, 50, 45],
  ],
  [
    [50, 45, 50, 40, 45, 60],
    [50, 30, 60, 50, 50, 45],
    [45, 50, 50, 50, 50, 55],
    [45, 50, 50, 50, 50, 45],
    [30, 50, 50, 50, 55, 55],
  ],
];
const MIDDLE = 45;

const SPECIAL_ART: Readonly<Record<number, number>> = { 50: 0, 51: 1, [LISTEN]: 4, [WALK_AWAY]: 5 };
const LUCK_PICTURES = 2;
/** The name of a card's picture, or null for moves without one. */
export function cardPicture(side: Side, card: number): string | null {
  const special = SPECIAL_ART[card];
  if (special !== undefined) {
    const isBuyersLuck = side === BUYER && card < LISTEN;
    return `card-x-${special + (isBuyersLuck ? LUCK_PICTURES : 0)}`;
  }
  if (card === ACCEPT || card >= LISTEN) {
    return null;
  }
  return `card-${side === BUYER ? 'b' : 's'}${which(card)}-${card % 10}`;
}
/** The build replaces __CARDS__ with a version. */
export const pictureAddress = (name: string): string => `${name}.${FORMAT}?v=__CARDS__`;

export const focusOf = (side: Side, card: number): number =>
  card >= FIRST_LUCK_CARD ? MIDDLE : (at(artFocus[side], which(card))[card % 10] ?? MIDDLE);

const fetched = new Set<string>();
/** Fetches the rest of a hand early, so changing stack never shows an empty frame. */
export function fetchPictures(side: Side, cards: readonly number[]): void {
  for (const card of cards) {
    const name = cardPicture(side, card);
    if (name && !fetched.has(name)) {
      fetched.add(name);
      new Image().src = pictureAddress(name);
    }
  }
}

// The build adds the version inside url().
const SHEETS =
  FORMAT === 'avif'
    ? ['url(atlas.avif)', 'url(buyer.avif)']
    : ['url(atlas.webp)', 'url(buyer.webp)'];
export function fetchSheets(): void {
  for (const sheet of SHEETS) {
    new Image().src = sheet.slice('url('.length, -1);
  }
}
