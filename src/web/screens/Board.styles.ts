import { css, cva } from '#css';
import { seatTag as seatTagStyle } from '@/parts/shared.styles';

export const seatTag = css(seatTagStyle);

// ---------- The two players and their words ----------

/** After the first turn there is one line more, so everything moves closer together. */
export const scene = cva({
  base: {
    display: 'grid',
    gridTemplateColumns: '1fr 1.65fr 1fr',
    alignItems: 'center',
    gap: 'clamp(16px, 1.8vw, 32px)',
    borderBottom: '1px solid {colors.line}',
    '& > *': { minWidth: '0', maxWidth: '100%' },
    _max1020: { gridTemplateColumns: '1fr 1fr', gap: '12px' },
    _max480: { gap: '7px' },
  },
  variants: {
    isStarted: {
      true: { paddingBlock: 'clamp(10px, 1.4vh, 18px)' },
      false: {
        paddingBlock: 'clamp(18px, 2.4vh, 30px)',
        _lowWide: { paddingBlock: '15px' },
        _max1020: { paddingBlock: '12px' },
      },
    },
  },
});
export const party = cva({
  base: {
    gap: 'clamp(15px, 1.45vw, 27px)',
    _max1250: { gap: '14px' },
    _max760: { position: 'relative', display: 'grid', gap: '10px' },
    _max480: { display: 'block' },
  },
  variants: {
    place: {
      left: { _max760: { gridTemplateColumns: '48px 1fr' } },
      right: {
        flexDirection: 'row-reverse',
        textAlign: 'right',
        _max760: { gridTemplateColumns: '1fr 48px' },
      },
    },
  },
});
export const portrait = cva({
  base: {
    width: 'clamp(78px, 6.6vw, 120px)',
    _lowWide: { width: 'clamp(75px, 6.9vw, 100px)' },
    _max1250: { width: '65px' },
    _max760: { width: '43px', padding: '2px', _after: { display: 'none' } },
    _max480: { display: 'none' },
  },
  variants: {
    place: {
      left: {},
      right: {
        margin: '0 7px 0 0',
        _max760: { gridColumn: '2', gridRow: '1', justifySelf: 'end' },
      },
    },
  },
});
export const partyName = cva({
  base: {
    margin: '4px 0 7px',
    fontSize: 'clamp(1.25rem, 1.45vw, 1.7rem)',
    _max1250: { fontSize: '1.13rem' },
    _max760: { fontSize: '1rem' },
    _max480: { margin: '2px 0' },
  },
  variants: { place: { left: {}, right: { justifyContent: 'flex-end' } } },
});
export const partyGoal = css({
  color: '#bfd0ce',
  fontSize: 'clamp(0.85rem, 0.86vw, 1rem)',
  lineHeight: '1.35',
  _max1250: { fontSize: '0.78rem' },
  _max760: { fontSize: '0.75rem', lineHeight: '1.2' },
});

export const exchange = css({
  padding: '4px 1.6vw',
  borderInline: '1px solid {colors.line}',
  textAlign: 'center',
  _max1020: { gridRow: '2', gridColumn: '1/-1', borderInline: '0', padding: '8px' },
});
export const words = cva({
  base: {
    marginInline: 'auto',
    fontFamily: 'serif',
    fontWeight: '400',
    lineHeight: '1.25',
    letterSpacing: '-0.02em',
    textWrap: 'balance',
  },
  variants: {
    isStarted: {
      true: { marginBlock: '5px', fontSize: 'clamp(1.09rem, 1.22vw, 1.44rem)' },
      false: {
        marginBlock: '7px 10px',
        fontSize: 'clamp(1.16rem, 1.34vw, 1.65rem)',
        _lowWide: { fontSize: 'clamp(1.13rem, 1.3vw, 1.4rem)' },
        _max1020: { fontSize: '1.1rem' },
      },
    },
  },
});
export const facts = css({
  color: '#d5e5e0',
  fontSize: 'clamp(0.85rem, 0.86vw, 1rem)',
  lineHeight: '1.35',
  _max1250: { fontSize: '0.81rem' },
});
export const wordsBefore = css({
  margin: '0 auto 9px',
  color: '#c3d6d4',
  fontSize: '0.92rem',
  lineHeight: '1.32',
  textWrap: 'balance',
});
export const speakerBefore = css({ marginRight: '5px', color: '#e3e6dc' });

// ---------- News: luck, new cards and a call to sign ----------

export const note = cva({
  base: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    margin: '8px 0',
    padding: '10px 16px',
    borderRadius: '12px',
    color: '#1d2f2c',
    _moving: { animation: 'luckFlip 0.6s cubic-bezier(0.2, 0.9, 0.3, 1.2) both' },
  },
  variants: {
    tone: {
      good: { background: '#ffe6a6', boxShadow: '0 0 22px #ffd78c70' },
      bad: { background: '#e5dcd3' },
    },
  },
});
export const noteSign = css({ fontStyle: 'normal', fontSize: '1.6rem', lineHeight: '1' });
export const noteTitle = cva({
  variants: { tone: { good: { color: 'print.good' }, bad: { color: 'print.bad' } } },
});
export const newCard = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '7px',
  margin: '8px 0',
  color: '#f0dfb6',
  fontSize: '0.93rem',
  '& b': { color: 'accent.bright' },
});
export const signingCall = css({
  gap: '12px',
  marginTop: '12px',
  padding: '16px 21px',
  border: '1px solid #e6ca8e50',
  borderRadius: '15px',
  background: '#081e26b0',
});

export const waiting = css({ padding: '32px 0', color: 'fg.muted', textAlign: 'center' });
export const dot = css({
  display: 'inline-block',
  width: '7px',
  height: '7px',
  margin: '0 3px',
  borderRadius: '50%',
  background: 'accent',
  _moving: {
    animationName: 'waitDot',
    animationDuration: '1.15s',
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
    '&:nth-child(2)': { animationDelay: '0.15s' },
    '&:nth-child(3)': { animationDelay: '0.3s' },
  },
});
