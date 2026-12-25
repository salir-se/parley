import { chooseMove } from './in-page';
import type { Style } from './in-page';
import { tryPlans } from './plans';
import { checkResult, COMPUTER, setUp } from './steps';
import type { Setup } from './steps';
import { describeLook, firstLine, Tab } from './tab';
import type { Look, SmokeRun } from './tab';
import { playTurn } from './turn';

export interface MatchOptions extends Setup, Look {
  style?: Style;
  story?: number;
}

const MODE_NAMES = ['both sides', 'online', 'vs AI', 'AI demo'];
/** The computer waits three seconds before it answers. The page's clock is fake, so this is quick. */
const COMPUTER_THINKS = 3100;
/** Opening every panel is slow, so only the first turns do it. */
const TOURED_TURNS = 3;
const RELOADED_TURN = 2;
const HELP_PAGES = 5;
const PLAN_PAGE = 3;

/** Opens the help and goes through every page. */
async function tourHelp(tab: Tab, takesPictures: boolean): Promise<void> {
  for (let page = 1; page < HELP_PAGES; page += 1) {
    await tab.press('lessonPage', page);
    if (page === PLAN_PAGE) {
      await tab.press('lessonPlan', 2);
    }
    await tab.inspect(`help page ${page + 1}`);
    if (page === PLAN_PAGE && takesPictures) {
      await tab.snap('help plan');
    }
  }
}

/** Opens every panel next to the board. */
async function tourPanels(tab: Tab, step: number): Promise<void> {
  const takesPictures = step === 0;
  await tab.press('map');
  await tab.inspect('what if map');
  if (step !== 1) {
    await tryPlans(tab, step === 0 ? Infinity : 1);
  }
  if (takesPictures) {
    await tab.snap('map');
  }
  await tab.press('board');

  for (const [action, label] of [
    ['intel', 'intelligence'],
    ['history', 'conversation'],
    ['help', 'help'],
  ] as const) {
    await tab.press(action);
    await tab.inspect(label);
    if (action === 'help') {
      await tourHelp(tab, takesPictures);
    }
    if (takesPictures) {
      await tab.snap(label);
    }
    await tab.press('dismiss');
  }
}

/** On a shared screen, the hand stays covered until the next player asks for it. */
async function uncoverHand(tab: Tab): Promise<void> {
  if (await tab.tryPress('uncover')) {
    await tab.inspect('hand reveal');
  }
}

/** A reload must resume the same turn. */
async function reload(tab: Tab, movesPlayed: number): Promise<void> {
  await tab.page.reload();
  const { s: match } = await tab.game();
  const board = await tab.page.$('[data-part=controls],[data-part=hand-over]');
  if (match.log.length !== movesPlayed || !board) {
    tab.report('reload lost the match');
  }
  await uncoverHand(tab);
}

async function waitForComputer(tab: Tab, movesPlayed: number): Promise<void> {
  await tab.page.clock.runFor(COMPUTER_THINKS);
  if ((await tab.game()).s.log.length !== movesPlayed + 1) {
    throw new Error('the AI did not move');
  }
}

async function playToEnd(tab: Tab, run: SmokeRun, options: MatchOptions): Promise<void> {
  const { mode, seat = 0, limit = 5, style = 'sensible' } = options;
  for (let step = 0; step < limit * 2 + 4; step += 1) {
    const { s: match } = await tab.game();
    const movesPlayed = match.log.length;
    if (match.over) {
      return;
    }
    if (mode === COMPUTER && match.turn !== seat) {
      run.report.turns += 1;
      await waitForComputer(tab, movesPlayed);
      continue;
    }

    await uncoverHand(tab);
    await tab.inspectBoard('board');
    if (step < TOURED_TURNS) {
      await tourPanels(tab, step);
    }
    if (step === RELOADED_TURN) {
      await reload(tab, movesPlayed);
    }
    await playTurn(tab, await tab.page.evaluate(chooseMove, style), step < TOURED_TURNS);
    run.report.turns += 1;
  }
  if (!(await tab.game()).s.over) {
    throw new Error('the match never ended');
  }
}

/** Every recorded turn must replay without errors. */
async function watchReplay(tab: Tab): Promise<void> {
  await tab.press('watch');
  await tab.press('pause');
  const { s: match } = await tab.game();
  for (let turn = 0; turn < match.log.length; turn += 1) {
    await tab.inspect('replay');
    if (!(await tab.tryPress('next'))) {
      return;
    }
  }
}

/** Plays one match from the start screen to the replay, on one screen or against the computer. */
export async function playMatch(run: SmokeRun, options: MatchOptions): Promise<void> {
  const { mode, seat = 0, style = 'sensible', story } = options;
  const name = [
    ...(story === undefined ? [] : [`story ${story}`]),
    ...[MODE_NAMES[mode], seat === 1 ? 'buyer' : 'seller', style, describeLook(options)],
  ].join(' ');
  const tab = await Tab.open(run, name, options);
  try {
    await tab.inspect('menu');
    await tab.snap('menu');
    await setUp(tab, options);
    if (story !== undefined) {
      await tab.page.selectOption('#scenario', String(story));
      await tab.inspect('story chosen');
    }
    await tab.press('start');
    await tab.inspect('case brief');
    await tab.snap('brief');
    await tab.press('takeSeat');

    await playToEnd(tab, run, options);
    await checkResult(tab);
    await watchReplay(tab);
    run.report.matches += 1;
  } catch (error) {
    tab.report('stopped: ' + firstLine(error));
    await tab.snap('stopped');
  } finally {
    await tab.close();
  }
}
