import { css } from '../../styled-system/css';

const note = css.raw({
  fontFamily: 'body',
  fontWeight: '400',
  fontSize: '0.86rem',
  lineHeight: '1.35',
});

export const top = css({
  gap: '12px',
  marginTop: '14px',
  _max570: { flexWrap: 'wrap', gap: '3px' },
});
export const topName = css({ display: 'flex', alignItems: 'center', gap: '9px', color: 'accent' });
export const tools = css({ gap: '12px', padding: '0', flexWrap: 'wrap', _max570: { gap: '7px' } });
export const tool = css({ _max570: { fontSize: '0.78rem' } });
export const status = css(note, { color: 'fg.muted', _max570: { fontSize: '0.78rem' } });
export const empty = css({ textAlign: 'center', padding: '32px 0 0' });

// ---------- One game ----------

export const game = css({
  display: 'grid',
  gridTemplateColumns: '78px 1fr auto auto',
  gap: '12px',
  width: '100%',
  margin: '9px 0',
  padding: '11px 15px',
  border: '1px solid {colors.line}',
  borderRadius: '12px',
  background: '#ffffff06',
  textAlign: 'left',
  _hover: { borderColor: 'accent', background: '#d3bc7d10' },
  '& > svg': { color: 'accent' },
  _max570: { gridTemplateColumns: '1fr auto auto', padding: '10px', gap: '8px' },
});
export const gamePicture = css({ _max570: { display: 'none' } });
export const gameArt = css({ border: '2px solid #d1ac6c', borderRadius: '8px' });
export const gameDetails = css(note, {
  display: 'block',
  marginTop: '3px',
  color: 'fg.muted',
  _max570: { fontSize: '0.78rem' },
});
export const gamePoints = css({
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: '1.24rem',
  lineHeight: 'normal',
  color: 'accent',
  _max570: { fontSize: '1.03rem' },
});

// ---------- Linked devices ----------

export const linkCode = css({
  margin: '12px 0 4px',
  padding: '12px',
  borderRadius: '8px',
  background: 'surface.deep',
  color: 'accent',
  fontSize: 'clamp(1rem, 4vw, 1.35rem)',
  fontVariantNumeric: 'tabular-nums',
  letterSpacing: '0.08em',
  textAlign: 'center',
  userSelect: 'all',
});
export const codeInput = css({ textTransform: 'uppercase', maxWidth: '100%', minWidth: '0' });
export const message = css(note, { color: 'accent' });
