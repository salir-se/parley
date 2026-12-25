import { css, cva } from '#css';

const swipedRow = css.raw({
  display: 'flex',
  alignItems: 'stretch',
  minHeight: '0',
  overflow: 'auto',
  scrollSnapType: 'x proximity',
});
export const hand = css({
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  minHeight: 'clamp(398px, 45vh, 510px)',
  padding: '14px 0 62px',
  containerType: 'inline-size',
  isolation: 'isolate',
  _lowWide: { minHeight: '375px', padding: '10px 0 46px' },
  _tablet: { ...swipedRow, gap: '16px', padding: '16px 18px 24px', scrollPadding: '18px' },
  _max760: { ...swipedRow, gap: '14px', padding: '15px 16px 21px', scrollPadding: '16px' },
});

/**
 * Fan positions keep the exposed edge of every card clickable. In a row the cards lie side by
 * side, so nothing may tilt or lift them.
 */
export const card = cva({
  base: {
    '--size': 'min(calc((100cqw - 24px)/(1 + .6*var(--steps))),290px)',
    '--step': 'min(calc((100cqw - var(--size) - 24px)/var(--steps)),calc(var(--size) + 10px))',
    '--x': 'calc(var(--pos)*var(--step))',
    '--y': 'calc(var(--drop)*var(--step)*.013)',
    position: 'relative',
    gridArea: '1/1',
    alignSelf: 'stretch',
    width: 'var(--size)',
    transition: 'transform 0.2s cubic-bezier(0.2, 0.8, 0.3, 1), box-shadow 0.2s',
    _lowWide: { minHeight: '304px' },
    _tablet: { '--size': '240px', flex: 'none', minHeight: '330px', scrollSnapAlign: 'center' },
    _max760: {
      '--size': 'clamp(225px,65cqw,275px)',
      flex: 'none',
      minHeight: '282px',
      scrollSnapAlign: 'center',
    },
  },
  variants: {
    isChosen: {
      true: {
        zIndex: '22',
        transform:
          'translate(var(--x), var(--y)) perspective(900px) rotateX(var(--tx, 0deg)) rotateY(var(--ty, 0deg)) scale(1.035)',
        _tablet: { transform: 'translateY(-4px)' },
        _max760: { transform: 'translateY(-3px)' },
      },
      false: {
        zIndex: 'var(--z)',
        transform:
          'translate(var(--x), var(--y)) rotate(calc(var(--pos) * 1.5deg)) scale(calc(1 - 0.028 * var(--far)))',
        _tablet: { transform: 'none' },
        _max760: { transform: 'none' },
        _peeking: {
          zIndex: '24',
          transform:
            'translate(var(--x), calc(var(--y) - 6px)) perspective(900px) rotateX(var(--tx, 0deg)) rotateY(var(--ty, 0deg)) scale(1.035)',
          boxShadow: '0 0 0 2px {colors.accent}, 0 22px 38px #000a',
          _tablet: { transform: 'none' },
          _max760: { transform: 'none' },
        },
      },
    },
    /** Only in the hand: a copy of a card also flies to the table. */
    arrives: {
      dealt: {
        _moving: {
          _inHand: {
            animation: 'drawHand 0.32s ease-out calc((var(--pos) + 2) * 45ms) backwards',
          },
        },
      },
      flipped: {
        _moving: {
          _inHand: { animation: 'flipIn 0.62s cubic-bezier(0.2, 0.8, 0.3, 1) both' },
        },
      },
      still: {},
    },
  },
});
/** A new card comes off the stack face down and turns over. */
export const back = css({
  position: 'absolute',
  inset: '0',
  zIndex: '5',
  border: '7px solid #d9b978',
  borderRadius: 'inherit',
  background: 'repeating-linear-gradient(45deg, #17443f 0 9px, #1d524b 9px 18px)',
  boxShadow: 'inset 0 0 0 2px #17302f',
  opacity: '0',
  pointerEvents: 'none',
  _moving: { _inHand: { animation: 'backOff 0.62s linear both' } },
});
export const newLabel = css({
  position: 'absolute',
  top: '16px',
  left: '50%',
  zIndex: '2',
  transform: 'translateX(-50%)',
  padding: '4px 8px',
  borderRadius: '12px',
  background: 'accent.bright',
  boxShadow: '0 1px 5px #0006',
  color: '#17302f',
  fontFamily: 'body',
  fontWeight: '700',
  fontSize: '0.72rem',
  lineHeight: 'normal',
});
export const rank = cva({
  base: {
    position: 'absolute',
    top: '14px',
    minWidth: '34px',
    padding: '6px',
    border: '1px solid #edd293',
    borderRadius: '6px',
    background: '#14282ae6',
    color: '#ffdda0',
    fontFamily: 'serif',
    fontWeight: 'bold',
    fontSize: '0.9rem',
    lineHeight: 'normal',
  },
  variants: { corner: { left: { left: '14px' }, right: { right: '14px' } } },
});
export const tick = css({
  position: 'absolute',
  top: '-9px',
  right: '-9px',
  display: 'grid',
  placeItems: 'center',
  width: '30px',
  height: '30px',
  border: '2px solid #173238',
  borderRadius: '50%',
  background: 'linear-gradient(#ffebaa, #e6b35c)',
  boxShadow: '0 2px 8px #1116',
  color: 'print',
  '& svg': { strokeWidth: '3' },
});
