/** Plain elements, and the parts of the page that React does not draw. */
import { defineGlobalStyles } from '@pandacss/dev';

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 170 170' xmlns='http://www.w3.org/2000/svg' width='170' height='170'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Cpath fill='%23fff' filter='url(%23n)' d='M0 0h170v170H0z'/%3E%3C/svg%3E\")";
const ARROW_DOWN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Cpath d='M3 5L8 10L13 5' stroke='%23efc474' stroke-width='2' fill='none'/%3E%3C/svg%3E\")";
const sheet = (name: string): string =>
  `image-set(url(/${name}.avif) type('image/avif'), url(/${name}.webp) type('image/webp'))`;

const elements = defineGlobalStyles({
  ':root': {
    colorScheme: 'dark',
    '--sheet': sheet('atlas'),
    '--small-sheet': sheet('atlas-small'),
    '--buyer-sheet': sheet('buyer'),
  },
  '*': { boxSizing: 'border-box', _still: { transition: 'none !important' } },
  body: {
    minHeight: '100vh',
    margin: '0',
    background: 'radial-gradient(ellipse at 38% 42%, #18464a 0%, #0e3137 38%, #091e26 82%)',
    backgroundAttachment: 'fixed',
    backgroundColor: '#091e26',
    color: 'fg',
    fontFamily: 'body',
    fontSize: '1rem',
    lineHeight: '1.45',
    _before: {
      content: '""',
      position: 'fixed',
      inset: '0',
      zIndex: '-1',
      backgroundImage: NOISE,
      opacity: '0.13',
      pointerEvents: 'none',
    },
  },
  'body:has([data-part=start])': {
    background:
      'radial-gradient(ellipse at 70% 48%, #226364 0%, #123b40 34%, #0b2a32 60%, #071c23 98%)',
    overflowX: 'hidden',
  },
  button: {
    appearance: 'none',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '0',
    border: '0',
    borderRadius: '8px',
    background: 'none',
    color: 'inherit',
    fontFamily: 'inherit',
    fontSize: '0.925rem',
    fontWeight: '700',
    lineHeight: 'inherit',
    cursor: 'pointer',
    transition: 'background 0.18s, transform 0.18s, box-shadow 0.18s',
    _hover: { color: 'accent' },
    _active: { transform: 'translateY(1px)' },
    _focusVisible: { outline: '3px solid white', outlineOffset: '3px' },
    _disabled: { opacity: '0.55', cursor: 'default' },
  },
  'h1, h2, h3, p, blockquote': { margin: '0' },
  h2: {
    display: 'flex',
    alignItems: 'center',
    gap: '9px',
    fontFamily: 'serif',
    fontWeight: '400',
    fontSize: '1.4rem',
    lineHeight: 'normal',
    letterSpacing: '-0.03em',
    _max660: { fontSize: '1.1rem' },
  },
  svg: { flex: 'none' },
  blockquote: { letterSpacing: '-0.035em', textWrap: 'pretty' },
  article: {
    display: 'block',
    width: '100%',
    marginTop: '10px',
    padding: '15px',
    border: '1px solid {colors.line}',
    borderRadius: '10px',
    background: '#ffffff08',
  },
  'article small': { color: 'accent' },
  'article button + button': { marginLeft: '18px' },
  input: {
    minWidth: '0',
    padding: '12px',
    border: '1px solid {colors.line}',
    borderRadius: '10px',
    background: 'surface.field',
    color: '#fff',
    fontSize: '1rem',
  },
  select: {
    appearance: 'none',
    display: 'block',
    width: '100%',
    margin: '10px 0 15px',
    padding: '13px 36px 13px 12px',
    border: '1px solid #709091',
    borderRadius: '10px',
    background: `#0a1c23 ${ARROW_DOWN} right 12px center no-repeat`,
    color: 'fg',
    font: 'inherit',
  },
  '.wrap': {
    width: 'min(90%, 1230px)',
    margin: 'auto',
    _lowCard: { width: 'min(92%, 1150px)' },
    _max1100: { width: '93%' },
    _max1000: { width: '94%' },
    _max760: { width: '92%' },
  },
});

const dialogs = defineGlobalStyles({
  dialog: {
    width: 'min(510px, 94%)',
    maxHeight: '88dvh',
    padding: '25px',
    border: '1px solid #ad9366aa',
    borderRadius: '18px',
    background: 'surface.panel',
    boxShadow: '0 20px 90px #00111588',
    color: 'fg',
    _backdrop: { background: '#020f15b8', backdropFilter: 'blur(6px)' },
    _max570: { padding: '18px 14px' },
  },
  'dialog h2': { fontSize: '1.7rem' },
  'dialog h3': { marginTop: '20px', color: 'accent', fontSize: '1.04rem' },
  'dialog p': { margin: '15px 0', color: 'fg.soft' },
  'dialog p b': { color: 'fg' },
  'dialog details': { margin: '16px 0' },
  'dialog summary': {
    minHeight: '44px',
    padding: '10px 0',
    color: 'accent',
    cursor: 'pointer',
  },
});

