import type { ReactNode } from 'react';

/** Our own texts mark a few words as <b>bold</b>. Nothing else in them is markup. */
export function Rich({ children }: { children: string }): ReactNode {
  return children
    .split(/<b>(.*?)<\/b>/)
    .map((part, k) => (k % 2 === 1 ? <b key={k}>{part}</b> : part));
}
