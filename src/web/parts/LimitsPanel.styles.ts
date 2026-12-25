import { css, cva } from '#css';

const inDanger = '#ffaf90';

export const panel = cva({
  base: {
    border: '1px solid #aecec840',
    borderRadius: '16px',
    background: 'linear-gradient(116deg, #091c25b8, #081c21aa)',
    fontSize: '0.9rem',
  },
  variants: {
    /** Next to the hand there is less room. */
    isCompact: {
      true: {
        padding: '15px 16px',
        _lowWide: { padding: '10px 12px' },
        _max1020: { gridRow: '1/6' },
        _max760: { padding: '12px' },
      },
      false: {
        padding: '14px 20px',
        _low: { padding: '9px 15px' },
        _max760: { padding: '10px 14px' },
      },
    },
  },
});
export const title = css({ marginBottom: '6px', color: 'accent' });
export const limit = cva({
  base: {
    display: 'grid',
    gridTemplateColumns: 'auto 1fr minmax(86px, auto)',
    alignItems: 'center',
    fontVariantNumeric: 'tabular-nums',
    '& b': { textAlign: 'right' },
    _max760: { fontSize: '0.82rem' },
  },
  variants: {
    isCompact: {
      true: {
        gap: '6px',
        padding: '4px 0',
        _lowWide: { padding: '2px 0' },
        _max480: { fontSize: '0.8rem' },
      },
      false: { gap: '14px', padding: '3px 0', _max760: { padding: '1px 0' } },
    },
    isBroken: { true: { color: inDanger }, false: {} },
  },
});
export const range = cva({
  base: { fontSize: '0.9rem', textAlign: 'right' },
  variants: { isBroken: { true: { color: inDanger }, false: { color: 'fg.muted' } } },
});
export const wish = css({
  display: 'flex',
  alignItems: 'center',
  gap: '7px',
  marginTop: '5px',
  paddingTop: '7px',
  borderTop: '1px solid {colors.line}',
  color: 'accent',
  fontSize: '0.83rem',
});
