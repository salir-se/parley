import { css } from '#css';

export const facts = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '6px 20px',
  margin: '10px 0',
  color: 'accent',
  fontSize: '0.93rem',
});
export const about = css({ margin: '0 0 16px', color: 'fg.soft' });

export const speaker = css({
  display: 'grid',
  gridTemplateColumns: 'auto 1fr',
  alignItems: 'center',
  gap: '26px',
  padding: 'clamp(17px, 2.6vh, 28px) 0',
  borderTop: '1px solid {colors.line}',
  _inDialog: { padding: '18px 0' },
  _max570: { gap: '12px', alignItems: 'start' },
  _moving: {
    animation: 'enterTable 0.45s 0.14s ease-out backwards',
    _inDialog: { animation: 'none' },
  },
});
const smallPicture = css.raw({ width: '44px', margin: '4px 0', padding: '2px' });
export const picture = css({
  width: '84px',
  _inDialog: { width: '62px', _max570: smallPicture },
  _max570: { ...smallPicture, _before: { display: 'none' }, _after: { display: 'none' } },
});
export const identity = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '4px 12px',
});
export const name = css({ fontSize: '1.13rem' });
export const role = css({ fontSize: '0.9rem', color: 'accent' });
export const goal = css({
  fontSize: '0.96rem',
  color: '#c0d5d2',
  _max570: { fontSize: '0.88rem' },
});
export const line = css({
  margin: '7px 0 0',
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: 'clamp(1.12rem, 1.3vw, 1.35rem)',
  lineHeight: '1.33',
  _inDialog: { fontSize: '1.13rem', _max570: { fontSize: '1.04rem' } },
  _max570: { fontSize: '1.04rem' },
});

export const situation = css({
  margin: '14px 0 4px',
  padding: '12px 15px',
  borderRadius: '10px',
  background: 'surface.note',
});
export const situationName = css({ color: 'accent' });
export const level = css({
  marginLeft: '8px',
  color: 'fg.muted',
  fontSize: '0.9rem',
  whiteSpace: 'nowrap',
});
export const mood = css({ margin: '5px 0 0' });
export const tip = css({ fontStyle: 'normal', color: 'accent' });
