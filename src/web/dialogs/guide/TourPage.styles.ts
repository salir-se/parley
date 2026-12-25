import { css, cva } from '../../../styled-system/css';
import {
  action,
  badge,
  badgeInChosen,
  choice,
  chosen,
  pageHeading,
  small,
  subheading,
} from './shared.styles';

export const titleRow = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  margin: '18px 0',
  _max720: { flexDirection: 'column', alignItems: 'stretch' },
});
export const title = css(pageHeading, { margin: '0' });
export const seats = css({ display: 'flex', alignItems: 'center', gap: '4px' });
export const seat = css(choice, { padding: '8px 14px', _chosen: chosen });

export const tour = css({
  display: 'grid',
  gridTemplateColumns: '1.94fr 1fr',
  gap: '22px',
  _max980: { gridTemplateColumns: '1fr' },
  _max720: { gap: '2px' },
});

// ---------- The small board ----------

export const board = css({
  display: 'grid',
  gridTemplateColumns: '1fr 1.55fr 1.24fr',
  gap: '9px',
  minHeight: '400px',
  padding: '13px',
  border: '1px solid {colors.line}',
  borderRadius: '14px',
  background: 'radial-gradient(ellipse at 50% 70%, #1d4b4d, #071d23)',
  _max980: { minHeight: '350px' },
  _max720: { padding: '7px', gap: '6px', gridTemplateColumns: '1fr 1fr 1fr' },
});
export const zone = cva({
  base: {
    ...choice,
    position: 'relative',
    minWidth: '0',
    padding: '9px',
    borderRadius: '8px',
    fontSize: '0.83rem',
    fontWeight: '400',
    lineHeight: '1.32',
    _hover: { background: '#254044', color: '#ffe1a3' },
    _chosen: {
      ...chosen,
      boxShadow: '0 0 0 1px #f4c985, 0 0 17px #eac28036',
      _hover: { background: '#fad79b14', color: 'accent' },
    },
    _max720: { padding: '6px', fontSize: '0.73rem', gap: '4px', overflowWrap: 'anywhere' },
  },
  variants: {
    area: {
      top: {
        gridColumn: 'span 2',
        justifyContent: 'space-between',
        _max720: { gridColumn: '1/-1' },
      },
      whatIf: { _max720: { gridColumn: '1/-1' } },
      talk: {
        gridColumn: '1/-1',
        justifyContent: 'space-between',
        gap: '14px',
        padding: '10px 14px',
        _max720: { display: 'grid', gridTemplateColumns: '24px 1fr 1fr' },
      },
      replies: { gridColumn: '1/-1' },
      stacks: {
        gridRow: 'span 3',
        flexDirection: 'column',
        alignItems: 'stretch',
        gap: '4px',
      },
      cards: {
        gridRow: 'span 3',
        overflow: 'hidden',
        paddingTop: '34px',
        _max720: { paddingTop: '29px' },
      },
      limits: { flexDirection: 'column', gap: '3px' },
      clues: { _max720: { flexDirection: 'column' } },
      play: {
        color: '#f9dd9e',
        background: '#d6b57120',
        fontWeight: 'bold',
        _max720: { flexDirection: 'column' },
      },
    },
  },
});
export type Area = NonNullable<Parameters<typeof zone>[0]>['area'];

export const zoneNumber = cva({
  base: {
    ...badge,
    ...badgeInChosen,
    borderColor: '#e8c27daa',
    background: '#1e4449',
    color: '#fce0a7',
  },
  variants: { isPinned: { true: { position: 'absolute', top: '8px', left: '8px' }, false: {} } },
});

export const person = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '2px',
  flex: 'none',
  minWidth: '76px',
  fontSize: '0.73rem',
  _max720: { minWidth: '0' },
});
export const personPicture = css({
  width: '55px',
  boxShadow: '0 0 0 1px {colors.accent}',
  _max720: { display: 'none' },
});
export const personName = css({
  display: 'block',
  fontFamily: 'body',
  fontWeight: '700',
  fontSize: '0.8rem',
  lineHeight: 'normal',
  color: 'fg',
  margin: '2px 0',
});
export const you = css({ fontStyle: 'normal', color: 'accent', fontWeight: 'bold' });
export const words = css({ flex: '1', _max720: { gridColumn: '1/-1', gridRow: '2' } });
export const line = css({
  display: 'block',
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: '1.03rem',
  lineHeight: 'normal',
  color: 'fg',
  margin: '4px 0 7px',
  textWrap: 'balance',
  _max720: { fontSize: '0.92rem' },
});
export const reply = css({ borderInlineStart: '1px solid {colors.line}', flex: '1' });

export const stack = css({
  display: 'flex',
  gap: '6px',
  alignItems: 'center',
  textAlign: 'left',
  fontSize: '0.77rem',
  _max720: { fontSize: '0.72rem' },
});
export const stackPicture = css({
  width: '32px',
  borderRadius: '4px',
  _max720: { display: 'none' },
});
export const stackCount = css(small, { marginLeft: 'auto', _max720: { display: 'none' } });

export const fan = css({ display: 'grid', placeItems: 'center', width: '100%' });
export const fanCard = cva({
  base: {
    gridArea: '1/1',
    width: '52%',
    height: '130px',
    padding: '3px',
    borderRadius: '9px',
    background: '#feecca',
    border: '2px solid #cda261',
    color: '#123034',
    boxShadow: '0 4px 10px #06141690',
    textAlign: 'center',
    fontSize: '0.72rem',
  },
  variants: {
    place: {
      left: { transform: 'translate(-36%, 9%) rotate(-12deg)', _max720: { display: 'none' } },
      front: {
        position: 'relative',
        zIndex: '1',
        _max720: { width: '96%', height: 'auto', minHeight: '105px' },
      },
      right: { transform: 'translate(36%, 9%) rotate(12deg)', _max720: { display: 'none' } },
    },
  },
});
export const fanPicture = css({ borderRadius: '6px' });
export const fanName = css({
  display: 'block',
  fontFamily: 'serif',
  fontWeight: '700',
  fontSize: '0.81rem',
  lineHeight: 'normal',
  margin: '4px 0',
});

// ---------- About the chosen part ----------

export const info = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '13px',
  padding: '10px 0',
  _max720: { gap: '8px' },
});
export const infoName = css(subheading, { fontSize: '1.6rem' });
const infoText = css.raw({ margin: '0', fontSize: '0.96rem' });
export const infoWords = css(infoText);
export const infoHint = css(infoText, { color: '#aecac9' });
export const infoActions = css({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  marginTop: 'auto',
});
export const infoButton = css(
  action,
  { padding: '8px 14px' },
  { _max720: { padding: '10px 13px' } },
);
