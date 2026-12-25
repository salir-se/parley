import { css } from '#css';

// ---------- Waiting for a friend online ----------

export const lobby = css({
  maxWidth: '730px',
  margin: '6vh auto 20px',
  padding: 'clamp(18px, 4vw, 48px)',
  border: '1px solid {colors.line}',
  borderRadius: '16px',
  background: '#071d248f',
  textAlign: 'center',
});
export const lobbyTitle = css({ justifyContent: 'center', margin: '15px 0' });
export const lobbyText = css({
  margin: '12px auto',
  color: '#d1e4dc',
  overflowWrap: 'anywhere',
});
export const roomCode = css({
  margin: '22px 0',
  color: 'accent',
  fontFamily: 'monospace',
  fontWeight: '700',
  fontSize: 'clamp(1.25rem, 3vw, 2.1rem)',
  lineHeight: 'normal',
  letterSpacing: '0.13em',
});
export const link = css({
  width: '100%',
  fontSize: '0.87rem',
  _focus: { outline: '2px solid {colors.accent}' },
});

// ---------- Passing the screen over ----------

export const handOver = css({ padding: '32px 0', color: 'fg.muted', textAlign: 'center' });
export const nextPlayer = css({
  width: '124px',
  margin: '12px auto',
  border: '1px solid {colors.accent}',
  _moving: { animation: 'landCard 0.45s ease-out both' },
});
export const nextName = css({
  marginBottom: '20px',
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: '2.2rem',
  lineHeight: 'normal',
});
export const showCards = css({ marginTop: '20px' });

// ---------- The story's name, above the board ----------

export const storyButton = css({
  gap: '9px',
  _max850: {
    display: 'grid',
    gridTemplateColumns: 'auto 1fr',
    gap: '3px 6px',
    '& > svg': { gridRow: '1/3' },
  },
  _max760: { maxWidth: '71%', fontSize: '0.94rem' },
});
export const storyName = css({ _max850: { gridColumn: '2' } });
export const storyHint = css({
  flex: 'none',
  color: 'accent',
  fontSize: '0.82rem',
  textDecoration: 'underline',
  textUnderlineOffset: '4px',
  'button:hover > &': { color: 'white' },
  _max850: { gridColumn: '2', textAlign: 'left' },
});
