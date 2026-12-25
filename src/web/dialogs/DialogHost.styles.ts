import { css } from '#css';

export const guideDialog = css({
  width: 'min(1090px, 96%)',
  maxHeight: '94dvh',
  padding: '22px clamp(18px, 2.4vw, 36px)',
  background: 'radial-gradient(ellipse at 38% 30%, #183e41, #0c252c 80%)',
  boxShadow: '0 40px 120px #010c11bb',
  scrollbarWidth: 'thin',
});

/** Lists of matches. */
export const listDialog = css({ width: 'min(760px, 95vw)' });
/** The story of a match, with both players' first words. */
export const storyDialog = css({ width: 'min(710px, 95%)' });
export const cardsDialog = css({ width: 'min(1080px, 96%)' });
