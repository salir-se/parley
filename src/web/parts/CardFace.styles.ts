import { css, cva } from '#css';

/** The card itself. Light slides over the one you are looking at. */
export const face = cva({
  base: {
    border: '0',
    fontWeight: '400',
    textAlign: 'center',
    _after: {
      content: '""',
      position: 'absolute',
      inset: '0',
      borderRadius: 'inherit',
      background:
        'radial-gradient(circle at var(--gx, 50%) var(--gy, 0%), #fff9 0, #fff2 28%, transparent 55%)',
      mixBlendMode: 'soft-light',
      opacity: '0',
      pointerEvents: 'none',
      transition: 'opacity 0.2s',
    },
    '&[data-shine]::after': { opacity: '1' },
  },
  variants: {
    isLucky: {
      true: { boxShadow: '0 0 0 2px {colors.accent.bright}, 0 0 26px #ffd78c80' },
      false: {},
    },
  },
});

export const picture = cva({
  base: { aspectRatio: 'auto' },
  variants: {
    look: {
      hand: { height: 'clamp(112px, 15.5vh, 172px)', _max760: { height: '118px' } },
      list: { height: '140px' },
    },
  },
});
export const paper = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  padding: '0 14px 12px',
});
export const stack = css({
  margin: '-13px auto 8px',
  fontFamily: 'body',
  fontWeight: '700',
  fontSize: '0.71rem',
  lineHeight: 'normal',
  letterSpacing: '0.08em',
});
export const name = cva({
  base: { letterSpacing: '-0.025em' },
  variants: {
    look: {
      hand: { fontSize: '1.2rem', lineHeight: '1.12' },
      list: { fontSize: '1.23rem', lineHeight: '1.1' },
    },
  },
});
export const words = cva({
  base: {
    margin: '8px 0 10px',
    fontFamily: 'serif',
    fontWeight: '400',
    textWrap: 'pretty',
  },
  variants: {
    look: {
      hand: { fontSize: '0.96rem', lineHeight: '1.28' },
      list: { fontSize: '1rem', lineHeight: '1.29' },
    },
  },
});
export const signal = cva({
  base: { marginBottom: '5px', fontWeight: 'bold', fontSize: '0.73rem' },
  variants: {
    isTwist: { true: { background: '#8d2f2f', color: '#fff' }, false: { color: '#824216' } },
  },
});
export const rule = cva({
  base: {
    width: '100%',
    margin: '0 0 8px',
    padding: '5px 8px',
    borderRadius: '7px',
    background: '#e9d9b28c',
    color: '#39413a',
    fontFamily: 'body',
    fontWeight: '400',
    lineHeight: '1.32',
    textWrap: 'pretty',
  },
  variants: { look: { hand: { fontSize: '0.78rem' }, list: { fontSize: '0.8rem' } } },
});

export const impacts = css({
  width: '100%',
  marginTop: 'auto',
  paddingTop: '6px',
  borderTop: '1px solid #9a764872',
  fontSize: '0.82rem',
  fontVariantNumeric: 'tabular-nums',
});
export const impact = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '3px',
});
export const impactName = css({
  display: 'inline',
  maxWidth: 'none',
  margin: '0',
  color: '#414637',
  fontSize: 'inherit',
  lineHeight: 'inherit',
  textWrap: 'initial',
});
export const change = cva({
  variants: {
    tone: {
      better: { color: 'print.good' },
      worse: { color: 'print.bad' },
      same: { 'article &': { color: '#555447' } },
    },
  },
});
export type Tone = 'better' | 'worse' | 'same';
