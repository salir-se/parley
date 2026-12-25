// Movement. It only decorates, so everything here is skipped for players who asked for less of it.
export const prefersStillness = (): boolean =>
  typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches;

function animate(
  element: Element | null | undefined,
  frames: Keyframe[],
  duration = 360,
  delay = 0,
): Animation | undefined {
  if (!element || prefersStillness()) {
    return undefined;
  }
  const easing = 'cubic-bezier(.2,.8,.25,1)';
  return element.animate(frames, { duration, delay, fill: 'backwards', easing });
}

export function lift(element: Element | null | undefined): void {
  animate(element, [
    { translate: '0 10px', scale: 0.95 },
    { translate: '0 -5px', scale: 1.02 },
    { translate: '0', scale: 1 },
  ]);
}
function slideIn(element: Element | null, from: string, duration: number, delay = 0): void {
  const frames = [
    { opacity: 0, translate: from },
    { opacity: 1, translate: '0' },
  ];
  animate(element, frames, duration, delay);
}
/** Brings in what is new on the board after a turn. */
export function animateBoard(board: Element, comesFromLeft: boolean): void {
  slideIn(
    board.querySelector('[data-part=exchange]'),
    `${comesFromLeft ? '-24px' : '24px'} 0`,
    450,
  );
  slideIn(board.querySelector('[data-part=hand]'), '0 25px', 420, 110);
  lift(board.querySelector('[data-part=summary]'));
  for (const [k, reply] of board.querySelectorAll('[data-act=rx]').entries()) {
    slideIn(reply, '0 12px', 300, 75 * k);
  }
}

/** Leads the player to the replies when one is still missing. */
export function pointToReplies(): void {
  const area = document.querySelector('#responses');
  area?.scrollIntoView({ block: 'center', behavior: prefersStillness() ? 'instant' : 'smooth' });
  area?.querySelector('button')?.focus({ preventScroll: true });
  animate(area, [{ backgroundColor: '#edc68145' }, { backgroundColor: 'transparent' }], 700);
}

/** Lets a copy of the chosen card fly to the table. The copy is on its own, outside React. */
export function flyChosenCard(): void {
  const card = document.querySelector<HTMLElement>('[data-part=hand] [aria-pressed=true]');
  const target = document.querySelector('[data-part=exchange]');
  if (!card || !target || prefersStillness()) {
    return;
  }
  const from = card.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const copy = card.cloneNode(true) as HTMLElement;
  copy.inert = true;
  copy.setAttribute('aria-hidden', 'true');
  Object.assign(copy.style, {
    position: 'fixed',
    width: `${from.width}px`,
    height: `${from.height}px`,
    left: `${from.left}px`,
    top: `${from.top}px`,
    zIndex: '90',
    pointerEvents: 'none',
  });
  document.body.append(copy);

  const x = to.left + to.width / 2 - from.left - from.width / 2;
  const y = to.top + to.height / 2 - from.top - from.height / 2;
  const flight = animate(
    copy,
    [
      { transform: 'none' },
      { transform: `translate(${x}px,${y}px) rotate(9deg) scale(.23)`, opacity: 0 },
    ],
    510,
  );
  const land = (): void => copy.remove();
  if (flight) {
    flight.onfinish = land;
    flight.oncancel = land;
  } else {
    land();
  }
}
