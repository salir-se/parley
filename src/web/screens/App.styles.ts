import { css } from '#css';

export const main = css({
  minWidth: '0',
  maxWidth: '100%',
  _onStart: { width: 'min(88%, 1510px)' },
  _onBoard: { width: 'min(93%, 1610px)' },
});
/** For screen readers only. */
export const spoken = css({
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
});
