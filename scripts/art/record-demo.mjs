// Records the README demo from a real match against the computer. Needs a running game and ffmpeg.
//   CHROMIUM_PATH=… bun scripts/art/record-demo.mjs http://localhost:3000
import { chromium } from 'playwright-core';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const url = process.argv[2] || 'http://localhost:3000';
const dir = mkdtempSync(join(tmpdir(), 'parley-demo-'));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
async function play() {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 920 },
    locale: 'en-US',
    reducedMotion: 'reduce',
  });
  const frames = [];
  const shot = async (seconds) => {
    await page.mouse.move(0, 0);
    await page.waitForTimeout(350);
    frames.push([await page.screenshot(), seconds]);
  };
  const press = (act, n) =>
    page.evaluate(
      ([act, n]) =>
        [...document.querySelectorAll('[data-act="' + act + '"]')]
          .find((b) => !b.disabled && b.offsetParent && (n == null || b.dataset.n === String(n)))
          ?.click(),
      [act, n],
    );
  const state = () => page.evaluate(() => JSON.parse(sessionStorage.getItem('parley-game')).s);
  await page.goto(url + '/en', { waitUntil: 'networkidle' });
  await shot(1.6);
  await press('quick');
  await shot(1.8);
  await press('takeSeat');
  for (let turn = 0; turn < 6; turn++) {
    let s = await state();
    if (s.over) {
      break;
    }
    const move = await page.evaluate(() => {
      const s = JSON.parse(sessionStorage.getItem('parley-game')).s;
      return s.log.at(-1)?.kind === 4 && !gates(s).length ? { id: 70 } : aiMove(s);
    });
    if (turn === 1) {
      await press('map');
      await page.waitForSelector('.treeNode');
      await press('node', 0);
      await page.waitForSelector('.treeStage[data-ready=true] .score:is(.good,.fair,.poor)', {
        timeout: 20000,
      });
      await shot(2.4);
      await press('board');
    }
    if (move.id === 70) {
      await press('sign');
    } else if (move.id >= 60) {
      break;
    } else {
      if (s.log.length) {
        await press('rx', move.rx);
      }
      await press('suit', Math.floor(move.id / 10));
      await press('intent', move.id);
      if (Math.floor(move.id / 10) === 3) {
        await page.selectOption('[data-dpick=rate]', String(move.rate));
        await page.selectOption('[data-dpick=term]', String(move.term));
      }
      if (turn < 4) {
        await shot(1.7);
      }
      await press('commit');
    }
    for (let n = 0; n < 40; n++) {
      s = await state();
      if (s.over || s.turn === 0) {
        break;
      }
      await page.waitForTimeout(150);
    }
    if (!s.over && turn < 2) {
      await shot(1.5);
    }
  }
  const s = await state();
  await shot(2.6);
  await page.close();
  return { won: !!s.signed, frames };
}
let take;
for (let n = 0; n < 8 && !take?.won; n++) {
  take = await play();
}
await browser.close();
if (!take.won) {
  throw Error('no deal in eight tries, run it again');
}
const list = take.frames.map(([image, seconds], i) => {
  const file = join(dir, i + '.png');
  writeFileSync(file, image);
  return "file '" + file + "'\nduration " + seconds;
});
writeFileSync(
  join(dir, 'list.txt'),
  list.join('\n') + "\nfile '" + join(dir, take.frames.length - 1 + '.png') + "'\n",
);
const { status, stderr } = spawnSync(
  'ffmpeg',
  [
    '-y',
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    join(dir, 'list.txt'),
    '-vf',
    'scale=960:-1:flags=lanczos',
    '-c:v',
    'libwebp_anim',
    '-quality',
    '70',
    '-compression_level',
    '6',
    '-loop',
    '0',
    '-fps_mode',
    'passthrough',
    'docs/media/demo.webp',
  ],
  { encoding: 'utf8' },
);
if (process.env.KEEP) {
  console.log(dir);
} else {
  rmSync(dir, { recursive: true, force: true });
}
if (status) {
  throw Error(stderr.slice(-800));
}
console.log(
  'docs/media/demo.webp:',
  take.frames.length,
  'frames,',
  take.frames.reduce((a, x) => a + x[1], 0).toFixed(1),
  'seconds',
);
