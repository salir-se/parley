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
});
