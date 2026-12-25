import { css, cva } from '#css';

const lit = css.raw({ color: 'white', background: '#ffffff0a' });

export const header = css({ background: '#08191fe6', borderBottom: '1px solid #e8c58536' });
/** The start screen and the story have no tabs in the middle. */
export const bar = cva({
  base: {
    height: 'clamp(68px, 8.5vh, 84px)',
    _max660: {
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      height: 'auto',
      padding: '6px 0 9px',
    },
  },
  variants: {
    hasTabs: {
      true: {
        display: 'grid',
        gridTemplateColumns: '1fr auto 1fr',
        _onBoard: {
          width: 'min(93%, 1610px)',
          height: 'clamp(60px, 7vh, 76px)',
          _max760: { height: 'auto', minHeight: '60px' },
        },
      },
      false: {
        display: 'flex',
        justifyContent: 'space-between',
        width: 'min(88%, 1510px)',
        _max510: { width: '95%' },
      },
    },
  },
});

export const brand = cva({
  base: {
    display: 'flex',
    alignItems: 'center',
    justifySelf: 'start',
    gap: '9px',
    borderRadius: '6px',
    color: 'inherit',
    fontFamily: 'serif',
    fontWeight: '700',
    fontSize: '2rem',
    lineHeight: 'normal',
    letterSpacing: '-0.05em',
    textDecoration: 'none',
    cursor: 'pointer',
    '& svg': { color: 'accent' },
    _hover: { color: 'accent' },
    _focusVisible: { color: 'accent', outline: '2px solid currentColor', outlineOffset: '5px' },
    _max800: { fontSize: '1.65rem', gap: '6px', '& svg': { width: '33px' } },
    _max580: { fontSize: '1.45rem', gap: '3px', '& svg': { width: '26px' } },
  },
  variants: { hasTabs: { true: {}, false: { _max510: { fontSize: '1.3rem' } } } },
});

export const tabs = css({
  display: 'flex',
  gap: '4px',
  padding: '4px',
  border: '1px solid {colors.line}',
  borderRadius: '11px',
  background: '#03111588',
  _empty: { display: 'none' },
  _max660: { order: '3', flex: '0 0 100%', marginTop: '5px' },
});
export const tab = css({
  padding: '9px 17px',
  color: 'fg.muted',
  _hover: lit,
  _chosen: {
    background: '#263e41',
    boxShadow: '0 1px 5px #0005, inset 0 0 0 1px #eac57c41',
    color: 'accent',
    _hover: lit,
  },
  _max800: { padding: '8px 11px' },
  _max660: { flex: '1', padding: '6px', fontSize: '0.87rem' },
});

export const tools = cva({
  base: { justifySelf: 'end' },
  variants: {
    hasTabs: {
      true: {
        gap: '12px',
        _tightHeader: { gap: '7px' },
        _max1020: { gap: '4px' },
        _max800: { gap: '2px' },
      },
      false: { gap: '24px', _max880: { gap: '8px' } },
    },
  },
});
const tool = css.raw({
  minWidth: '36px',
  minHeight: '38px',
  _hover: lit,
  _max800: { minWidth: '30px' },
  _max580: { minWidth: '29px' },
});
export const toolButton = css(tool);
/** With tabs, a thin line sets the leaderboard apart from the other tools. */
export const scoresButton = cva({
  base: { ...tool, color: 'accent' },
  variants: {
    hasTabs: {
      true: {
        position: 'relative',
        marginRight: '9px',
        _after: {
          content: '""',
          position: 'absolute',
          right: '-16px',
          height: '19px',
          borderRight: '1px solid {colors.line}',
        },
        _tightHeader: { marginRight: '2px', _after: { display: 'none' } },
        _max800: { marginRight: '0', _after: { display: 'none' } },
      },
      false: {},
    },
    isOnMenu: { true: { _max880: { fontSize: '0.8rem' } }, false: {} },
  },
});
export const toolName = css({ _max1020: { display: 'none' } });
export const scoresName = cva({
  base: { _max1020: { display: 'none' } },
  variants: { isOnMenu: { true: {}, false: { _max1160: { display: 'none' } } } },
});
export const languageButton = css(tool, {
  padding: '7px 9px',
  border: '1px solid #efc47460',
  background: '#184049',
  color: '#ffdd9c',
  fontSize: '0.87rem',
  _max660: { minWidth: '35px', padding: '4px' },
  _max580: { minWidth: '32px' },
});
