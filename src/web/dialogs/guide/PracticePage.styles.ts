import { css, cva } from '../../../styled-system/css';
import { choice, chosen, subheading } from './shared.styles';

export const prompt = css({
  display: 'flex',
  alignItems: 'center',
  gap: '18px',
  marginTop: '20px',
});
export const promptPicture = css({
  width: '70px',
  border: '1px solid {colors.accent}',
  _max720: { width: '45px' },
});
export const question = css(subheading, {
  margin: '5px 0 0',
  _max720: { fontSize: '1.1rem' },
});

export const options = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: '14px',
  _max980: { gap: '9px' },
  _max720: { gridTemplateColumns: '1fr' },
});
const optionText = css.raw({
  justifyContent: 'flex-start',
  textAlign: 'left',
  fontSize: '0.95rem',
  fontWeight: '400',
});
export const reply = css(optionText, choice, {
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '4px',
  padding: '12px 15px',
  _hover: chosen,
  _chosen: chosen,
  _max720: { padding: '9px 12px', gap: '2px' },
});
export const replyName = css({ color: 'accent' });

const lifted = css.raw({
  boxShadow: '0 0 0 2px #0e282c, 0 0 0 4px {colors.accent}, 0 0 18px #f5cd8155',
  color: '#182b2e',
  transform: 'translateY(-3px)',
});
export const card = css(optionText, {
  display: 'grid',
  gridTemplateColumns: '31% 1fr',
  flexDirection: 'column',
  alignItems: 'stretch',
  gap: '0',
  padding: '0',
  overflow: 'hidden',
  background: '#fbeac8',
  color: '#182b2e',
  border: '3px solid #caa264',
  boxShadow: '0 3px #8e6e45',
  borderRadius: '12px',
  _hover: lifted,
  _chosen: { ...lifted, background: '#fff7dd' },
  _max980: { display: 'flex' },
  _max720: { display: 'grid', gridTemplateColumns: '25% 1fr' },
});
export const cardPicture = cva({
  base: {
    aspectRatio: 'auto',
    backgroundSize: '310% 304%',
    backgroundPositionX: '12%',
    _max980: { height: '85px', backgroundSize: '202% auto', backgroundPositionX: '1%' },
    _max720: { height: 'auto', backgroundSize: '305% 303%', backgroundPositionX: '12%' },
  },
  variants: {
    /** The first and the last row of the sheet need a small shift. */
    row: {
      top: { _max980: { backgroundPositionY: '8%' }, _max720: { backgroundPositionY: '1%' } },
      middle: {},
      bottom: { _max980: { backgroundPositionY: '92%' }, _max720: { backgroundPositionY: '99%' } },
    },
  },
});
export const cardWords = css({ padding: '10px 12px' });
export const cardName = css({
  display: 'block',
  fontFamily: 'serif',
  fontWeight: '700',
  fontSize: '1.06rem',
  lineHeight: 'normal',
  marginBottom: '5px',
});

export const result = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  background: '#081c2288',
  border: '1px solid {colors.line}',
  padding: '15px 19px',
  borderRadius: '12px',
  minHeight: '90px',
  marginTop: '20px',
  color: '#cfdfdd',
  _max720: { flexDirection: 'column', alignItems: 'stretch' },
});
export const effect = css({ color: 'accent' });
