import { css } from '#css';

// ---------- Your own results ----------

export const stats = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  margin: '16px 0',
  padding: '10px 18px',
  border: '1px solid {colors.line}',
  borderRadius: '12px',
  background: 'linear-gradient(115deg, #24484a, #173438)',
  _max580: { gap: '6px', fontSize: '0.86rem', padding: '10px' },
});
export const best = css({ display: 'flex', alignItems: 'center', gap: '8px', color: 'accent' });

// ---------- The list ----------

export const row = css({
  display: 'grid',
  gridTemplateColumns: '58px 1fr auto',
  alignItems: 'center',
  gap: '12px',
  _max580: { gridTemplateColumns: '28px 1fr auto', padding: '10px', gap: '6px' },
});
export const rank = css({
  display: 'flex',
  alignItems: 'center',
  gap: '5px',
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: '1.55rem',
  lineHeight: 'normal',
  color: 'accent',
  _max580: { '& svg': { display: 'none' } },
});
export const about = css({ minWidth: '0', overflowWrap: 'anywhere' });
export const details = css({
  display: 'block',
  color: 'fg.muted',
  marginTop: '4px',
  _max580: { fontSize: '0.74rem' },
});
export const score = css({
  fontFamily: 'serif',
  fontWeight: '700',
  fontSize: '1.65rem',
  lineHeight: 'normal',
  textAlign: 'right',
  _max580: { fontSize: '1.25rem' },
});
export const outOf = css({
  display: 'inline',
  fontFamily: 'body',
  fontWeight: '400',
  fontSize: '0.9rem',
  _max580: { fontSize: '0.74rem' },
});
export const removeButton = css({
  display: 'block',
  fontFamily: 'body',
  fontWeight: '400',
  fontSize: '0.78rem',
  lineHeight: 'normal',
  minHeight: '26px',
  marginLeft: 'auto',
  _max580: { maxWidth: '65px' },
});
export const replayActions = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '12px',
  _max570: { gap: '5px' },
});
const replayAction = css.raw({
  padding: '0 10px',
  minHeight: '33px',
  _max570: { fontSize: '0.8rem' },
});
export const watchButton = css(replayAction, {
  background: '#d7bf7b12',
  border: '1px solid #e4c18575',
});
export const withdrawButton = css(replayAction, {
  background: 'none',
  border: 'none',
  color: 'fg.muted',
  fontWeight: '400',
});
export const empty = css({
  textAlign: 'center',
  padding: '32px 0 0',
  '& svg': { color: 'accent', width: '38px', height: '38px' },
});
export const emptyTitle = css({
  margin: '8px 0',
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: '1.5rem',
  lineHeight: 'normal',
});

// ---------- Choosing a list ----------

export const toolbar = css({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  _max570: { flexWrap: 'wrap' },
});
export const boardPicker = css({
  margin: '0',
  flex: '1',
  minWidth: '0',
  _max570: { minWidth: '120px' },
});
const wideButton = css.raw({
  border: '1px solid {colors.line}',
  padding: '11px 14px',
  minHeight: '44px',
});
export const replayFilter = css(wideButton, {
  _chosen: { background: '#e8c07e1a', color: 'accent', borderColor: 'accent' },
  _max570: { padding: '9px' },
});
export const exampleButton = css(wideButton, {
  width: '100%',
  marginTop: '12px',
  color: '#95e1cf',
  background: '#73ceb40e',
  _hover: { color: 'accent' },
});

// ---------- Sharing a score ----------

export const nickname = css({
  display: 'block',
  width: '100%',
  padding: '12px',
  fontFamily: 'body',
  fontSize: '1.1rem',
  lineHeight: 'normal',
  border: '1px solid {colors.line}',
  borderRadius: '10px',
  background: 'surface.field',
  color: 'white',
});
export const replayChoice = css({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '12px',
  margin: '18px 0',
  padding: '14px',
  border: '1px solid {colors.line}',
  borderRadius: '11px',
  background: '#ffffff06',
  cursor: 'pointer',
});
export const replayCheckbox = css({
  appearance: 'auto',
  accentColor: 'accent',
  width: '19px',
  height: '19px',
  minWidth: '19px',
  minHeight: '0',
  margin: '3px 0',
  padding: '0',
});
export const replayHint = css({
  display: 'block',
  marginTop: '5px',
  color: 'fg.muted',
  fontFamily: 'body',
  fontWeight: '400',
  fontSize: '0.86rem',
  lineHeight: '1.35',
});
export const earned = css({ color: 'accent' });
