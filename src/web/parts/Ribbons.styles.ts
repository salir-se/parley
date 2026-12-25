import { css } from '../../styled-system/css';

export const ribbons = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '5px',
  margin: '9px 0',
});
export const ribbon = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  padding: '4px 8px',
  border: '1px solid #d5bd8433',
  borderRadius: '20px',
  background: '#d9ae5314',
  color: '#edcf94',
  fontSize: '0.81rem',
  // In the leaderboard they stand in a narrow column.
  _max580: { 'article &': { fontSize: '0.74rem' } },
});

/** How the deal's value is shared: the seller's part on the buyer's. */
export const split = css({
  height: '17px',
  margin: '14px 0',
  borderRadius: '16px',
  background: '#d6ae6e',
  overflow: 'hidden',
});
export const sellerShare = css({ height: '100%', background: '#75d7b6' });
