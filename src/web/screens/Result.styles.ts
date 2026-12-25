import { css } from '#css';

export const summary = css({
  maxWidth: '900px',
  margin: '28px auto',
  '& p': { margin: '12px 0' },
});
export const title = css({
  marginBottom: '20px',
  color: 'accent',
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: '2.2rem',
  lineHeight: 'normal',
});
export const takeaway = css({
  maxWidth: '36em',
  color: 'fg',
  fontSize: '1.15rem',
  lineHeight: '1.5',
});
export const shares = css({ _max760: { flexWrap: 'wrap' } });
export const numbers = css({ margin: '16px 0' });
export const numbersTitle = css({
  minHeight: '44px',
  padding: '10px 0',
  color: 'accent',
  cursor: 'pointer',
});
export const bothLimits = css({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  alignItems: 'center',
  gap: '14px',
  margin: '20px 0',
  _max760: { gridTemplateColumns: '1fr' },
});
export const progress = css({ color: 'fg.muted', fontSize: '0.95rem' });
export const lesson = css({
  display: 'block',
  width: '100%',
  maxWidth: '38em',
  padding: '20px 20px 20px 14px',
  border: '1px solid {colors.line}',
  borderLeft: '3px solid {colors.accent}',
  borderRadius: '10px',
  background: '#ffffff08',
  '& b': { color: 'accent' },
});
