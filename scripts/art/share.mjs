// Draws the link-preview pictures and the icon into src/web/assets/. Run it again after changing the words:
//   CHROMIUM_PATH=… bun scripts/art/share.mjs
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const web = pathToFileURL(resolve('src/web/assets')).href + '/';
const words = [
  [
    'en',
    'Make a deal',
    'Every card is something you can say.',
    'Free card game · Play in your browser',
    ['Ask', 'Proof', 'Sign'],
  ],
  [
    'sv',
    'Gör en affär',
    'Varje kort är något du kan säga.',
    'Gratis kortspel · Spela i webbläsaren',
    ['Fråga', 'Bevis', 'Skriv på'],
  ],
  [
    'ru',
    'Заключите сделку',
    'Каждая карта — это реплика.',
    'Бесплатная игра · Прямо в браузере',
    ['Вопрос', 'Факты', 'Подпись'],
  ],
];
const star = '<path d="M16 4Q17 15 27 16Q17 17 16 28Q15 17 5 16Q15 15 16 4" fill="#edc681"/>';
const css = `@font-face{font-family:DM;src:url(${web}DMSans_400Regular.woff)}@font-face{font-family:DM;src:url(${web}DMSans_700Bold.woff);font-weight:700}@font-face{font-family:Book;src:url(${web}Fraunces_400Regular.woff)}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;color:#f7f3e7;font-family:DM,'Noto Sans','DejaVu Sans',sans-serif;background:radial-gradient(ellipse at 74% 48%,#2a7472,#123b40 42%,#071c23 95%)}
.copy{position:absolute;left:70px;top:0;height:630px;width:560px;display:flex;flex-direction:column;justify-content:center}
.brand{display:flex;align-items:center;gap:14px;font:44px Book,serif;color:#edc681}
h1{font:400 88px/1.02 Book,'P052',serif;margin:26px 0 22px;letter-spacing:-.02em}.ru h1{font-size:76px}h1 i{color:#edc681;font-style:normal}
p{font-size:32px;line-height:1.3}small{display:block;margin-top:34px;font-size:23px;color:#edc681}
.card{position:absolute;width:272px;height:400px;border-radius:20px;border:3px solid #e0bd7c;overflow:hidden;background:#f4ead5;color:#17353a;box-shadow:0 26px 50px #000a}
.card div{height:270px;background-size:cover;background-position:center}.card b{display:flex;height:124px;align-items:center;justify-content:center;font:400 42px Book,'P052',serif}
.c0 div,.c2 div{height:100%}.c0{left:640px;top:130px;transform:rotate(-11deg)}.c2{left:862px;top:130px;transform:rotate(11deg)}.c1{left:751px;top:92px}`;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(web + 'icon.png');
async function draw(html, file, size, options) {
  await page.setViewportSize(size);
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'src/web/assets/' + file, ...options });
}
for (const [code, title, line, small, cards] of words) {
  await draw(
    `<style>${css}</style><body class="${code}"><div class="copy"><div class="brand"><svg viewBox="4 3 24 26" width="42">${star}</svg>Parley</div><h1>${title}<i>.</i></h1><p>${line}</p><small>${small}</small></div>` +
      [0, 2, 1]
        .map(
          (k) =>
            `<div class="card c${k}"><div style="background-image:url(${web}card-${['s0-0', 's2-0', 's4-0'][k]}.webp)"></div>${k === 1 ? '<b>' + cards[k] + '</b>' : ''}</div>`,
        )
        .join(''),
    'share-' + code + '.jpg',
    { width: 1200, height: 630 },
    { type: 'jpeg', quality: 86 },
  );
}
await draw(
  `<style>*{margin:0}</style><svg viewBox="0 0 32 32" width="192" height="192" style="display:block"><rect width="32" height="32" fill="#0b1c21"/>${star}</svg>`,
  'icon.png',
  { width: 192, height: 192 },
  {},
);
await browser.close();
