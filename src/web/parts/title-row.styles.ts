/** The row above the board and above a replay. */
import { css } from '#css';

export const row = css({
  gap: '12px',
  minHeight: '64px',
  marginBottom: '20px',
  borderBottom: '1px solid {colors.line}',
  _low: { minHeight: '50px', marginBottom: '10px' },
  _max1000: { flexWrap: 'wrap', gap: '4px' },
  _max760: { padding: '8px 0', marginBottom: '8px' },
  _onBoard: { marginBottom: '0', minHeight: 'clamp(48px, 5.8vh, 64px)' },
});
export const names = css({
  gap: '12px',
  maxWidth: '62%',
  _max1000: { flexWrap: 'wrap', gap: '4px', maxWidth: '52%' },
  _max760: { width: '100%', maxWidth: '100%', justifyContent: 'space-between' },
});
export const detail = css({
  paddingLeft: '16px',
  borderLeft: '1px solid {colors.line}',
  color: 'fg.muted',
  fontSize: '0.9rem',
  _max1000: { paddingLeft: '0', borderLeft: '0' },
  _max760: { fontSize: '0.76rem' },
});
export const middle = css({ color: 'fg.muted', fontSize: '0.9rem', fontWeight: '400' });
export const button = css({ _max760: { minHeight: '30px' } });
