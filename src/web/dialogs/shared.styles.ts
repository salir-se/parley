import { css } from '#css';

/** A field with a button next to it. */
export const codeForm = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: '8px',
  marginTop: '12px',
});
