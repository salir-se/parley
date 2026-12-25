// Sweeping the mouse over the hand lifts the card whose open part is under it, like running a
// thumb along real cards. This follows every mouse move, so it marks the card directly instead
// of drawing the hand again each time.
import { useEffect } from 'react';

import { clamp } from '#engine';
import { prefersStillness } from './motion';

/** Below this width the hand is a row to swipe through. The fan's sizes match Hand.styles.ts. */
const FAN_MIN_SCREEN = 1100;
const FAN_PADDING = 24;
const FAN_GAP = 10;
const HOVER_MARGIN = 12;

/** The fanned card whose open part is under the mouse. */
function cardUnder(x: number, hand: Element, cards: readonly HTMLElement[]): HTMLElement | null {
  const area = hand.getBoundingClientRect();
  const size = cards[0]?.offsetWidth ?? 0;
  const step = Math.min(
    (area.width - size - FAN_PADDING) / Math.max(1, cards.length - 1),
    size + FAN_GAP,
  );
  const middle = (cards.length - 1) / 2;
  const center = (k: number): number => area.left + area.width / 2 + (k - middle) * step;
  const covers = (k: number): boolean => Math.abs(x - center(k)) <= size / 2;
  const chosenAt = cards.findIndex((card) => card.ariaPressed === 'true');
  if (chosenAt >= 0 && covers(chosenAt)) {
    return cards[chosenAt] ?? null;
  }
  // The card nearest the chosen one lies on top, so it is the first match going outwards.
  const direction = x < center(chosenAt) ? -1 : 1;
  for (let k = chosenAt + direction; cards[k]; k += direction) {
    if (covers(k)) {
      return cards[k] ?? null;
    }
  }
  return null;
}
function hoveredCard({ target, pointerType, clientX, clientY }: PointerEvent): HTMLElement | null {
  const isOverHand = pointerType === 'mouse' && target instanceof Element;
  const hand = isOverHand ? target.closest('[data-part=hand]') : null;
  const cards = hand ? [...hand.querySelectorAll<HTMLElement>('[data-act=intent]')] : [];
  if (!hand || cards.length === 0 || innerWidth <= FAN_MIN_SCREEN) {
    return null;
  }
  const card = cardUnder(clientX, hand, cards);
  if (!card) {
    return null;
  }
  const { top, bottom } = card.getBoundingClientRect();
  return clientY < top - HOVER_MARGIN || clientY > bottom + HOVER_MARGIN ? null : card;
}
function tiltTowards({ clientX, clientY }: PointerEvent, card: HTMLElement): void {
  const { left, top, width, height } = card.getBoundingClientRect();
  const x = clamp((clientX - left) / width, 0, 1);
  const y = clamp((clientY - top) / height, 0, 1);
  card.style.setProperty('--ty', `${(x - 0.5) * 9}deg`);
  card.style.setProperty('--tx', `${(0.5 - y) * 7}deg`);
  card.style.setProperty('--gx', `${100 * x}%`);
  card.style.setProperty('--gy', `${100 * y}%`);
}
function putDown(except: Element | null): void {
  const lifted = '[data-part=hand] :is([data-peek], [data-shine])';
  for (const card of document.querySelectorAll(lifted)) {
    if (card !== except) {
      card.removeAttribute('data-peek');
      card.removeAttribute('data-shine');
    }
  }
}
function sweep(event: PointerEvent): void {
  const card = hoveredCard(event);
  putDown(card);
  card?.setAttribute('data-peek', '');
  card?.setAttribute('data-shine', '');
  if (card && !prefersStillness()) {
    tiltTowards(event, card);
  }
}
function liftFocused({ target }: FocusEvent): void {
  if (
    target instanceof Element &&
    target.matches('[data-part=hand] [data-act=intent]:focus-visible')
  ) {
    putDown(target);
    target.setAttribute('data-peek', '');
  }
}

export function useHandHover(): void {
  useEffect(() => {
    document.addEventListener('pointermove', sweep);
    document.addEventListener('focusin', liftFocused);
    return () => {
      document.removeEventListener('pointermove', sweep);
      document.removeEventListener('focusin', liftFocused);
    };
  }, []);
}
