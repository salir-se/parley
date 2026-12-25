import { css } from '#css';

/** For screen readers. It stays inside its row, or it would make the row's scroller longer. */
export const spoken = css({
  position: 'absolute',
  top: '0',
  left: '0',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
});
export const row = css({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  gap: '6px 8px',
  padding: '10px 0',
  borderBlock: '1px solid {colors.line}',
  color: 'fg.muted',
  fontSize: '0.85rem',
  '& i': { width: '20px', height: '20px' },
  '& svg': { width: '14px', height: '14px' },
});
export const light = css({
  position: 'relative',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px',
});
