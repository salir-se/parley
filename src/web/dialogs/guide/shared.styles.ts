/** What the pages of the guide have in common. */
import { css } from '../../../styled-system/css';

export const small = css.raw({
  color: 'accent',
  fontSize: '0.77rem',
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  fontWeight: 'bold',
});
export const smallText = css(small);

export const pageHeading = css.raw({
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: 'clamp(1.55rem, 2.3vw, 2rem)',
  lineHeight: '1.16',
  letterSpacing: '-0.03em',
  color: 'fg',
  margin: '24px 0 8px',
  _max720: { fontSize: '1.4rem' },
});
export const subheading = css.raw({
  margin: '0',
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: '1.42rem',
  lineHeight: '1.2',
  letterSpacing: '-0.02em',
});
export const label = css.raw({ fontSize: '1rem', margin: '18px 0 10px' });
export const labelText = css(label);

/** Main and second buttons are smaller in the guide than in other dialogs. */
export const action = css.raw({
  width: 'auto',
  margin: '0',
  minHeight: '44px',
  fontSize: '0.96rem',
  padding: '10px 22px',
  _max720: { padding: '10px 13px', fontSize: '0.87rem' },
});
export const actionButton = css(action);

/** Everything you can choose looks the same on every page. */
export const choice = css.raw({
  border: '1px solid {colors.choice.line}',
  background: 'choice',
  color: 'choice.fg',
});
export const chosen = css.raw({
  borderColor: '#f1c47b',
  background: '#fad79b14',
  color: 'accent',
  boxShadow: 'inset 0 0 0 1px #facf862e',
});

/** A number in a circle. */
export const badge = css.raw({
  fontStyle: 'normal',
  display: 'grid',
  placeItems: 'center',
  flexShrink: '0',
  width: '23px',
  height: '23px',
  border: '1px solid #c0ddd450',
  borderRadius: '50%',
  fontFamily: 'body',
  fontWeight: '700',
  fontSize: '0.79rem',
  lineHeight: 'normal',
});
export const badgeInChosen = css.raw({
  _inChosen: { borderColor: 'transparent', background: 'accent', color: '#102a2e' },
});
