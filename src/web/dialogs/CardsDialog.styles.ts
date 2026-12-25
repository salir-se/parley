import { css } from '#css';

export const tabs = css({ gap: '6px', margin: '18px 0', flexWrap: 'wrap' });
export const tab = css({
  padding: '9px 13px',
  border: '1px solid {colors.line}',
  fontSize: '0.9rem',
  _chosen: { color: 'accent', background: '#d6b57118', borderColor: '#d6b57199' },
  _max640: { padding: '8px', fontSize: '0.81rem' },
});
export const intro = css({ gap: '16px', marginBottom: '16px' });
export const stackTitle = css({ color: 'accent' });
export const introNote = css({ color: 'fg.muted' });
export const cards = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: '18px',
  padding: '0 4px 10px',
  _max1000: { gridTemplateColumns: 'repeat(2, 1fr)' },
  _max760: { gridTemplateColumns: '1fr' },
});
export const card = css({ width: '100%', margin: '0', padding: '5px' });
