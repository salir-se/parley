import { css, cva } from '#css';

export const start = css({
  display: 'grid',
  gridTemplateColumns: '42% 54%',
  alignItems: 'center',
  gap: '4%',
  minHeight: 'calc(100svh - clamp(68px, 8.5vh, 84px) - 1px)',
  paddingTop: '7vh',
  paddingBottom: '11vh',
  _square: { paddingBottom: '10vh' },
  _max880: {
    display: 'flex',
    flexDirection: 'column-reverse',
    justifyContent: 'center',
    gap: '10px',
    paddingTop: '24px',
    paddingBottom: '40px',
  },
});

// ---------- The words and the buttons ----------

export const copy = css({ zIndex: '1', _max880: { textAlign: 'center' } });
export const kicker = css({ _max880: { justifyContent: 'center', fontSize: '0.67rem' } });
export const title = css({
  margin: '19px 0 24px',
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: 'clamp(4.5rem, 6.6vw, 7.3rem)',
  lineHeight: '1.02',
  letterSpacing: '-0.065em',
  textWrap: 'balance',
  _max880: { fontSize: 'clamp(3rem, 9vw, 4.5rem)', margin: '10px 0' },
});
export const fullStop = css({ color: 'accent', fontStyle: 'normal' });
export const text = css({
  maxWidth: '29em',
  color: '#d0dfdd',
  fontSize: 'clamp(1rem, 1.22vw, 1.32rem)',
  lineHeight: '1.55',
  textWrap: 'pretty',
  _max510: { fontSize: '0.94rem' },
});
export const choices = css({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '14px',
  maxWidth: '490px',
  marginTop: 'clamp(26px, 4.7vh, 54px)',
  _max880: { margin: '22px auto 0', gap: '10px' },
});
export const playButton = css({
  gridColumn: '1/-1',
  minHeight: '62px',
  fontSize: '1.18rem',
  _max880: { minHeight: '52px', fontSize: '1.02rem', gap: '6px' },
});
const otherChoice = css.raw({
  minHeight: '54px',
  padding: '12px 9px',
  background: '#08212a63',
  '& svg': { color: 'accent' },
  _hover: { borderColor: 'accent' },
  _max880: { fontSize: '0.9rem', gap: '6px' },
  _max510: { fontSize: '0.82rem', padding: '8px 4px', minHeight: '45px' },
});
export const choiceButton = css(otherChoice);
export const resumeButton = css(otherChoice, { gridColumn: '1/-1' });

// ---------- The cards ----------

export const hand = css({
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  aspectRatio: '1.22',
  isolation: 'isolate',
  containerType: 'inline-size',
  _max880: { width: 'min(84%, 430px)', margin: '0 auto' },
});
export const card = css({
  position: 'absolute',
  width: '39%',
  height: '66%',
  textAlign: 'center',
  transformOrigin: '50% 85%',
  transform:
    'translate(calc(var(--slot) * 6.8cqw), calc(var(--rise) * 1.5cqw - 2cqw)) rotate(calc(var(--slot) * 14deg))',
  boxShadow: '0 5px #927246, 0 8px #daba80, -5px 16px 32px #071415a8',
  transition: 'transform 0.45s',
  _max880: {
    padding: '3px',
    borderRadius: '10px',
    _before: { inset: '1px', borderRadius: '9px' },
  },
});
export const picture = cva({
  base: {
    height: '56%',
    backgroundSize: '202% 345%',
    // The cards are small here, so a lighter picture sheet will do.
    backgroundImage: 'var(--small-sheet)',
    // Big sharp screens get the full sheet.
    _sharp: { backgroundImage: 'var(--sheet)' },
  },
  variants: {
    row: {
      top: { backgroundPositionY: '3%' },
      middle: {},
      bottom: { backgroundPositionY: '97%' },
    },
  },
});
export const paper = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '0 3cqw 1cqw',
});
export const stack = css({
  position: 'absolute',
  top: '-2.2cqw',
  margin: '0',
  padding: '0.85cqw 2cqw',
  fontSize: '1.8cqw',
});
export const cardName = css({ fontSize: '3.75cqw', lineHeight: '1' });
export const cardLine = css({ maxWidth: 'none', marginTop: '1.3cqw', fontSize: '2.55cqw' });
export const star = css({ color: '#c79b56' });

const ring = css.raw({ content: '""', position: 'absolute', borderRadius: '50%' });
export const medallion = css({
  position: 'absolute',
  width: '88%',
  aspectRatio: '1',
  border: '1px solid #e6ca8540',
  borderRadius: '50%',
  boxShadow:
    '0 0 0 14px #0e373835, 0 0 0 15px #e6ca852e, 0 0 0 54px #0e373810, 0 0 0 55px #e6ca851a',
  opacity: '0.86',
  _before: {
    ...ring,
    inset: '1.5%',
    background: 'repeating-conic-gradient(#f6da9d99 0deg 0.18deg, transparent 0.18deg 3deg)',
    mask: 'radial-gradient(circle, transparent 68%, #000 68%)',
  },
  _after: {
    ...ring,
    inset: '-3%',
    background: 'repeating-conic-gradient(#f6da9d 0 0.28deg, transparent 0.28deg 30deg)',
    mask: 'radial-gradient(circle, transparent 62%, #000 62%)',
  },
});
