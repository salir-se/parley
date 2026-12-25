import type { Page, Route } from 'playwright-core';

import { ACCEPT } from '#engine';
import { AI_DEMO } from './steps';
import { describeLook, firstLine, Tab } from './tab';
import type { Look, SmokeRun } from './tab';

const KEY_START = 'sk-or-';
const KEY = KEY_START + 'v1-' + 'a1'.repeat(32);
const SIGN_IN_CODE = 'test-code';
const TURNS = 3;
/** An easy story. Harder ones can fall apart before the test signs in again to continue. */
const CALM_STORY = '30';
/** The slowest pace of an AI match, and how often to look for its next move. */
const MODEL_THINKS = 6300;
const MOVE_ATTEMPTS = 20;
const NETWORK_PAUSE = 50;

/** How the player leaves the sign-in page. "forged" comes back with somebody else's request. */
type Answer = 'cancel' | 'forged' | 'ok';

interface SignInRequest {
  answer: Answer;
  challenge: string | null;
}

/** Stands in for the page where the player allows Parley to use their account. */
function answerSignIn(tab: Tab, signIn: SignInRequest, route: Route): Promise<void> {
  const query = new URL(route.request().url()).searchParams;
  signIn.challenge = query.get('code_challenge');
  const isSafe =
    query.get('limit') === '1' &&
    query.get('expiration') === '1-day' &&
    query.get('code_challenge_method') === 'S256';
  if (!isSafe) {
    tab.report('sign-in request lost its safety limits');
  }

  const back = new URL(query.get('callback_url') ?? '');
  if (signIn.answer !== 'cancel') {
    back.searchParams.set('code', SIGN_IN_CODE);
  }
  const state = signIn.answer === 'forged' ? 'someone-else' : query.get('state');
  back.searchParams.set('state', String(state));
  return route.fulfill({ status: 302, headers: { location: back.href } });
}

/** Stands in for the service that swaps a sign-in code for a key. */
async function handOutKey(tab: Tab, signIn: SignInRequest, route: Route): Promise<void> {
  const body = route.request().postDataJSON() as { code: string; code_verifier: string };
  const verifier = new TextEncoder().encode(body.code_verifier);
  const digest = await crypto.subtle.digest('SHA-256', verifier);
  const proof = Buffer.from(digest).toString('base64url');
  if (body.code !== SIGN_IN_CODE || proof !== signIn.challenge) {
    tab.report('the sign-in proof does not match');
  }
  await route.fulfill({ json: { key: KEY } });
}

/**
 * Stands in for the model. It takes turns between a friendly and a careful move. Nobody pushes
 * back, because that can end the match before the test continues it.
 */
function createModel(): (route: Route) => Promise<void> {
  let calls = 0;
  return async (route) => {
    const request = route.request().postDataJSON() as { a: string; ids: number[]; info: number[] };
    if (request.a !== 'move') {
      await route.continue();
      return;
    }

    calls += 1;
    const isFriendly = calls % 2 === 1;
    const { ids, info } = request;
    // The page marks the opening move, which answers nothing, with a negative number here.
    const isOpening = (info[13] ?? 0) < 0;
    const reply = isFriendly ? 1 : 2;
    const signs = isFriendly && ids.includes(ACCEPT);
    await route.fulfill({
      json: {
        id: signs ? ACCEPT : ids[0],
        rx: isOpening ? -1 : reply,
        rate: isFriendly ? 90 : 95,
        term: 0,
      },
    });
  };
}

const readError = (page: Page): Promise<string> =>
  page.evaluate(() => document.querySelector<HTMLElement>('#keyerror')?.innerText ?? '');

/** Chooses the free AI and comes back from the sign-in page. */
async function goThroughSignIn(tab: Tab, url: string, answer: Answer): Promise<void> {
  await tab.press('setup');
  await tab.press('mode', AI_DEMO);
  await tab.page.selectOption('#scenario', CALM_STORY);
  await tab.press('start');
  await tab.inspect('AI choices');
  if (answer === 'cancel') {
    await tab.snap('choices');
  }
  const isBack = ({ search, href }: URL): boolean => search === '' && href.startsWith(url);
  await Promise.all([tab.page.waitForURL(isBack, { waitUntil: 'load' }), tab.press('freeAI')]);
}

