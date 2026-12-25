import type { ReactElement } from 'react';

const SHAPES = {
  board: 'M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z',
  map: 'M3 9h6v6H3z M15 3h6v6h-6z M15 15h6v6h-6z M9 12h3V6h3 M12 12v6h3',
  history: 'M3 11a9 9 0 1 1 2 7M3 4v7h6M12 7v5l3 2',
  restart: 'M4 10a8.5 8.5 0 1 1 2 8 M4 4v6h6',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14M12 17v.2',
  case: 'M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2 M8 7V4q0-1 1-1h6q1 0 1 1v3 M2 12q10 4 20 0 M12 13v3',
  down: 'm6 9 6 6 6-6',
  close: 'M6 6l12 12M6 18 18 6',
  coach: 'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9H9M9 20h6M11 23h2',
  cards:
    'M6 3H4Q2 3 2 5v13q0 2 2 2h2 M11 3h9q2 0 2 2v14q0 2-2 2h-9q-2 0-2-2V5q0-2 2-2 M15.5 8 18 12l-2.5 4-2.5-4z',
  check: 'm4 12 5 5 11-11',
  play: 'M6 3L20 12 6 21Z',
  chat: 'M20 3H4Q2 3 2 5v11q0 2 2 2h3v4l6-4h7q2 0 2-2V5q0-2-2-2M7 9h10M7 13h6',
  target: 'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l9-9m-4 0v4h4',
  slider:
    'M2 7h4m4 0h12M2 17h12m4 0h4M10 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  star: 'm12 1 2.8 8.2 8.2 2.8-8.2 2.8L12 23l-2.8-8.2L1 12l8.2-2.8Z',
} as const;
export type IconName = keyof typeof SHAPES;

export function Icon({ name, size = 19 }: { name: IconName; size?: number }): ReactElement {
  const isFilled = name === 'play' || name === 'star';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={isFilled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={SHAPES[name]} />
    </svg>
  );
}

export function Trophy(): ReactElement {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3q0 7 5 7m9-7h4q0 7-5 7M12 14v6m-5 1h10" />
    </svg>
  );
}
