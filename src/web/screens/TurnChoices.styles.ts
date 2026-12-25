import { css, cva } from '#css';

export const planNudge = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: '10px',
  width: '100%',
  margin: '10px 0',
  padding: '10px 14px',
  border: '1px dashed {colors.accent}',
  borderRadius: '10px',
  color: 'fg',
  fontWeight: '400',
  textAlign: 'left',
  '& b': { color: 'accent' },
  _hover: { color: 'accent' },
});

/** The numbers 1 and 2 show the order: first a reply, then a card. */
const number = css.raw({
  display: 'inline-grid',
  placeItems: 'center',
  flex: 'none',
  width: '25px',
  height: '25px',
  border: '1px solid #dbb97777',
  borderRadius: '50%',
  color: 'accent',
  fontFamily: 'body',
  fontStyle: 'normal',
  fontWeight: '700',
  fontSize: '0.8rem',
  lineHeight: 'normal',
});
const headingSize = 'clamp(1.1rem, 1.22vw, 1.35rem)';

// ---------- The reply ----------

export const replyRow = css({
  display: 'grid',
  gridTemplateColumns: '13% 1fr',
  alignItems: 'center',
  gap: '15px',
  marginTop: '16px',
  _lowWide: { marginTop: '9px' },
  _max1250: { gridTemplateColumns: 'auto 1fr' },
  _max1020: { display: 'block' },
});
export const replyHeading = css({
  display: 'grid',
  gridTemplateColumns: 'auto 1fr',
  alignItems: 'center',
  gap: '4px 8px',
  fontSize: headingSize,
  _max1020: { display: 'flex', flexWrap: 'wrap', marginBottom: '6px' },
});
export const replyNumber = cva({
  base: number,
  variants: {
    isAnswered: {
      true: { color: '#8be4c4' },
      false: {
        background: 'accent',
        color: 'surface.deep',
        _moving: { animation: 'callReply 1.4s ease-out 2' },
      },
    },
  },
});
export const replyHint = cva({
  base: {
    gridColumn: '2',
    fontFamily: 'body',
    fontWeight: '700',
    fontSize: '0.88rem',
    lineHeight: 'normal',
    letterSpacing: 'normal',
  },
  variants: { isAnswered: { true: { color: '#8be4c4' }, false: { color: 'accent' } } },
});
export const replies = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: '10px',
  _max760: { gridTemplateColumns: '1fr', gap: '5px' },
});
export const reply = cva({
  base: {
    position: 'relative',
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    gap: '3px',
    padding: '10px 32px 10px 15px',
    border: '1px solid',
    borderRadius: '12px',
    background: 'choice',
    color: 'choice.fg',
    textAlign: 'left',
    _hover: { color: 'accent', background: '#edc68113' },
    _chosen: {
      borderColor: 'accent',
      background: '#e2c47d1e',
      boxShadow: 'inset 0 0 0 1px {colors.accent}',
      color: 'accent',
      _hover: { background: '#e2c47d1e' },
    },
    _after: {
      content: '""',
      position: 'absolute',
      top: '11px',
      right: '11px',
      width: '13px',
      height: '13px',
      border: '1px solid #e6ca8b99',
      borderRadius: '50%',
    },
    '&[aria-pressed="true"]::after': {
      background: 'accent',
      boxShadow: 'inset 0 0 0 3px #183139',
    },
    _lowWide: { padding: '8px 32px 8px 12px' },
    _max1250: { padding: '8px 32px 8px 10px', fontSize: '0.86rem' },
    _max760: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: '10px',
      padding: '8px 29px 8px 10px',
      fontSize: '0.9rem',
      _after: { right: '7px' },
    },
  },
  variants: {
    isAnswered: {
      true: { borderColor: '#badbd340', _hover: { borderColor: 'accent' } },
      false: { borderColor: '#e4c58390' },
    },
  },
});
export const replyName = css({
  display: 'flex',
  alignItems: 'center',
  gap: '7px',
  _max760: { flex: 'none', minWidth: 'max-content', paddingRight: '10px' },
  _max480: { '& svg': { display: 'none' } },
});
export const replyWords = css({
  color: 'fg.muted',
  fontSize: '0.9rem',
  fontWeight: '400',
  lineHeight: '1.35',
  _inChosen: { color: 'white' },
});

// ---------- The hand and what belongs to it ----------

export const handArea = css({ minWidth: '0', maxWidth: '100%' });
export const handTop = css({
  gap: '22px',
  marginTop: 'clamp(8px, 1.6vh, 18px)',
  marginBottom: '12px',
  _lowWide: { marginBlock: '6px' },
  _max1020: { gap: '10px', flexWrap: 'wrap' },
  _max760: { gap: '1px', marginBlock: '7px' },
});
export const handHeading = css({ fontSize: headingSize, _max760: { width: '100%' } });
export const handNumber = css(number);
export const divider = css({
  position: 'relative',
  flex: '1',
  height: '1px',
  marginInline: '8px',
  background: 'linear-gradient(90deg, #d9bd8147, #d9bd8196, #d9bd8147)',
  _after: {
    content: '""',
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: '6px',
    height: '6px',
    transform: 'translate(-50%, -50%) rotate(45deg)',
    background: '#ddb97a',
    outline: '1px solid #ddb97a',
    outlineOffset: '3px',
    boxShadow: '0 0 0 7px #113238',
  },
  _max760: { display: 'none' },
});
const handTool = css.raw({
  _max760: { fontSize: '0.85rem', gap: '4px', '& svg': { display: 'none' } },
});
export const handToolButton = css(handTool);
export const planButton = css(handTool, { padding: '5px 10px', border: '1px solid #edc68165' });

