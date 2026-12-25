/** The four lights of a deal, and the score of a choice. */
import { defineRecipe } from '@pandacss/dev';

const on = { borderColor: 'transparent', color: 'lampInk' };

export const lampRow = defineRecipe({
  className: 'lamps',
  staticCss: ['*'],
  base: { position: 'relative', display: 'inline-flex', gap: '3px', verticalAlign: 'middle' },
});
export const lampLight = defineRecipe({
  className: 'lamp',
  staticCss: ['*'],
  base: {
    display: 'inline-grid',
    placeItems: 'center',
    flex: 'none',
    width: '15px',
    height: '15px',
    border: '1px solid #ffffff38',
    borderRadius: '4px',
    color: '#9db9b6',
    '& svg': { width: '10px', height: '10px' },
  },
  variants: {
    state: {
      missing: {},
      fine: { ...on, background: 'good' },
      trouble: { ...on, background: 'poor' },
      close: { ...on, background: 'accent' },
    },
  },
});
export const scoreBadge = defineRecipe({
  className: 'score',
  staticCss: ['*'],
  base: {
    minWidth: '31px',
    padding: '3px 4px',
    borderRadius: '7px',
    background: '#ffffff1c',
    color: 'fg',
    fontStyle: 'normal',
    fontWeight: '700',
    fontSize: '0.95rem',
    textAlign: 'center',
  },
  variants: {
    grade: {
      hidden: {},
      good: { ...on, background: 'good' },
      fair: { ...on, background: 'accent' },
      poor: { ...on, background: 'poor' },
    },
  },
});
