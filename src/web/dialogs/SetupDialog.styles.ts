import { css, cva } from '#css';

export const pair = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: '8px',
  marginTop: '12px',
});
export const row = cva({
  base: { display: 'flex', gap: '8px' },
  variants: {
    isLong: {
      true: { _max480: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' } },
      false: {},
    },
  },
  defaultVariants: { isLong: false },
});
/** Dialogs scroll down, never sideways: long words wrap instead of pushing the edge out. */
export const choice = cva({
  base: { minWidth: '0', overflowWrap: 'anywhere', hyphens: 'auto' },
  variants: {
    look: {
      card: { margin: '0', fontSize: '0.95rem' },
      small: { justifyContent: 'center', padding: '11px 6px' },
    },
  },
});
