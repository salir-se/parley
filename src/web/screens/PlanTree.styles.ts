import { css, cva } from '#css';

export const stage = css({ position: 'relative', minHeight: '100px' });
export const lines = css({
  position: 'absolute',
  inset: '0',
  width: '100%',
  height: '100%',
  overflow: 'visible',
});
export const line = cva({
  base: { fill: 'none' },
  variants: { isOpen: { true: { stroke: 'accent' }, false: { stroke: '#8fb0ae80' } } },
});
export const turn = css({
  position: 'absolute',
  zIndex: '1',
  color: 'fg.muted',
  fontSize: '0.9rem',
  fontWeight: '700',
  lineHeight: '1.3',
  textShadow: '0 0 5px #0a262d, 0 0 5px #0a262d, 0 0 5px #0a262d',
});

/** On a phone the cards are tall and narrow, with the picture on top. */
export const card = cva({
  base: {
    position: 'absolute',
    border: '1px solid {colors.line}',
    borderRadius: '10px',
    background: '#0d2f37',
    overflow: 'hidden',
    color: 'fg',
    _hover: { color: 'accent' },
    _chosen: {
      borderColor: 'accent',
      boxShadow: '0 0 0 2px {colors.accent}',
      background: 'surface.chosen',
    },
    _max700: { fontSize: '0.85rem' },
  },
  variants: {
    isTall: {
      true: {
        display: 'block',
        height: 'auto',
        padding: '0 0 6px',
        textAlign: 'center',
        zIndex: '1',
      },
      false: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        height: '52px',
        padding: '0 8px 0 0',
        textAlign: 'left',
      },
    },
  },
});
export const picture = cva({
  base: { flex: 'none', aspectRatio: 'auto', borderRadius: '0' },
  variants: {
    isTall: { true: { width: '100%', height: '25px' }, false: { width: '38px', height: '100%' } },
    isPerson: { true: {}, false: {} },
  },
  compoundVariants: [
    { isTall: false, isPerson: false, css: { backgroundSize: '410% 305%' } },
    { isTall: false, isPerson: true, css: { backgroundSize: '305% 305%' } },
    { isTall: true, isPerson: false, css: { backgroundSize: '202% 610%' } },
    { isTall: true, isPerson: true, css: { backgroundSize: '210% auto' } },
  ],
});
export const words = cva({
  base: { flex: '1', minWidth: '0', lineHeight: '1.15' },
  variants: {
    isTall: {
      true: { display: 'block', margin: '4px 1px' },
      false: {
        display: 'grid',
        gridTemplateColumns: '1fr auto',
        gap: '3px 5px',
        alignItems: 'baseline',
      },
    },
  },
});
export const name = cva({
  base: { whiteSpace: 'nowrap', _inOpenCard: { color: 'accent' } },
  variants: {
    isTall: { true: { display: 'block', fontSize: '0.8rem' }, false: { fontSize: '0.93rem' } },
  },
});
export const share = cva({
  base: { fontSize: '0.8rem', color: 'fg.muted', whiteSpace: 'nowrap', fontWeight: '400' },
  variants: { isTall: { true: { display: 'block' }, false: {} } },
});
export const lights = cva({
  base: { gridColumn: '1/-1' },
  variants: {
    isTall: {
      true: {
        gap: '2px',
        marginTop: '3px',
        '& i': { width: '11px', height: '11px', borderRadius: '3px' },
        '& svg': { width: '8px', height: '8px' },
      },
      false: {},
    },
  },
});
export const score = cva({
  variants: { isTall: { true: { display: 'inline-block', padding: '1px 6px' }, false: {} } },
});
