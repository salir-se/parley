// The parts of a match that several jobs share.
import { findResultProblems } from './in-page';
import type { Tab } from './tab';

export const ONE_SCREEN = 0;
export const ONLINE = 1;
export const COMPUTER = 2;
export const AI_DEMO = 3;

export interface Setup {
  mode: number;
  seat?: number;
  limit?: number;
}

export async function setUp(tab: Tab, { mode, seat = 0, limit = 5 }: Setup): Promise<void> {
  await tab.press('setup');
  await tab.inspect('setup');
  await tab.press('mode', mode);
  if (mode === ONLINE || mode === COMPUTER) {
    await tab.press('seat', seat);
  }
  await tab.press('limit', limit);
}

export async function checkResult(tab: Tab): Promise<void> {
  tab.report(...(await tab.page.evaluate(findResultProblems)));
  await tab.inspect('result');
  await tab.snap('result');
}
