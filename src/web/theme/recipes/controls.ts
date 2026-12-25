/** Buttons, rows and small boxes that appear on many screens. */
import { defineRecipe } from '@pandacss/dev';

const lit = { color: 'white', background: '#ffffff0a' };
const solid = {
  flex: 'none',
  minHeight: '48px',
  padding: '12px 25px',
  border: '1px solid #ffffff47',
  borderRadius: '10px',
  fontSize: '1rem',
} as const;
/** After the rules for any dialog, because the later one wins. */
const directlyInDialog = { 'dialog > &': { marginTop: '10px' } } as const;

export const buttonLook = defineRecipe({
  className: 'button',
  staticCss: ['*'],
  variants: {
    look: {
      primary: {
        ...solid,
        gap: '12px',
        background: 'linear-gradient(#ffe1a3, #e7b668)',
        boxShadow: 'inset 0 0 0 1px #ffdf9f, 0 3px #896236, 0 6px 15px #0002',
        color: '#15252a',
        _hover: { color: '#0e2021', filter: 'brightness(1.08)' },
        _active: { transform: 'translateY(2px)', boxShadow: 'none' },
        _inDialog: { width: '100%', margin: '9px auto 4px' },
        ...directlyInDialog,
      },
      secondary: { ...solid, ...directlyInDialog },
      /** Gold words without a frame. */
      text: { minHeight: '38px', color: 'accent', _hover: lit },
      icon: { minWidth: '30px', minHeight: '38px', color: 'fg.muted', _hover: lit },
      title: {
        justifySelf: 'start',
        maxWidth: '100%',
        minHeight: '38px',
        fontSize: '1.04rem',
        lineHeight: '1.15',
        textAlign: 'left',
        '& svg': { color: 'accent' },
        _max800: { fontSize: '0.82rem' },
        _max660: { '& svg:first-child': { display: 'none' } },
      },
    },
  },
});

/** One of several things to choose from. */
export const optionButton = defineRecipe({
  className: 'option',
  staticCss: ['*'],
  base: {
    display: 'flex',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: '10px',
    padding: '15px',
    border: '1px solid {colors.line}',
    borderRadius: '10px',
    background: '#ffffff08',
    fontSize: '1rem',
    textAlign: 'left',
    '& svg': { color: 'accent' },
    '& small': { display: 'block', marginTop: '6px', color: 'fg.muted', fontWeight: '400' },
    _chosen: { color: 'accent', borderColor: '#edc681b0', background: '#edc6810d' },
  },
});

export const layoutRow = defineRecipe({
  className: 'row',
  staticCss: ['*'],
  base: { display: 'flex', alignItems: 'center' },
  variants: {
    isSpread: {
      true: {
        justifyContent: 'space-between',
        _inDialog: { paddingBottom: '10px', borderBottom: '1px solid {colors.line}' },
      },
    },
  },
});
/** The buttons at the end of a screen or a dialog. */
export const actionRow = defineRecipe({
  className: 'actions',
  staticCss: ['*'],
  base: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: '12px',
    margin: '15px 0',
    _max660: { '& button': { width: '100%' } },
  },
});

export const kickerText = defineRecipe({
  className: 'kicker',
  staticCss: ['*'],
  base: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    marginBottom: '5px',
    color: 'accent',
    fontFamily: 'body',
    fontWeight: '700',
    fontSize: '0.77rem',
    lineHeight: '1.45',
    letterSpacing: '0.13em',
    textTransform: 'uppercase',
    _max660: { marginBottom: '3px' },
  },
});
export const warningBox = defineRecipe({
  className: 'warning',
  staticCss: ['*'],
  base: {
    margin: '12px 0',
    padding: '12px 16px',
    border: '1px solid #e1a56f85',
    borderRadius: '12px',
    background: '#482a24aa',
    color: '#ffdcad',
  },
});
