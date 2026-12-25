import { css } from '../../styled-system/css';
import { action, badge, badgeInChosen } from './guide/shared.styles';

export const guide = css({
  fontSize: '1rem',
  lineHeight: '1.45',
  _max720: { fontSize: '0.92rem' },
});

export const tabs = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(5, 1fr)',
  gap: '4px',
  padding: '5px',
  border: '1px solid {colors.line}',
  borderRadius: '12px',
  background: '#061b21b0',
  _max720: { gridTemplateColumns: '1fr 1fr' },
});
export const tab = css({
  minWidth: '0',
  padding: '10px 6px',
  color: '#b9d1cf',
  _hover: { background: '#254044', color: '#ffe1a3' },
  _chosen: {
    color: 'accent',
    background: 'surface.chosen',
    boxShadow: 'inset 0 0 0 1px #e0c58d66',
    _hover: { background: '#254044', color: '#ffe1a3' },
  },
  _max720: { fontSize: '0.83rem', justifyContent: 'flex-start' },
  _max620: { _last: { gridColumn: '1/-1' } },
});
export const tabNumber = css(badge, badgeInChosen);

export const footer = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  borderTop: '1px solid {colors.line}',
  paddingTop: '16px',
  marginTop: '22px',
  _max720: { flexWrap: 'wrap', gap: '4px', paddingTop: '8px', marginTop: '14px' },
});
export const footerActions = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '12px',
  _max720: { marginLeft: 'auto' },
  _max480: { flex: '1 1 100%' },
});
const footerButton = css.raw({
  overflowWrap: 'anywhere',
  hyphens: 'auto',
  maxWidth: '100%',
  whiteSpace: 'normal',
});
export const rulesButton = css(footerButton);
export const backButton = css(action, footerButton);
export const nextButton = css(action, footerButton, { _max480: { flex: '1 1 auto' } });
