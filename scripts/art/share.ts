// Draws the link-preview pictures and the icon. Run it again after changing the words:
//   CHROMIUM_PATH=… bun scripts/art/share.ts
import { join } from 'node:path';

import { chromium } from 'playwright-core';
import type { Page } from 'playwright-core';

const ASSETS = join(import.meta.dir, '../../src/web/assets');
const ASSETS_URL = Bun.pathToFileURL(ASSETS).href + '/';
const SIZE = { width: 1200, height: 630 };
const ICON_SIZE = { width: 192, height: 192 };
const GOLD = '#edc681';

interface Preview {
  language: string;
  title: string;
  line: string;
  note: string;
  /** The only card whose name is fully visible. */
  middleCard: string;
}

const PREVIEWS: Preview[] = [
  {
    language: 'en',
    title: 'Make a deal',
    line: 'Every card is something you can say.',
    note: 'Free card game · Play in your browser',
    middleCard: 'Proof',
  },
  {
    language: 'sv',
    title: 'Gör en affär',
    line: 'Varje kort är något du kan säga.',
    note: 'Gratis kortspel · Spela i webbläsaren',
    middleCard: 'Bevis',
  },
  {
    language: 'ru',
    title: 'Заключите сделку',
    line: 'Каждая карта — это реплика.',
    note: 'Бесплатная игра · Прямо в браузере',
    middleCard: 'Факты',
  },
];

const STAR = `<path d="M16 4Q17 15 27 16Q17 17 16 28Q15 17 5 16Q15 15 16 4" fill="${GOLD}"/>`;

const CSS = `
@font-face { font-family: DM; src: url(${ASSETS_URL}DMSans_400Regular.woff); }
@font-face { font-family: DM; src: url(${ASSETS_URL}DMSans_700Bold.woff); font-weight: 700; }
@font-face { font-family: Book; src: url(${ASSETS_URL}Fraunces_400Regular.woff); }
* { box-sizing: border-box; margin: 0; }
body {
  position: relative; width: 1200px; height: 630px; overflow: hidden; color: #f7f3e7;
  font-family: DM, 'Noto Sans', 'DejaVu Sans', sans-serif;
  background: radial-gradient(ellipse at 74% 48%, #2a7472, #123b40 42%, #071c23 95%);
}
.copy {
  position: absolute; top: 0; left: 70px; display: flex; flex-direction: column;
  justify-content: center; width: 560px; height: 630px;
}
.brand { display: flex; align-items: center; gap: 14px; color: ${GOLD}; font: 44px Book, serif; }
h1 { margin: 26px 0 22px; font: 400 88px/1.02 Book, P052, serif; letter-spacing: -0.02em; }
.ru h1 { font-size: 76px; }
h1 i { color: ${GOLD}; font-style: normal; }
p { font-size: 32px; line-height: 1.3; }
small { display: block; margin-top: 34px; color: ${GOLD}; font-size: 23px; }
.card {
  position: absolute; width: 272px; height: 400px; overflow: hidden; color: #17353a;
  background: #f4ead5; border: 3px solid #e0bd7c; border-radius: 20px; box-shadow: 0 26px 50px #000a;
}
.card div { height: 100%; background-position: center; background-size: cover; }
.card b {
  display: flex; align-items: center; justify-content: center; height: 124px;
  font: 400 42px Book, P052, serif;
}
.left { top: 130px; left: 640px; transform: rotate(-11deg); }
.right { top: 130px; left: 862px; transform: rotate(11deg); }
.middle { top: 92px; left: 751px; }
.middle div { height: 270px; }`;

const renderCard = (place: string, picture: string, name = ''): string =>
  `<div class="card ${place}">
    <div style="background-image: url(${ASSETS_URL}${picture}.webp)"></div>
    ${name && `<b>${name}</b>`}
  </div>`;

const renderPreview = (preview: Preview): string => `<style>${CSS}</style>
<body class="${preview.language}">
  <div class="copy">
    <div class="brand"><svg viewBox="4 3 24 26" width="42">${STAR}</svg>Parley</div>
    <h1>${preview.title}<i>.</i></h1>
    <p>${preview.line}</p>
    <small>${preview.note}</small>
  </div>
  ${renderCard('left', 'card-s0-0')}
  ${renderCard('right', 'card-s4-0')}
  ${renderCard('middle', 'card-s2-0', preview.middleCard)}
</body>`;

const ICON = `<style>* { margin: 0; }</style>
<svg viewBox="0 0 32 32" width="192" height="192" style="display: block">
  <rect width="32" height="32" fill="#0b1c21"/>${STAR}
</svg>`;

async function draw(page: Page, html: string): Promise<void> {
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

const executablePath = process.env['CHROMIUM_PATH'];
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage({ viewport: SIZE });
// Pages from a file may load other files, which about:blank may not.
await page.goto(ASSETS_URL + 'icon.png');

for (const preview of PREVIEWS) {
  await draw(page, renderPreview(preview));
  // JPEG, because some chat apps can't show newer formats.
  const path = join(ASSETS, `share-${preview.language}.jpg`);
  await page.screenshot({ path, type: 'jpeg', quality: 86 });
}
await page.setViewportSize(ICON_SIZE);
await draw(page, ICON);
await page.screenshot({ path: join(ASSETS, 'icon.png') });
await browser.close();