const outline = { outline: '3px solid white', outlineOffset: '4px' };
/** The text and the footer below the game come with the page itself. */
const belowTheGame = defineGlobalStyles({
  // Search engines and assistants read this text. It stays out of sight until the game has drawn
  // itself, so nothing jumps.
  '.js .plain, .js .about:not([data-on]), .js .about:not([data-on]) ~ .siteFooter': {
    display: 'none',
  },
  '.about': { maxWidth: '760px', padding: '26px 0 72px' },
  '.about h2': { margin: '38px 0 10px', fontSize: '1.6rem' },
  '.about h3': { margin: '18px 0 4px', fontSize: '1.05rem' },
  '.about p': { color: '#d5e0dc' },
  '.about ul': { margin: '14px 0', padding: '0', listStyle: 'none' },
  '.about li': { borderTop: '1px solid {colors.line}' },
  '.about li a': {
    display: 'block',
    padding: '11px 0',
    color: 'inherit',
    textDecoration: 'none',
  },
  '.about .langs': { display: 'flex', gap: '18px', marginTop: '36px' },
  '.about .langs a': { padding: '8px 0', color: 'accent' },
  '.about a:hover': { color: 'accent' },
  '.about a:focus-visible': { outline: '3px solid white', outlineOffset: '2px' },

  // On every screen: the build, privacy and a thank-you button, as on salir's other sites.
  '.siteFooter': {
    display: 'grid',
    gridTemplateColumns: '1fr auto 1fr',
    alignItems: 'center',
    gap: '18px',
    padding: '26px 0 34px',
    borderTop: '1px solid {colors.line}',
    _max720: { gridTemplateColumns: '1fr', justifyItems: 'center', textAlign: 'center' },
  },
  '.siteFooter [lang]': { display: 'none' },
  ':root:lang(en) .siteFooter [lang=en], :root:lang(sv) .siteFooter [lang=sv], :root:lang(ru) .siteFooter [lang=ru]':
    { display: 'inline' },
  '.buildStamp': {
    color: 'fg.muted',
    fontFamily: 'ui-monospace, monospace',
    fontSize: '0.75rem',
  },
  '.siteLinks': { display: 'flex', alignItems: 'center', gap: '6px' },
  '.githubLink': {
    display: 'grid',
    placeItems: 'center',
    width: '44px',
    height: '44px',
    borderRadius: '10px',
    color: 'fg.muted',
    _hover: { color: 'accent', background: '#ffffff0a' },
    _focusVisible: outline,
  },
  '.privacyLink': {
    padding: '10px',
    color: 'accent',
    fontSize: '0.875rem',
    textUnderlineOffset: '3px',
    _focusVisible: outline,
  },
  '.coffeeButton': {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    justifySelf: 'end',
    gap: '0.6rem',
    minHeight: '3.2rem',
    padding: '0.6rem 1.1rem',
    border: '1px solid #000',
    borderRadius: '0.6rem',
    background: '#fd0',
    color: '#000',
    fontWeight: '700',
    fontSize: '1.05rem',
    lineHeight: '1.2',
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    _hover: { background: '#f3d200' },
    _focusVisible: outline,
    _max720: { gridRow: '1', justifySelf: 'center' },
  },
  '.madeBy': {
    gridColumn: '1 / -1',
    margin: '0',
    color: 'fg.muted',
    fontSize: '0.875rem',
    textAlign: 'center',
  },
  '.madeBy a': {
    display: 'inline-block',
    padding: '6px 0',
    color: 'accent',
    textUnderlineOffset: '3px',
    _focusVisible: outline,
  },
  '.coffeeButton svg': { flex: 'none', width: '1.4rem', height: '1.7rem' },
});

export const globalStyles = { ...elements, ...dialogs, ...belowTheGame };

const font = (file: string, fontWeight?: string): Record<string, string> => ({
  src: `url(/${file}.woff)`,
  fontDisplay: 'swap',
  ...(fontWeight && { fontWeight }),
});
export const fontFaces = {
  DM: [font('DMSans_400Regular'), font('DMSans_700Bold', '700')],
  Book: [font('Fraunces_400Regular'), font('Fraunces_700Bold', '700')],
};
