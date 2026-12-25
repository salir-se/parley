/** The picture sheets, portraits and the card itself. */
import { defineRecipe } from '@pandacss/dev';

export const artSheet = defineRecipe({
  className: 'art',
  staticCss: ['*'],
  base: {
    flex: 'none',
    width: '100%',
    aspectRatio: '1.5',
    backgroundRepeat: 'no-repeat',
    backgroundSize: '202% 303%',
    backgroundPosition: '0.5% 0.25%',
  },
  variants: {
    sheet: {
      seller: { backgroundImage: 'var(--sheet)' },
      buyer: { backgroundImage: 'var(--buyer-sheet)' },
      /** Most cards have a picture of their own. */
      own: {},
    },
    part: {
      ask: {},
      benefit: { backgroundPosition: '99.6% 0.25%' },
      proof: { backgroundPosition: '0.5% 50%' },
      price: { backgroundPosition: '99.6% 50%' },
      sign: { backgroundPosition: '0.5% 99.8%' },
      person: {
        aspectRatio: '1',
        borderRadius: '50%',
        backgroundPosition: '84% 99.9%',
        backgroundSize: '305% 305%',
      },
    },
  },
});

export const portraitFrame = defineRecipe({
  className: 'portrait',
  staticCss: ['*'],
  base: {
    position: 'relative',
    flex: 'none',
    marginLeft: '7px',
    padding: '5px',
    border: '1px solid #eac382',
    borderRadius: '50%',
    boxShadow: '0 8px 26px #011b207a, 0 0 0 5px #0f2c31, 0 0 0 6px #cfb98261',
    _before: {
      content: '""',
      position: 'absolute',
      inset: '-14px',
      transform: 'rotate(-25deg)',
      border: '1px dashed #dfc58861',
      borderRadius: '50%',
      maskImage: 'linear-gradient(90deg, transparent 3%, #000 38%, #000 80%, transparent)',
    },
    _after: {
      content: '"✦"',
      position: 'absolute',
      bottom: '-16px',
      left: '50%',
      transform: 'translateX(-50%)',
      width: '30px',
      border: '1px solid #c69b58',
      borderRadius: '50%',
      background: '#10282b',
      color: 'accent',
      fontSize: '20px',
      lineHeight: '30px',
      textAlign: 'center',
    },
    _max660: {
      marginLeft: '4px',
      padding: '3px',
      _before: { display: 'none' },
      _after: { width: '22px', fontSize: '15px', lineHeight: '22px' },
    },
  },
});

export const cardFrame = defineRecipe({
  className: 'card',
  staticCss: ['*'],
  base: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    gap: '0',
    padding: '6px',
    border: '0',
    borderRadius: '15px',
    background: 'linear-gradient(130deg, #f6dfad, #bf965d 24%, #f6e5bb 44%, #d1a96e 70%, #ffe8b1)',
    boxShadow: '0 4px #785a35, 0 8px 18px #01101494',
    isolation: 'isolate',
    transition: 'transform 0.2s, box-shadow 0.2s',
    _before: {
      content: '""',
      position: 'absolute',
      inset: '3px',
      border: '1px solid #815d32',
      borderRadius: '13px',
      pointerEvents: 'none',
    },
    _chosen: {
      boxShadow:
        '0 0 0 2px #0f3538, 0 0 0 4px {colors.accent.bright}, 0 2px 24px #f9cc755c, 0 7px #806437',
    },
    '@media (hover: hover)': {
      '&[aria-pressed="false"]:hover': { boxShadow: '0 4px #a98759, 0 9px 22px #041418' },
    },
    _max960: { padding: '4px' },
    _max800: { padding: '5px' },
    '& .art': {
      position: 'relative',
      borderRadius: '10px 10px 0 0',
      boxShadow: 'inset 0 0 0 1px #604a30',
      _after: {
        content: '""',
        position: 'absolute',
        inset: '5px',
        border: '1px solid #ffefbd83',
        borderBottom: 'none',
        borderRadius: '6px 6px 0 0',
      },
      _lowCard: { aspectRatio: '1.75', backgroundSize: '202% 352%' },
    },
    '& .art.art--part_sign': { _lowCard: { backgroundPositionY: '97%' } },
    '& .art.art--sheet_own': {
      backgroundSize: 'cover',
      backgroundPositionX: '50%',
      backgroundColor: 'var(--s, #14605c)',
    },
  },
});
/** The paper under the picture. `strong` is the card's name and `span` its smaller words. */
export const cardPaper = defineRecipe({
  className: 'paper',
  staticCss: ['*'],
  base: {
    position: 'relative',
    flex: '1',
    width: '100%',
    border: '1px solid #997444',
    borderTop: 'none',
    borderRadius: '0 0 10px 10px',
    background: 'linear-gradient(100deg, #efdfbb, #fff6de 48%, #f5e8ca)',
    color: 'print',
    '& strong': {
      display: 'block',
      fontFamily: 'serif',
      fontWeight: '700',
      fontSize: 'clamp(1.06rem, 1.52vw, 1.4rem)',
      lineHeight: '1.13',
      letterSpacing: '-0.05em',
      _max960: { fontSize: '1.05rem' },
      _max660: { fontSize: '1rem' },
    },
    '& span': {
      display: 'block',
      maxWidth: '180px',
      margin: '8px auto 0',
      color: '#3b4139',
      fontFamily: 'body',
      fontWeight: '400',
      fontSize: '0.95rem',
      lineHeight: '1.32',
      textWrap: 'balance',
      _lowCard: { marginTop: '6px' },
      _max1100: { fontSize: '0.9rem' },
      _max960: { fontSize: '0.875rem' },
      _max660: { marginTop: '4px' },
    },
    // The serif font has no Russian letters.
    '[lang="ru"] & strong': {
      fontFamily: 'Georgia, serif',
      fontSize: 'clamp(1rem, 1.35vw, 1.23rem)',
      letterSpacing: '-0.03em',
    },
    _max1100: { paddingInline: '6px' },
  },
});
export const cardStack = defineRecipe({
  className: 'suit',
  staticCss: ['*'],
  base: {
    position: 'relative',
    display: 'table',
    padding: '4px 13px',
    border: '1px solid #f6da9a',
    borderRadius: '5px',
    background: 'var(--s)',
    boxShadow: '0 2px 6px #341e102e',
    color: 'white',
    lineHeight: '1.2',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    _max660: { padding: '3px 8px' },
  },
});
