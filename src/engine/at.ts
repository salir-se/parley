import type { Side } from './types';

/** Reads a list item that the rules guarantee is there, and says so loudly when it is not. */
export function at<T>(list: readonly T[], index: number): T {
  const item = list[index];
  if (item === undefined) {
    throw new RangeError(`No item ${index} in a list of ${list.length}`);
  }
  return item;
}

export const otherSide = (side: Side): Side => (side === 0 ? 1 : 0);

export const clamp = (value: number, low: number, high: number): number =>
  Math.max(low, Math.min(value, high));

export const SIDES = [0, 1] as const;