/** After a cancelled or forged sign-in, the player can try again and no secret stays behind. */
async function checkFailedSignIn(tab: Tab, answer: Answer): Promise<void> {
  if (answer === 'cancel') {
    await tab.page.waitForSelector('dialog[open] [data-act=freeAI]', { state: 'attached' });
    const error = await readError(tab.page);
    if (error) {
      tab.report('cancelling shows an error: ' + error);
    }
  } else {
    await tab.page.waitForFunction(() => {
      const error = document.querySelector<HTMLElement>('#keyerror');
      return error !== null && error.innerText.length > 14;
    });
  }
  if (await tab.page.evaluate(() => sessionStorage.getItem('parley-signin'))) {
    tab.report('sign-in secret was left behind');
  }
  await tab.press('dismiss');
}

async function watchMoves(tab: Tab, run: SmokeRun): Promise<void> {
  const countMoves = async (): Promise<number> => (await tab.game()).s.log.length;
  for (let turn = 0; turn < TURNS; turn += 1) {
    const movesPlayed = await countMoves();
    for (let attempt = 0; attempt < MOVE_ATTEMPTS; attempt += 1) {
      if ((await countMoves()) !== movesPlayed) {
        break;
      }
      await tab.page.clock.runFor(MODEL_THINKS);
      await Bun.sleep(NETWORK_PAUSE);
    }
    run.report.turns += 1;
  }
}

async function checkAiMatch(tab: Tab, run: SmokeRun): Promise<void> {
  await tab.page.waitForSelector('[data-act=takeSeat]');
  await tab.press('takeSeat');
  if (tab.page.url().includes('code=')) {
    tab.report('the sign-in code stayed in the address');
  }
  await watchMoves(tab, run);

  const { model, s: match } = await tab.game();
  if (model !== 'openrouter-free' || match.log.length < 2) {
    tab.report('the AI match did not run');
  }
  const stored = await tab.page.evaluate(() =>
    JSON.stringify({ ...localStorage, ...sessionStorage }),
  );
  if (stored.includes(KEY_START)) {
    tab.report('the key was written to browser storage');
  }
  await tab.inspect('AI match');
  await tab.snap('match');
}

/** After a reload the key is gone. Signing in again continues the same match. */
async function checkResume(tab: Tab, signIn: SignInRequest): Promise<void> {
  const { id } = await tab.game();
  await tab.reload();
  await tab.tryPress('resumeGame');
  await tab.press('resumeKey');

  signIn.answer = 'cancel';
  await Promise.all([tab.page.waitForEvent('load'), tab.press('freeAI', 1)]);
  // The button still says "resume" after the way back, or the next try would start a new match.
  await tab.page.waitForSelector('dialog[open] [data-act=freeAI][data-n="1"]');

  signIn.answer = 'ok';
  await Promise.all([tab.page.waitForResponse('**/api/ai'), tab.press('freeAI', 1)]);
  await tab.page.waitForSelector('dialog[open]', { state: 'detached' });
  if ((await tab.game()).id !== id) {
    tab.report('signing in again started another match');
  }
}

/** The free AI sign-in, with OpenRouter and the model replaced by local stand-ins. */
export async function playWithFreeAi(run: SmokeRun, look: Look): Promise<void> {
  const tab = await Tab.open(run, 'free AI sign-in ' + describeLook(look), look);
  const { page } = tab;
  const signIn: SignInRequest = { answer: 'cancel', challenge: null };
  try {
    await page.route('https://openrouter.ai/auth**', (route) => answerSignIn(tab, signIn, route));
    await page.route('https://openrouter.ai/api/v1/auth/keys', (route) =>
      handOutKey(tab, signIn, route),
    );
    await page.route('**/api/ai', createModel());

    for (const answer of ['cancel', 'forged'] as const) {
      signIn.answer = answer;
      await goThroughSignIn(tab, run.url, answer);
      await checkFailedSignIn(tab, answer);
    }
    signIn.answer = 'ok';
    await goThroughSignIn(tab, run.url, 'ok');
    await checkAiMatch(tab, run);
    await checkResume(tab, signIn);
    run.report.matches += 1;
  } catch (error) {
    // The address can hold a sign-in code, so leave the values out.
    const address = page.url().replace(/=[^&]+/g, '=…');
    tab.report(`stopped: ${firstLine(error)} (${signIn.answer}, ${address})`);
    await tab.snap('stopped');
  } finally {
    await tab.close();
  }
}
