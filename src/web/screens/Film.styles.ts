import { css, cva } from '#css';

const quote = css.raw({
  margin: '8px 0',
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: 'clamp(1.16rem, 1.7vw, 1.6rem)',
  lineHeight: '1.3',
  letterSpacing: '-0.02em',
  textWrap: 'pretty',
});

// ---------- The controls ----------

export const transport = css({
  gap: '12px',
  _max800: { flexWrap: 'wrap', justifyContent: 'center', gap: '4px 14px' },
});
export const transportTitle = css({ _max800: { fontSize: '0.9rem' } });
export const transportButtons = css({
  gap: '8px',
  _max800: { order: '3', justifyContent: 'center' },
  _max660: { width: '100%' },
});
const button = css.raw({
  minWidth: '42px',
  minHeight: '39px',
  padding: '6px 12px',
  background: '#ffffff08',
});
export const transportButton = css(button);
export const pauseButton = css(button, { fontSize: '0.94rem' });
export const exitButton = css(button, { background: 'none' });

// ---------- One turn ----------

/** A replay has a strip with all turns below, so on a wide screen the words get more room. */
export const stage = cva({
  base: {
    display: 'grid',
    alignItems: 'center',
    textAlign: 'center',
    '& > *': { minWidth: '0' },
  },
  variants: {
    isReplay: {
      true: {
        gridTemplateColumns: '1fr 2.6fr 1fr',
        gap: '24px',
        margin: '12px 0',
        padding: '0 4%',
        _below1000: {
          gridTemplateColumns: '1fr 1.6fr 1fr',
          gap: '14px',
          margin: '16px 0 28px',
          padding: '0',
        },
        _max800: { gridTemplateColumns: '1fr 1fr' },
        _max660: { gap: '12px' },
      },
      false: {
        gridTemplateColumns: '1fr 1.55fr 1fr',
        gap: '3%',
        margin: '16px 0 28px',
        _max1020: { gridTemplateColumns: '1fr 1.6fr 1fr', gap: '14px' },
        _max800: { gridTemplateColumns: '1fr 1fr' },
        _max660: { gap: '12px' },
      },
    },
  },
});
export const actor = css({ maxWidth: '100%', _max800: { alignSelf: 'start' } });
export const actorPicture = css({
  width: '124px',
  margin: '12px auto',
  border: '1px solid {colors.accent}',
});
export const actorName = css({ justifyContent: 'center' });
export const focus = cva({
  base: {
    maxWidth: '100%',
    _max800: { gridColumn: '1/-1', gridRow: '2' },
    _max760: { padding: '5px' },
    _moving: { animation: 'landCard 0.45s ease-out both' },
  },
  variants: {
    isReplay: {
      true: { padding: '5px 10px', _below1000: { padding: '16px' } },
      false: { padding: '16px' },
    },
  },
});
export const played = css({ justifyContent: 'center' });
export const words = css(quote);
export const card = cva({
  base: {
    maxWidth: '100%',
    _max800: { width: '174px' },
    _max760: { maxWidth: '160px', margin: 'auto' },
    _max660: { width: '155px' },
    _moving: { animation: 'landCard 0.45s ease-out both' },
  },
  variants: {
    isReplay: { true: { maxWidth: '215px', _below1000: { maxWidth: '100%' } }, false: {} },
  },
});
export const paper = css({ display: 'block', padding: '18px 10px' });
export const explanation = css({
  marginTop: '16px',
  lineHeight: '1.6',
  color: '#d4e6e2',
  textWrap: 'pretty',
  '& b': { display: 'block', marginTop: '8px' },
  _max800: { marginTop: '9px', fontSize: '0.93rem' },
  _moving: { animation: 'reveal 0.55s 0.15s both' },
});

// ---------- Who spoke last ----------

