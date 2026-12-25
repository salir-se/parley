import { cva } from '../../styled-system/css';

/** The guide is a large dialog, so its title row is larger too. */
export const titleRow = cva({
  variants: { look: { plain: {}, guide: { padding: '0 0 15px', borderBottom: 'none' } } },
});
export const heading = cva({
  variants: { look: { plain: {}, guide: { fontSize: 'clamp(1.55rem, 2.2vw, 2rem)' } } },
});
export const closeButton = cva({
  variants: {
    look: {
      plain: {},
      guide: { width: '36px', border: '1px solid {colors.line}', borderRadius: '50%' },
    },
  },
});
