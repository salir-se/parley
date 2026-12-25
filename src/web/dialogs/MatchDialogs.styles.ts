import { css, cva } from '#css';

export const planRules = css({ '& p': { fontSize: '1rem', lineHeight: '1.42' } });
export const puzzlePicture = css({
  display: 'flex',
  alignItems: 'center',
  height: '150px',
  margin: '15px 0',
  borderRadius: '12px',
  overflow: 'hidden',
});

// ---------- The chat. Alex speaks from the left and Maya from the right ----------

export const chat = css({ display: 'grid', gap: '14px' });
export const line = cva({
  base: {
    display: 'grid',
    alignItems: 'start',
    gap: '12px',
    width: 'auto',
    padding: '0',
    border: 'none',
    background: 'none',
    _max760: { gridTemplateColumns: '1fr', margin: '0' },
    _moving: { animation: 'enterTable 0.4s ease-out backwards' },
  },
  variants: {
    from: {
      left: { gridTemplateColumns: '42px minmax(0, 1fr)', margin: '10px 6% 0 0' },
      right: { gridTemplateColumns: 'minmax(0, 1fr) 42px', margin: '0 0 0 6%' },
    },
  },
});
export const picture = cva({
  base: { _max760: { display: 'none' } },
  variants: { from: { left: {}, right: { gridColumn: '2', gridRow: '1' } } },
});
export const bubble = cva({
  base: { padding: '10px 16px 14px', border: '1px solid {colors.line}' },
  variants: {
    from: {
      left: { borderRadius: '3px 15px 15px', background: '#224246' },
      right: { borderRadius: '15px 3px 15px 15px', background: '#1b3343' },
    },
  },
});
export const bubbleTop = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '4px 12px',
  borderBottom: '0',
  background: 'none',
});
const detail = css.raw({ fontSize: '0.875rem', color: '#c0d5d6' });
export const played = css(detail);
export const watchButton = css({ marginLeft: 'auto', minHeight: '26px', fontSize: '0.86rem' });
export const words = css({
  margin: '7px 0 0',
  color: 'fg',
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: '1.1rem',
  lineHeight: '1.38',
});
export const offer = css(detail, { display: 'block', marginTop: '7px', color: 'accent' });
export const surprise = css({ color: 'accent', fontSize: '0.94rem', textAlign: 'center' });
