import { css } from '../../styled-system/css';

export const pane = css({
  minWidth: '0',
  maxWidth: '100%',
  padding: '20px 24px',
  border: '1px solid {colors.line}',
  borderRadius: '16px',
  background: '#071d2480',
  _max700: { padding: '13px' },
});
export const head = css({ gap: '8px', flexWrap: 'wrap' });
export const heading = css({ _max700: { fontSize: '1.16rem' } });
export const helpButton = css({ _max700: { fontSize: '0.85rem' } });

export const said = css({ color: 'fg.muted', margin: '10px 0 16px' });
export const quote = css({
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: '1.15rem',
  lineHeight: '1.35',
  color: 'fg',
  quotes: "'“' '”'",
});
export const verdict = css({
  background: 'surface.note',
  borderRadius: '10px',
  padding: '13px 16px',
  margin: '14px 0',
  lineHeight: '1.5',
  '& strong': { color: 'accent', fontSize: '1.12rem' },
});

export const replies = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '10px',
  margin: '0 0 16px',
});
export const repliesLabel = css({ _max760: { width: '100%' } });
export const reply = css({
  flex: '1',
  minHeight: '44px',
  margin: '0',
  justifyContent: 'center',
  _chosen: { borderColor: 'accent', background: 'surface.chosen' },
  _max760: { fontSize: '0.88rem', padding: '8px 4px' },
});

export const terms = css({
  gap: '12px',
  margin: '14px 0',
  '& select': { minWidth: '0', maxWidth: '100%', margin: '0', width: '50%' },
  _max760: { gap: '6px', '& select': { fontSize: '0.85rem', padding: '8px' } },
  _max400: { flexDirection: 'column', gap: '0', '& select': { width: '100%' } },
});

export const end = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '15px',
  marginTop: '16px',
  paddingTop: '16px',
  borderTop: '1px solid {colors.line}',
  color: '#c2d5d3',
  fontSize: '1rem',
  lineHeight: '1.42',
  _max760: { display: 'grid', alignItems: 'stretch' },
});
export const lightRules = css({ '& > span': { marginRight: '6px' } });
export const actions = css({
  display: 'flex',
  flex: 'none',
  gap: '10px',
  _max760: { flexDirection: 'column', alignItems: 'stretch' },
});
export const action = css({
  margin: '0',
  _max760: { width: '100%' },
  _max700: { fontSize: '0.85rem' },
});
