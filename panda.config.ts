import { defineConfig } from '@pandacss/dev';

import { conditions } from './src/web/theme/conditions';
import { fontFaces, globalStyles } from './src/web/theme/global';
import { keyframes } from './src/web/theme/keyframes';
import { controls, lights, pictures } from './src/web/theme/recipes';
import { colors, fonts } from './src/web/theme/tokens';

export default defineConfig({
  presets: ['@pandacss/preset-base'],
  // The page's own basic styles are the reset.
  preflight: false,
  include: ['./src/web/**/*.{ts,tsx}'],
  outdir: 'src/styled-system',
  // Components import from "#css", so Panda has to look for that name too.
  importMap: { css: ['#css'], recipes: ['#recipes'] },
  globalCss: globalStyles,
  globalFontface: fontFaces,
  conditions: { extend: conditions },
  theme: {
    extend: {
      keyframes,
      recipes: { ...controls, ...lights, ...pictures },
      tokens: { fonts },
      semanticTokens: { colors },
    },
  },
});
