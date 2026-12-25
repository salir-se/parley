import { css, cva } from '../../../styled-system/css';
import { badge, label, small, subheading } from './shared.styles';

export const example = css({
  display: 'grid',
  gap: '12px',
  margin: '14px 0',
  padding: '14px 16px',
  border: '1px solid {colors.line}',
  borderRadius: '12px',
  background: 'choice',
});
export const maya = css({ margin: '0' });
export const quote = css({
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: '1.1rem',
  lineHeight: 'normal',
  quotes: "'“' '”'",
});

export const options = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
  gap: '9px',
  _max760: { gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: '6px' },
});
export const option = css({
  display: 'block',
  padding: '0 0 9px',
  overflow: 'hidden',
  border: '1px solid {colors.choice.line}',
  borderRadius: '10px',
  background: '#0d2b32',
  color: '#e4efec',
  textAlign: 'center',
  _hover: { color: 'accent' },
  _chosen: {
    borderColor: 'accent',
    boxShadow: '0 0 0 2px {colors.accent}',
    background: 'surface.chosen',
  },
  // Three cards in the first row and two in the second.
  _max760: { gridColumn: 'span 2', '&:nth-child(n + 4)': { gridColumn: 'span 3' } },
});
export const optionPicture = css({
  height: '54px',
  aspectRatio: 'auto',
  backgroundSize: '202% 330%',
  _max760: { height: '38px' },
});
export const optionName = css({ display: 'block', margin: '7px 2px 5px', fontSize: '0.92rem' });
export const optionScore = css({ display: 'inline-block' });
export const verdict = css({
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  background: 'surface.note',
  borderRadius: '9px',
  padding: '11px 13px',
  lineHeight: '1.45',
});

export const parts = css({
  display: 'grid',
  gap: '9px',
  listStyle: 'none',
  margin: '14px 0',
  padding: '0',
});
export const part = css({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '10px',
  lineHeight: '1.45',
});
export const partNumber = css(badge, {
  border: '0',
  background: 'accent',
  fontSize: '0.8rem',
  color: '#102a2e',
});
export const partName = css({ color: 'accent' });

export const lightsHeading = css(subheading);
export const lightsWords = css({ margin: '0 0 12px' });

// ---------- Two talks, played to the end ----------

export const talks = css({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '14px',
  _max760: { gridTemplateColumns: '1fr' },
});
export const talk = css({
  minWidth: '0',
  padding: '12px 14px',
  border: '1px solid {colors.line}',
  borderRadius: '12px',
  background: 'surface.tile',
});
export const talkName = cva({
  base: { ...label, margin: '0 0 10px', fontSize: '0.95rem' },
  variants: { style: { good: { color: 'good' }, poor: { color: 'poor' } } },
});
export const turns = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '4px',
});
export const turn = css({
  minWidth: '0',
  overflowWrap: 'anywhere',
  hyphens: 'auto',
  textAlign: 'center',
  fontSize: '0.86rem',
  lineHeight: '1.25',
  _max480: { flex: '1 1 0' },
});
export const turnLights = cva({
  base: {
    display: 'grid',
    gridTemplateColumns: '20px 20px',
    gap: '3px',
    width: 'max-content',
    margin: '0 auto 6px',
    padding: '4px',
    border: '2px solid',
    borderRadius: '8px',
    '& i': { width: '20px', height: '20px' },
    '& svg': { width: '14px', height: '14px' },
  },
  variants: {
    end: {
      none: { borderColor: '#7f9f9c' },
      deal: { borderColor: 'accent', boxShadow: '0 0 0 2px {colors.accent}' },
      lost: { borderColor: 'poor', boxShadow: '0 0 0 2px {colors.poor}' },
    },
  },
  defaultVariants: { end: 'none' },
});
export const turnName = cva({
  base: { display: 'block' },
  variants: { end: { none: {}, deal: { color: 'accent' }, lost: { color: 'poor' } } },
  defaultVariants: { end: 'none' },
});
export const turnPlayer = css(small, { display: 'block' });
export const arrow = css({ color: 'fg.muted', _max480: { marginTop: '14px' } });
