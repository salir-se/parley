/** The game's colours and fonts, named by the job they do. Panda turns them into CSS variables. */
import { defineSemanticTokens, defineTokens } from '@pandacss/dev';

export const fonts = defineTokens.fonts({
  body: { value: 'DM, Arial, sans-serif' },
  serif: { value: 'Book, Georgia, serif' },
});

export const colors = defineSemanticTokens.colors({
  // Texts and lines
  fg: {
    DEFAULT: { value: '#f7f3e7' },
    soft: { value: '#d4e4e2' },
    muted: { value: '#aac1bf' },
  },
  accent: {
    DEFAULT: { value: '#edc681' },
    bright: { value: '#ffd78c' },
  },
  line: { value: '#c2dcd52b' },

  // Surfaces, from dark to light
  surface: {
    deep: { value: '#08191f' },
    field: { value: '#071e23' },
    tile: { value: '#0a252b' },
    panel: { value: '#0d252b' },
    note: { value: '#2c4140' },
    chosen: { value: '#294446' },
  },

  // Something the player can choose
  choice: {
    DEFAULT: { value: '#071e2580' },
    line: { value: '#a6cac347' },
    fg: { value: '#d4e5e2' },
  },

  // Lights and scores
  good: { value: '#6fd3a6' },
  poor: { value: '#ef8576' },
  lampInk: { value: '#08222a' },

  // Print on the paper cards
  print: {
    DEFAULT: { value: '#14282a' },
    good: { value: '#09634a' },
    bad: { value: '#a33623' },
  },
});
