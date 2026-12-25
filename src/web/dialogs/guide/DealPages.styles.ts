import { css, cva } from '../../../styled-system/css';
import { choice, chosen, pageHeading } from './shared.styles';

export const title = css(pageHeading);
export const lead = css({
  margin: '0',
  maxWidth: '84ch',
  color: '#d4e4e0',
  textWrap: 'pretty',
});

// ---------- The goal ----------

export const players = css({
  display: 'grid',
  gridTemplateColumns: '1fr 100px 1fr',
  alignItems: 'center',
  gap: '14px',
  margin: '22px 0',
  borderBlock: '1px solid #dfc58742',
  padding: '22px 0',
  _max980: { gridTemplateColumns: '1fr 1fr', gap: '24px' },
  _max720: { margin: '12px 0', padding: '12px 0', gap: '12px' },
});
export const player = css({
  display: 'flex',
  alignItems: 'center',
  gap: '18px',
  _last: { flexDirection: 'row-reverse', textAlign: 'right' },
  _max980: { gap: '12px' },
  _max720: { display: 'block', textAlign: 'center', _last: { textAlign: 'center' } },
});
export const playerPicture = css({
  width: 'clamp(95px, 10.6vw, 133px)',
  border: '3px solid #15353a',
  boxShadow: '0 0 0 1px #debe7b, 0 0 0 5px #0e292f, 0 0 0 6px #d4bc7660',
  margin: '6px',
  _max980: { width: '80px' },
  _max720: { margin: '6px auto 12px' },
});
export const playerName = css({
  display: 'block',
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: '1.4rem',
  lineHeight: 'normal',
  margin: '4px 0 6px',
  _max720: { fontSize: '1.1rem' },
});
export const playerWords = css({
  margin: '0',
  fontSize: '1rem',
  color: '#c9dcda',
  '& b': { color: '#ffe3a7' },
  _max720: { fontSize: '0.88rem' },
});
export const shirt = css({
  width: '90px',
  justifySelf: 'center',
  filter: 'drop-shadow(0 6px 6px #02181d66)',
  _max980: { display: 'none' },
});

export const priceRow = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  _max720: { flexDirection: 'column', alignItems: 'stretch' },
});
export const priceQuestion = css({
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: '1.35rem',
  lineHeight: 'normal',
  _max720: { fontSize: '1.13rem', textAlign: 'center' },
});
export const prices = css({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  _max720: { justifyContent: 'center' },
});
export const price = css(choice, {
  fontFamily: 'serif',
  fontWeight: '700',
  fontSize: '1.35rem',
  lineHeight: 'normal',
  width: '98px',
  padding: '9px',
  _hover: chosen,
  _chosen: chosen,
  _max720: { flex: '1', width: 'auto' },
});

export const tip = cva({
  base: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    border: '1px solid',
    borderRadius: '12px',
    marginTop: '16px',
    padding: '13px 17px',
    minHeight: '70px',
    '& :is(svg, b)': { color: 'accent' },
  },
  variants: {
    tone: {
      plain: { background: '#091e2480', borderColor: '#b1dbd529', color: '#d5e5e0' },
      good: { background: '#1b564647', borderColor: '#76d6a960', color: '#c5f8dc' },
    },
  },
  defaultVariants: { tone: 'plain' },
});

// ---------- How to win ----------

export const steps = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, 1fr)',
  gap: '15px',
  marginTop: '20px',
  _max720: { gridTemplateColumns: '1fr 1fr', gap: '8px' },
});
export const step = css({
  minWidth: '0',
  border: '1px solid #bdaf7755',
  background: 'surface.tile',
  borderRadius: '12px',
  overflow: 'hidden',
});
export const stepPicture = cva({
  base: {
    height: '115px',
    aspectRatio: 'auto',
    backgroundSize: '202% auto',
    _max720: { height: 'auto', aspectRatio: '1.65' },
  },
  variants: { isLow: { true: { backgroundPositionY: '94%' }, false: {} } },
});
export const stepName = css({
  display: 'block',
  margin: '12px 14px 5px',
  color: 'accent',
  _max720: { margin: '9px', fontSize: '0.87rem' },
});
export const stepWords = css({
  margin: '0 14px 16px',
  fontSize: '0.93rem',
  _max720: { margin: '9px', fontSize: '0.87rem' },
});
export const hook = css({
  margin: '16px 0 0',
  fontSize: '0.95rem',
  color: '#bed3d1',
  '& b': { color: 'accent' },
  _max720: { fontSize: '0.88rem' },
});
