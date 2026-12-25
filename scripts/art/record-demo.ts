// Records the README demo from a real match against the computer. Needs a running game and ffmpeg.
//   CHROMIUM_PATH=… bun scripts/art/record-demo.ts http://localhost:3000
// Set KEEP=1 to keep the separate pictures.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { chromium } from 'playwright-core';
import type { Browser, Page } from 'playwright-core';

import { ACCEPT, aiMove, canSignNow, which } from '#engine';
import type { MatchView, Move } from '#engine';

const ROOT = join(import.meta.dir, '../..');
const DEMO = 'docs/media/demo.webp';
const VIEWPORT = { width: 1280, height: 920 };

/** The computer may turn the deal down, and the demo should end with a signature. */
const MAX_TAKES = 8;
const MAX_TURNS = 6;
/** The turn that also shows the What if? tree. */
const TREE_TURN = 1;
/** Later turns look the same, so only the first ones are shown. */
const TURNS_WITH_CARD = 4;
const TURNS_WITH_REPLY = 2;

const PRICE = 3;
/** Move ids from here up are not cards: listen, walk away and sign. */
const FIRST_NON_CARD = 60;

interface Frame {
  image: Buffer;
  seconds: number;
}

interface Take {
  signed: boolean;
  frames: Frame[];
}

/** Clicks the first usable button for an action, with this number if there is one. */
const press = (page: Page, action: string, number?: number): Promise<void> =>
  page.evaluate(
    ({ action, number }) => {
      const buttons = document.querySelectorAll<HTMLButtonElement>(`[data-act="${action}"]`);
      const isUsable = (button: HTMLButtonElement): boolean =>
        !button.disabled &&
        button.offsetParent !== null &&
        (number === undefined || button.dataset['n'] === String(number));
      [...buttons].find(isUsable)?.click();
    },
    { action, number },
  );

async function readMatch(page: Page): Promise<MatchView> {
  const saved = await page.evaluate(() => sessionStorage.getItem('parley-game'));
  if (saved === null) {
    throw new Error('The game has not saved a match.');
  }
  return (JSON.parse(saved) as { s: MatchView }).s;
}

async function takeFrame(page: Page, seconds: number): Promise<Frame> {
  // Keep the pointer away from the cards, so none of them is lifted.
  await page.mouse.move(0, 0);
  await page.waitForTimeout(350);
  return { image: await page.screenshot(), seconds };
}

async function showTree(page: Page): Promise<Frame> {
  await press(page, 'map');
  await page.waitForSelector('[data-act=node]');
  await press(page, 'node', 0);
  await page.waitForSelector(
    '[data-part=tree][data-ready=true] [data-grade]:not([data-grade=hidden])',
    {
      timeout: 20_000,
    },
  );
  const frame = await takeFrame(page, 2.4);
  await press(page, 'board');
  return frame;
}

/** Picks the reaction, the card and its price, but does not play them yet. */
async function chooseCard(page: Page, match: MatchView, move: Move): Promise<void> {
  if (match.log.length > 0) {
    await press(page, 'rx', move.rx);
  }
  const kind = which(move.id);
  await press(page, 'suit', kind);
  await press(page, 'intent', move.id);
  if (kind === PRICE) {
    await page.selectOption('[data-dpick=rate]', String(move.rate));
    await page.selectOption('[data-dpick=term]', String(move.term));
  }
}

/** Waits up to six seconds for the computer's answer and returns the match after it. */
async function waitForReply(page: Page): Promise<MatchView> {
  let match = await readMatch(page);
  for (let check = 0; check < 40 && !match.over && match.turn !== 0; check += 1) {
    await page.waitForTimeout(150);
    match = await readMatch(page);
  }
  return match;
}

async function playMatch(browser: Browser, url: string): Promise<Take> {
  const page = await browser.newPage({
    viewport: VIEWPORT,
    locale: 'en-US',
    reducedMotion: 'reduce',
  });
  const frames: Frame[] = [];

  await page.goto(url + '/en', { waitUntil: 'networkidle' });
  frames.push(await takeFrame(page, 1.6));
  await press(page, 'quick');
  frames.push(await takeFrame(page, 1.8));
  await press(page, 'takeSeat');

  let match = await readMatch(page);
  for (let turn = 0; turn < MAX_TURNS && !match.over; turn += 1) {
    const move: Move = canSignNow(match) ? { id: ACCEPT, rx: -1 } : aiMove(match);
    if (turn === TREE_TURN) {
      frames.push(await showTree(page));
    }

    if (move.id === ACCEPT) {
      await press(page, 'sign');
    } else if (move.id >= FIRST_NON_CARD) {
      break;
    } else {
      await chooseCard(page, match, move);
      if (turn < TURNS_WITH_CARD) {
        frames.push(await takeFrame(page, 1.7));
      }
      await press(page, 'commit');
    }

    match = await waitForReply(page);
    if (!match.over && turn < TURNS_WITH_REPLY) {
      frames.push(await takeFrame(page, 1.5));
    }
  }

  frames.push(await takeFrame(page, 2.6));
  await page.close();
  return { signed: match.signed, frames };
}

async function recordSignedMatch(browser: Browser, url: string): Promise<Frame[]> {
  for (let attempt = 0; attempt < MAX_TAKES; attempt += 1) {
    const take = await playMatch(browser, url);
    if (take.signed) {
      return take.frames;
    }
  }
  throw new Error(`No deal in ${MAX_TAKES} tries, run it again.`);
}

/** Writes the pictures and a list of them for ffmpeg, and returns the path of the list. */
function writeFrames(folder: string, frames: Frame[]): string {
  const lines = frames.flatMap(({ image, seconds }, index) => {
    const path = join(folder, `${index}.png`);
    writeFileSync(path, image);
    return [`file '${path}'`, `duration ${seconds}`];
  });
  // ffmpeg ignores the last duration unless the last picture is listed again.
  lines.push(`file '${join(folder, `${frames.length - 1}.png`)}'`);

  const list = join(folder, 'list.txt');
  writeFileSync(list, lines.join('\n') + '\n');
  return list;
}

function encodeDemo(list: string): void {
  const input = ['-f', 'concat', '-safe', '0', '-i', list];
  const size = ['-vf', 'scale=960:-1:flags=lanczos'];
  const codec = ['-c:v', 'libwebp_anim', '-quality', '70', '-compression_level', '6'];
  const playback = ['-loop', '0', '-fps_mode', 'passthrough'];
  const { success, stderr } = Bun.spawnSync(
    ['ffmpeg', '-y', ...input, ...size, ...codec, ...playback, join(ROOT, DEMO)],
    { stderr: 'pipe' },
  );
  if (!success) {
    throw new Error(stderr.toString().slice(-800));
  }
}

const url = process.argv[2] ?? 'http://localhost:3000';
const executablePath = process.env['CHROMIUM_PATH'];
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const frames = await recordSignedMatch(browser, url);
await browser.close();

const folder = mkdtempSync(join(tmpdir(), 'parley-demo-'));
try {
  encodeDemo(writeFrames(folder, frames));
} finally {
  if (process.env['KEEP']) {
    console.log(folder);
  } else {
    rmSync(folder, { recursive: true, force: true });
  }
}

const seconds = frames.reduce((total, frame) => total + frame.seconds, 0);
console.log(`${DEMO}: ${frames.length} frames, ${seconds.toFixed(1)} seconds`);
