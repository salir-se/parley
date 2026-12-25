import { defineKeyframes } from '@pandacss/dev';

export const keyframes = defineKeyframes({
  enterTable: { from: { opacity: '0', translate: '0 14px' } },
  landCard: {
    from: { opacity: '0', transform: 'translateY(14px) rotate(1deg)' },
    to: { opacity: '1', transform: 'none' },
  },
  reveal: {
    from: { transform: 'translateY(12px)', opacity: '0' },
    to: { transform: 'none', opacity: '1' },
  },
  waitDot: {
    '0%, 55%, 100%': { opacity: '0.42', transform: 'none' },
    '25%': { opacity: '1', transform: 'translateY(-5px)' },
  },
  luckFlip: {
    from: { opacity: '0', transform: 'rotateX(85deg)' },
    to: { opacity: '1', transform: 'none' },
  },
  callReply: {
    from: { boxShadow: '0 0 0 0 #edc68168' },
    to: { boxShadow: '0 0 0 11px #edc68100' },
  },
  drawHand: { from: { transform: 'translateY(25px) rotate(0deg)', opacity: '0.2' } },
  flipIn: {
    '0%': { translate: '-46cqw 20px', rotate: 'y 180deg' },
    '55%': { translate: '-8cqw -26px', rotate: 'y 90deg' },
    '100%': { translate: '0 0', rotate: 'y 0deg' },
  },
  backOff: { '0%, 54%': { opacity: '1' }, '55%, 100%': { opacity: '0' } },
});
