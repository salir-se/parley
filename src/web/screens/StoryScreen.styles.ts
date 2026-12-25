import { css } from '#css';
import { seatTag } from '@/parts/shared.styles';

export const sheet = css({
  width: 'min(820px, 100%)',
  margin: 'clamp(20px, 5vh, 60px) auto',
  padding: 'clamp(25px, 3vw, 46px)',
  border: '1px solid #d6b678',
  borderRadius: '22px',
  background: 'radial-gradient(ellipse at 10% 5%, #23484a, transparent 58%), #0b242a',
  boxShadow: 'inset 0 0 0 5px #0f292b, inset 0 0 0 6px #d6b67855, 0 12px 40px #03161e66',
  _max570: { padding: '22px 18px', margin: '12px auto' },
  _moving: { animation: 'enterTable 0.4s ease-out backwards' },
});
export const tag = css(seatTag, { display: 'flex', alignItems: 'center', gap: '8px' });
export const title = css({
  margin: '10px 0 14px',
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: 'clamp(1.7rem, 2.4vw, 2.6rem)',
  lineHeight: '1.16',
  letterSpacing: '-0.03em',
});
export const start = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '18px',
  paddingTop: '22px',
  borderTop: '1px solid {colors.line}',
});
export const invitation = css({ flex: '1 1 255px', color: 'fg.soft' });
export const startButton = css({ _max570: { width: '100%' } });