export const field = css({
  display: 'grid',
  gridTemplateColumns: 'clamp(186px, 14vw, 245px) minmax(0, 1fr) clamp(304px, 21vw, 370px)',
  alignItems: 'center',
  gap: 'clamp(15px, 1.7vw, 32px)',
  minWidth: '0',
  maxWidth: '100%',
  paddingBottom: '20px',
  _max1250: { gridTemplateColumns: 'minmax(0, 1fr) 300px', gap: '14px 20px' },
  _max1020: { gridTemplateColumns: '100%', gap: '8px' },
  _max760: { gap: '0' },
});

export const stacks = css({
  display: 'grid',
  gap: 'clamp(9px, 1.4vh, 16px)',
  _lowWide: { gap: '9px' },
  _max1250: {
    gridColumn: '1/-1',
    display: 'flex',
    gap: '10px',
    padding: '2px 2px 10px',
    overflowX: 'auto',
  },
});
export const stack = css({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: '32% auto 27px',
  alignItems: 'center',
  gap: '10px',
  minHeight: 'clamp(52px, 6.6vh, 75px)',
  padding: '4px 10px 4px 4px',
  border: '1px solid #cfe7d440',
  borderRadius: '11px',
  background: '#0b252cbf',
  boxShadow: '0 3px #385254, 0 5px #071d21',
  color: '#e0eae5',
  textAlign: 'left',
  '& > svg': { margin: 'auto', color: '#e8bc78' },
  _hover: { borderColor: 'accent', color: 'accent' },
  _chosen: {
    borderColor: '#f6dfa9',
    background: 'linear-gradient(112deg, #ddbd80, #fff2ce)',
    boxShadow: '0 3px #a38150, 0 5px #e6c997, 0 8px #705537, 0 8px 18px #04191cc4',
    color: '#15272a',
    '& > svg': { color: '#926130' },
    _hover: { borderColor: '#f6dfa9', color: '#15272a' },
  },
  _lowWide: { minHeight: '53px' },
  _max1250: {
    flex: '1 0 auto',
    gridTemplateColumns: '42px auto 23px',
    gap: '6px',
    minWidth: '132px',
    minHeight: '46px',
    padding: '4px 6px 4px 4px',
  },
});
export const stackPicture = cva({
  base: { aspectRatio: '1.2', borderRadius: '7px', backgroundSize: '250% 304%' },
  variants: {
    column: { left: { backgroundPositionX: '9%' }, right: { backgroundPositionX: '91%' } },
  },
});
export const stackName = css({
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: 'clamp(1rem, 1.14vw, 1.3rem)',
  lineHeight: 'normal',
  letterSpacing: '-0.02em',
  _max1250: { fontSize: '0.98rem' },
});
export const stackCount = css({
  display: 'grid',
  placeItems: 'center',
  width: '26px',
  height: '26px',
  borderRadius: '50%',
  background: 'var(--s, #b89950)',
  color: 'white',
  _max1250: { width: '22px', height: '22px' },
});
export const newCardDot = css({
  position: 'absolute',
  top: '-4px',
  right: '-4px',
  width: '13px',
  height: '13px',
  border: '2px solid {colors.print}',
  borderRadius: '50%',
  background: 'accent.bright',
});

// ---------- Limits, offer and the play button ----------

export const controls = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
  _lowWide: { gap: '6px' },
  _max1020: { display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: '6px 16px' },
  _max760: { display: 'flex', gap: '7px' },
});
/** Between the phone and the narrow layout, these buttons need both columns. */
export const helpButtons = css({ _max800: { gridColumn: '1/-1' } });
const smallButton = css.raw({
  minHeight: '31px',
  fontSize: '0.86rem',
  _max480: { fontSize: '0.8rem' },
});
export const helpButton = css(smallButton);
export const offer = css({ display: 'grid', gridTemplateColumns: '0.8fr 1.2fr', gap: '8px' });
export const offerField = css({
  minWidth: '0',
  color: 'fg.muted',
  fontSize: '0.8rem',
  '& select': {
    margin: '3px 0',
    padding: '10px 24px 10px 6px',
    backgroundPosition: 'right 5px center',
    fontSize: '0.86rem',
    _max480: { fontSize: '0.8rem' },
  },
});
export const prompt = css({
  margin: '0 0 3px',
  color: 'accent',
  fontSize: '0.92rem',
  lineHeight: '1.3',
  textAlign: 'center',
});
export const playButton = css({
  width: '100%',
  minHeight: '54px',
  marginTop: '5px',
  fontSize: '1.08rem',
  _lowWide: { minHeight: '46px' },
});
export const otherMoves = css({ gap: '12px', marginTop: '9px' });
export const leaveButton = css(smallButton, { color: '#edb19d', _hover: { color: 'white' } });
export const listenButton = css(smallButton, { color: 'fg.muted', _hover: { color: 'white' } });
