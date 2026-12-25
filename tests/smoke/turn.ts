import { ACCEPT, clamp, LISTEN, otherSide, WALK_AWAY, which } from '../../src/engine';
import type { MatchState, Move } from '../../src/engine';
import { findEngineDisagreements, readPreview, readSpokenLine } from './in-page';
import type { Preview } from './in-page';
import type { Tab } from './tab';

const PRICE = 3;

/** What each surprise does to the risk of seller and buyer. */
const SURPRISE_RISK = new Map([
  [1, [0, 31]],
  [2, [30, 0]],
  [4, [19, 19]],
]);

function surpriseTrust(event: number, side: number): number {
  if (event === 3) {
    return 8;
  }
  return event === 5 && side === 1 ? -10 : 0;
}

/** Compares the numbers on the card with what playing it did. */
function findBrokenPromises(before: MatchState, after: MatchState, preview: Preview): string[] {
  const entry = after.log[before.log.length];
  // Luck and old tricks add to what the card shows. The engine check covers the exact limits.
  const hasExtraEffects = entry?.luck !== undefined || Boolean(entry?.late?.length);
  if (!entry || hasExtraEffects) {
    return [];
  }

  const me = before.turn;
  const them = otherSide(me);
  const surpriseRisk = SURPRISE_RISK.get(entry.event) ?? [0, 0];
  const [trust = Number.NaN, mine = Number.NaN, other = Number.NaN] = preview.effects;
  const promises = [
    {
      ...{ name: 'trust', shown: trust, result: after.trust[them] },
      expected: before.trust[them] + trust + surpriseTrust(entry.event, them),
    },
    {
      ...{ name: 'own risk', shown: mine, result: after.risk[me] },
      expected: before.risk[me] + mine + (surpriseRisk[me] ?? 0),
    },
    {
      ...{ name: 'their risk', shown: other, result: after.risk[them] },
      expected: before.risk[them] + other + (surpriseRisk[them] ?? 0),
    },
  ];
  return promises
    .filter(({ expected, result }) => clamp(expected, 0, 100) !== result)
    .map(({ name, shown }) => `card promised ${name} ${shown} but the result differs`);
}

const withoutQuotes = (text: string): string =>
  text.replace(/[“”]/g, '').replace(/\s+/g, ' ').trim();

async function checkSpokenLine(tab: Tab, preview: Preview, isOpening: boolean): Promise<void> {
  const shown = await tab.page.evaluate(readSpokenLine);
  if (shown === null) {
    return;
  }
  const spoken = withoutQuotes(shown);
  const promised = withoutQuotes(`${preview.reply ?? ''} ${preview.line}`);
  // The opening move also answers the first objection, so it can start with an extra sentence.
  const isSame = isOpening ? spoken.endsWith(promised) : spoken === promised;
  if (!isSame) {
    tab.report(`spoken line differs from the preview: "${promised}" became "${spoken}"`);
  }
}

/** Chooses a card and its terms, and returns what the screen promises about it. */
async function chooseCard(tab: Tab, move: Move, isOpening: boolean): Promise<Preview> {
  if (!isOpening) {
    await tab.press('rx', move.rx);
  }
  await tab.press('suit', which(move.id));
  await tab.press('intent', move.id);
  if (which(move.id) === PRICE) {
    await tab.page.selectOption('[data-dpick=rate]', String(move.rate));
    await tab.page.selectOption('[data-dpick=term]', String(move.term));
  }
  return tab.page.evaluate(readPreview);
}

/** Uses the controls for this move. Returns the card's promises, if the move is a card. */
async function makeMove(
  tab: Tab,
  move: Move,
  { turn, takesPicture }: { turn: number; takesPicture: boolean },
): Promise<Preview | null> {
  switch (move.id) {
    case ACCEPT:
      await tab.press('sign');
      return null;
    case WALK_AWAY:
      await tab.press('walk');
      await tab.inspect('leave question');
      await tab.press('quit');
      return null;
    case LISTEN:
      await tab.press('rx', move.rx);
      await tab.press('listen');
      return null;
    default: {
      const preview = await chooseCard(tab, move, turn === 0);
      await tab.inspect('card chosen');
      if (takesPicture) {
        await tab.snap(`turn ${turn}`);
      }
      await tab.press('commit');
      return preview;
    }
  }
}

/** Reads a match in which this tab plays both sides, or plays against the computer. */
async function readFullMatch(tab: Tab): Promise<MatchState> {
  const { s: match } = await tab.game();
  const [seller, buyer] = match.secret;
  if (!seller || !buyer) {
    throw new Error('the tab does not know both hands');
  }
  return { ...match, secret: [seller, buyer] };
}

/** Makes one move with the controls on the screen, and compares the outcome with the promise. */
export async function playTurn(tab: Tab, move: Move, takesPicture: boolean): Promise<void> {
  const before = await readFullMatch(tab);
  const turn = before.log.length;
  const preview = await makeMove(tab, move, { turn, takesPicture });
  const after = await readFullMatch(tab);

  tab.report(...(await tab.page.evaluate(findEngineDisagreements, { before, after, move })));
  const isPrice = which(move.id) === PRICE;
  if (isPrice && (after.rate !== move.rate || after.term !== move.term)) {
    tab.report('offer changed after playing');
  }
  if (preview) {
    tab.report(...findBrokenPromises(before, after, preview));
    if (!after.over) {
      await checkSpokenLine(tab, preview, turn === 0);
    }
  }
}
