import type { MatchView, Side } from '#engine';
import { ownSecret, SIDES } from '#engine';
import type { StoredGame } from './in-page';
import { checkResult, ONLINE, setUp } from './steps';
import { describeLook, firstLine, Tab } from './tab';
import type { Look, SmokeRun } from './tab';

const ROUNDS = 5;
/** Two moves a round, and two extra looks to see that both screens reached the end. */
const MAX_STEPS = 2 * ROUNDS + 2;
/** The page asks for news every two seconds or so. */
const NEWS_INTERVAL = 2400;
const NEWS_ATTEMPTS = 20;
const NETWORK_PAUSE = 60;
const [PROOF, PRICE, SIGN] = [2, 3, 4] as const;

type Seats<T> = readonly [seller: T, buyer: T];

/** Lets the host invite the guest, and opens the board on both screens. */
async function meet(host: Tab, openGuest: (invitation: string) => Promise<Tab>): Promise<Tab> {
  await setUp(host, { mode: ONLINE, limit: ROUNDS });
  await host.inspect('online setup');
  await host.press('create');
  await host.page.waitForSelector('[data-part=invite-link]');
  await host.inspect('lobby');
  await host.snap('lobby');

  const guest = await openGuest(await host.page.inputValue('[data-part=invite-link]'));
  await guest.inspect('invitation');
  await guest.snap('invitation');
  await guest.press('join');
  await guest.page.waitForSelector('[data-act=takeSeat]');
  await host.page.clock.runFor(NEWS_INTERVAL);
  await host.page.waitForSelector('[data-act=takeSeat]');
  await host.press('takeSeat');
  await guest.press('takeSeat');
  return guest;
}

function checkSecrets(tab: Tab, { s: match }: StoredGame, side: Side): void {
  if (!match.over && match.secret[1 - side]) {
    tab.report('a player received the other hand');
  }
  if (match.matchid?.[1 - side]) {
    tab.report('a player received the other match ID');
  }
}

function neededSuit(match: MatchView, side: Side): number {
  if (!match.seen[PROOF]) {
    return PROOF;
  }
  if (!match.seen[PRICE]) {
    return PRICE;
  }
  return match.risk[side] > ownSecret(match, side).risk ? PROOF : SIGN;
}

async function makeMove(tab: Tab, match: MatchView): Promise<void> {
  if (match.canAccept) {
    await tab.press('sign');
    return;
  }
  const side = match.turn;
  if (match.log.length > 0) {
    await tab.press('rx', match.risk[side] > 40 ? 2 : 1);
  }
  await tab.press('suit', neededSuit(match, side));
  await tab.press('intent');
  await tab.press('commit');
}

/** Moves the page's clock until the move has arrived, or gives up. */
async function waitForMove(tab: Tab, movesPlayed: number): Promise<void> {
  for (let attempt = 0; attempt < NEWS_ATTEMPTS; attempt += 1) {
    if ((await tab.game()).s.log.length !== movesPlayed) {
      return;
    }
    await tab.page.clock.runFor(NEWS_INTERVAL);
    await Bun.sleep(NETWORK_PAUSE);
  }
}

async function playToEnd(run: SmokeRun, tabs: Seats<Tab>): Promise<void> {
  for (let step = 0; step < MAX_STEPS; step += 1) {
    const games: Seats<StoredGame> = [await tabs[0].game(), await tabs[1].game()];
    const movesPlayed = games[0].s.log.length;
    if (games[1].s.log.length !== movesPlayed) {
      throw new Error('the two screens are out of step');
    }
    if (games.every(({ s: match }) => match.over)) {
      return;
    }

    for (const side of SIDES) {
      checkSecrets(tabs[side], games[side], side);
      await tabs[side].inspectBoard('online board');
    }
    const side = games[0].s.turn;
    await makeMove(tabs[side], games[side].s);
    await waitForMove(tabs[side], movesPlayed);
    await waitForMove(tabs[side === 0 ? 1 : 0], movesPlayed);
    run.report.turns += 1;
  }
  throw new Error('the duel never ended');
}

/** Two players in two separate browsers play each other online. The host sells. */
export async function playDuel(run: SmokeRun, look: Look): Promise<void> {
  const name = 'online duel ' + describeLook(look);
  const tabs: Tab[] = [];
  const openTab = async (url?: string): Promise<Tab> => {
    const tab = await Tab.open(run, name, look, url);
    tabs.push(tab);
    return tab;
  };
  try {
    const host = await openTab();
    const guest = await meet(host, openTab);
    await playToEnd(run, [host, guest]);
    await checkResult(host);
    await checkResult(guest);
    run.report.matches += 1;
  } catch (error) {
    run.report.add(name, 'stopped: ' + firstLine(error));
    for (const [n, tab] of tabs.entries()) {
      await tab.snap(`stopped ${n}`);
    }
  } finally {
    for (const tab of tabs) {
      await tab.close();
    }
  }
}