export const talk = css({
  gap: '28px',
  padding: '12px 12px 12px 6px',
  _max1000: { gap: '18px' },
  _max760: { padding: '6px 0' },
});
export const talkPicture = css({
  width: 'clamp(90px, 9vw, 134px)',
  _max1000: { width: '78px' },
  _max760: { width: '55px', marginLeft: '4px', _before: { inset: '-8px' } },
});
export const identity = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '12px',
  marginBottom: '12px',
  color: 'fg.muted',
  _max1100: { gap: '8px' },
  _max660: { marginBottom: '6px', gap: '4px 8px' },
});
export const speaker = css({
  color: 'accent',
  fontSize: '1.05rem',
  _max660: { fontSize: '0.96rem' },
});
export const talkWords = css(quote, { _max760: { fontSize: '1.12rem' } });
export const tag = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  margin: '6px 0 0',
  color: '#c5d8d6',
  fontSize: '0.85rem',
  _max660: { fontSize: '0.8rem' },
});

// ---------- All turns, and what each reply would have done ----------

const note = css.raw({
  color: 'fg.muted',
  fontFamily: 'body',
  fontWeight: '400',
  fontSize: '0.86rem',
  lineHeight: '1.35',
});
export const strip = css({
  minWidth: '0',
  maxWidth: '100%',
  marginTop: '15px',
  padding: '18px 22px 20px',
  border: '1px solid {colors.line}',
  borderRadius: '16px',
  background: '#08191f99',
  _max570: { padding: '13px' },
});
export const stripTop = css({ gap: '12px' });
export const stripTurn = css({
  fontFamily: 'serif',
  fontWeight: '400',
  fontSize: '1.25rem',
  lineHeight: 'normal',
});
export const stripHint = css(note, {
  _max570: { textAlign: 'right', fontSize: '0.77rem', maxWidth: '45%' },
});
export const rail = css({
  position: 'relative',
  display: 'flex',
  gap: '8px',
  margin: '12px 0 16px',
  padding: '3px 0 9px',
  overflowX: 'auto',
  scrollbarColor: '#466269 transparent',
  scrollbarWidth: 'thin',
  _max760: { contain: 'inline-size' },
});
const openStep = css.raw({ background: '#edd19d', color: '#132b28', borderColor: '#ffe4b2' });
export const step = cva({
  base: {
    display: 'block',
    flex: '1 0 126px',
    maxWidth: '210px',
    minHeight: '68px',
    padding: '9px 11px',
    border: '1px solid #b5cecb33',
    background: '#102d32',
    textAlign: 'left',
    overflowWrap: 'anywhere',
    _hover: { borderColor: 'accent', background: '#d3bc7d10' },
    _chosen: { ...openStep, _hover: openStep },
  },
  variants: {
    isTurningPoint: {
      true: {
        borderTopWidth: '3px',
        borderTopColor: '#ceaa67',
        _hover: { borderTopColor: '#ceaa67' },
        _chosen: { borderTopColor: '#ffe4b2', _hover: { borderTopColor: '#ffe4b2' } },
      },
      false: {},
    },
  },
});
export const stepNumber = css(note, {
  display: 'block',
  marginBottom: '4px',
  fontSize: '0.78rem',
  _inChosen: { color: '#2e463e' },
});
export const insight = css({
  display: 'grid',
  gridTemplateColumns: '1fr minmax(410px, 50%)',
  alignItems: 'start',
  gap: '25px',
  minWidth: '0',
  maxWidth: '100%',
  '& > div:only-child': { gridColumn: '1/-1' },
  _max940: { gridTemplateColumns: '1fr', gap: '12px' },
});
export const insightWords = css({ maxWidth: '66ch', lineHeight: '1.55' });
export const alternatives = css({
  display: 'flex',
  alignItems: 'stretch',
  gap: '6px',
  marginBottom: '6px',
});
export const alternative = cva({
  base: {
    flex: '1',
    padding: '9px',
    border: '1px solid',
    borderRadius: '9px',
    _max570: { padding: '6px' },
  },
  variants: {
    isChosen: {
      true: { borderColor: '#68c6ad99', background: '#68c6ad14', color: '#a8e8d6' },
      false: { borderColor: 'line', background: '#bad3cf0a' },
    },
  },
});
export const alternativeName = css({ _max570: { fontSize: '0.77rem' } });
export const alternativeEffect = css(note, {
  display: 'block',
  marginTop: '4px',
  _max570: { fontSize: '0.77rem' },
});
export const alternativesNote = css(note);
