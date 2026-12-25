import { defineConfig } from '@pandacss/dev';

import { colors, fonts } from './src/web/theme/tokens';

export default defineConfig({
  presets: ['@pandacss/preset-base'],
  // The page's own basic styles are the reset.
  preflight: false,
  include: ['./src/web/**/*.{ts,tsx}'],
  outdir: 'src/styled-system',
  theme: { extend: { tokens: { fonts }, semanticTokens: { colors } } },
});
