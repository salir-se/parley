import { defineConfig } from '@pandacss/dev';

import { conditions } from './src/web/theme/conditions';
import { colors, fonts } from './src/web/theme/tokens';

export default defineConfig({
  presets: ['@pandacss/preset-base'],
  // The page's own basic styles are the reset.
  preflight: false,
  include: ['./src/web/**/*.{ts,tsx}'],
  outdir: 'src/styled-system',
  conditions: { extend: conditions },
  theme: { extend: { tokens: { fonts }, semanticTokens: { colors } } },
});
