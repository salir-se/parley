import { css } from '#css';

/** The colour of each stack, in the order of the stacks. Pictures and labels use it as `--s`. */
const colours = [
  css({ '--s': '#10655f' }),
  css({ '--s': '#294b8a' }),
  css({ '--s': '#9d470f' }),
  css({ '--s': '#704685' }),
  css({ '--s': '#973734' }),
];
/** Luck cards have a stack without a colour. */
export const stackColour = (stack: number): string => colours[stack] ?? '';
