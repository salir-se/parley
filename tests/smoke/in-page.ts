// These functions run inside the browser. Playwright sends each one there as text, so a function
// can only use its own arguments and the global names of the page, never an import or a helper
// from this file. Those that check something return a list of problems in words.
import type * as Engine from '#engine';
import type { MatchState, MatchView, Move, Reaction } from '#engine';
import type { PageTools } from './page-tools';

/** The rules, which page-tools.ts puts in every page. */
declare const parley: PageTools;

/** The match as the page keeps it in the browser tab. */
export interface StoredGame {
  id: string;
  mode: number;
  seat: Engine.Side;
  model?: string;
  s: MatchView;
}

export const readGame = (): StoredGame =>
  JSON.parse(sessionStorage.getItem('parley-game') ?? 'null') as StoredGame;

/**
 * Activates a control directly, because fanned cards overlap and can't be clicked by position.
 * Returns false when there is no usable control.
 */
export function pressControl({ action, n }: { action: string; n: number | undefined }): boolean {
  const controls = [...document.querySelectorAll<HTMLButtonElement>(`[data-act="${action}"]`)];
  const control = controls.find(
    (button) =>
      !button.disabled &&
      button.offsetParent !== null &&
      (n === undefined || button.dataset['n'] === String(n)),
  );
  control?.click();
  return control !== undefined;
}

/** Checks for any screen: leftover template text, clipped content and sideways scrolling. */
export function findScreenProblems({ isRussian }: { isRussian: boolean }): string[] {
  const problems: string[] = [];
  const page = document.documentElement;
  const dialog = document.querySelector<HTMLDialogElement>('dialog[open]');
  const root = dialog ?? document.body;
  const text = root.innerText;

  for (const [found] of text.matchAll(
    /.{0,30}(undefined|NaN|\[object|null\b|\{\w+\}|\|).{0,30}/g,
  )) {
    problems.push('broken text: ' + found.trim());
  }
  for (const [found] of text.matchAll(
    /.{0,30}(\.\.(?!\.)|,\.|\s[,.;](?=\s)|\?\.|!\.|“\s|(?<!\p{L}[.,]?)\s”(?!\p{L})|\b(\p{L}{3,}) \2\b).{0,20}/giu,
  )) {
    problems.push('punctuation or repeated word: ' + found.trim());
  }
  if (isRussian) {
    for (const [found] of text.matchAll(/\b[A-Za-z]{4,}(?: [A-Za-z]{3,})+\b/g)) {
      // A room code can be all letters, so it is not a missing translation.
      const isRoomCode = /^[A-Z2-9]{5} [A-Z2-9]{5}$/.test(found);
      const isName = /Alex|Maya|Reed|Chen|English|Parley|GPT|OpenAI|API/i.test(found);
      if (!isRoomCode && !isName) {
        problems.push('untranslated: ' + found);
      }
    }
  }

  if (page.scrollWidth > innerWidth + 1) {
    problems.push(`page scrolls sideways by ${page.scrollWidth - innerWidth}px`);
  }
  // A dialog scrolls on its own, so the page check above can't see it.
  if (dialog && dialog.scrollWidth > dialog.clientWidth + 1) {
    const edge = dialog.getBoundingClientRect().left + dialog.clientLeft + dialog.clientWidth;
    const wide = [...dialog.querySelectorAll('*')].find(
      (element) => element.getBoundingClientRect().right > edge + 1,
    );
    problems.push(
      'dialog scrolls sideways because of ' + (wide?.getAttribute('class') ?? wide?.tagName ?? '?'),
    );
  }

  const hidesOverflow = (value: string): boolean => value === 'hidden' || value === 'clip';
  for (const element of root.querySelectorAll(
    'button,p,b,h1,h2,h3,strong,small,span,.paper,[data-part=script],blockquote',
  )) {
    const content = element.textContent.trim();
    if (
      !element.checkVisibility() ||
      !content ||
      element.closest('[data-spoken],[aria-hidden=true]')
    ) {
      continue;
    }
    const css = getComputedStyle(element);
    const isCutOff =
      (hidesOverflow(css.overflowX) && element.scrollWidth > element.clientWidth + 2) ||
      (hidesOverflow(css.overflowY) && element.scrollHeight > element.clientHeight + 3);
    if (isCutOff) {
      problems.push(`clipped ${element.className || element.tagName}: ${content.slice(0, 50)}`);
    }
  }

  for (const button of root.querySelectorAll('button')) {
    const hasName = button.innerText.trim() !== '' || Boolean(button.getAttribute('aria-label'));
    if (button.checkVisibility() && !hasName) {
      problems.push('button without a name: ' + String(button.dataset['act']));
    }
  }
  return problems;
}

/** Compares what the board shows with the match it was drawn from. */
export function findBoardProblems(): string[] {
  const problems: string[] = [];
  const tidy = (text: string | undefined): string => (text ?? '').replace(/\s+/g, ' ').trim();
  const compare = (label: string, shown: string | undefined, expected: string): void => {
    if (tidy(shown) !== tidy(expected)) {
      problems.push(`${label} shows "${tidy(shown)}", engine says "${tidy(expected)}"`);
    }
  };

  const game = JSON.parse(sessionStorage.getItem('parley-game') ?? 'null') as StoredGame;
  const { s: match, mode, seat } = game;
  const ONLINE = 1;
  const COMPUTER = 2;
  const side = mode === ONLINE || mode === COMPUTER ? seat : match.turn;
  const secret = parley.ownSecret(match, side);

  const title = document.querySelector<HTMLElement>('[data-part=title]')?.innerText ?? '';
  if (!title.includes(parley.money(parley.cash(match)))) {
    problems.push('title price is not ' + parley.money(parley.cash(match)));
  }
  const round = Math.min(match.limit, 1 + Math.floor(match.log.length / 2));
  if (!tidy(title).includes(`${round} / ${match.limit}`)) {
    problems.push('title round is wrong');
  }
  if (match.over || match.turn !== side) {
    return problems;
  }

  const isBuyer = side === 1;
  const isPriceBad = isBuyer ? match.rate > secret.money : match.rate < secret.money;
  const risk = match.risk[side];
  const trust = match.trust[side];
  const expected = [
    {
      value: parley.money(parley.cash(match)),
      limit: (isBuyer ? parley.atMost : parley.atLeast)(
        parley.money(parley.cash(match, secret.money)),
      ),
      isInDanger: isPriceBad,
    },
    { value: String(risk), limit: parley.atMost(secret.risk), isInDanger: risk > secret.risk },
    {
      value: String(trust),
      limit: parley.atLeast(secret.trust),
      isInDanger: trust < secret.trust,
    },
  ];
  const meters = document.querySelectorAll('[data-part=controls] [data-part=limit]');
  for (const [n, meter] of expected.entries()) {
    const shown = meters[n];
    const [, value, limit] = shown ? [...shown.children] : [];
    compare(`meter ${n} value`, (value as HTMLElement | undefined)?.innerText, meter.value);
    compare(`meter ${n} limit`, (limit as HTMLElement | undefined)?.innerText, meter.limit);
    const isMarked = String(shown?.getAttribute('data-broken') === 'true');
    compare(`meter ${n} danger`, isMarked, String(meter.isInDanger));
  }

  const lamps = [...document.querySelectorAll('[data-part=lights] [data-light]')];
  compare(
    'four lights',
    lamps.map((lamp) => lamp.getAttribute('data-light')).join(''),
    parley.lights(parley.visible(match, side)).join(''),
  );
  const canSign =
    mode === ONLINE
      ? Boolean(match.canAccept)
      : match.log.at(-1)?.kind === 4 && parley.gates(match).length === 0;
  compare(
    'sign offered',
    String(document.querySelector('[data-act=sign]') !== null),
    String(canSign),
  );
  const piles = [...document.querySelectorAll<HTMLElement>('[data-act=suit] small')];
  compare(
    'cards in piles',
    String(piles.reduce((total, pile) => total + Number(pile.innerText), 0)),
    String(parley.catalog(secret).length),
  );
  return problems;
}

/** What the chosen card promises, before it is played. */
export interface Preview {
  line: string;
  /** Missing on the opening move, which answers nothing. */
  reply: string | null;
  /** The change in their trust, my risk and their risk. */
  effects: number[];
}

export function readPreview(): Preview {
  const card = document.querySelector('[data-part=hand] [aria-pressed=true]');
  const line = card?.querySelector<HTMLElement>('[data-part=script]');
  if (!card || !line) {
    throw new Error('no card is chosen');
  }
  const reply = document.querySelector<HTMLElement>('[data-act=rx][aria-pressed=true] span');
  const effects = [...card.querySelectorAll<HTMLElement>('[data-part=impacts] b')];
  return {
    line: line.innerText,
    reply: reply?.innerText ?? null,
    effects: effects.map((effect) => Number(effect.innerText)),
  };
}

export const readSpokenLine = (): string | null =>
  document.querySelector<HTMLElement>('[data-part=exchange] blockquote')?.innerText ?? null;

/**
 * Plays the intended move in the page's own engine, with the recorded random draws. Using the
 * recorded move instead would hide a button that plays something else.
 */
export function findEngineDisagreements({
  before,
  after,
  move,
}: {
  before: MatchState;
  after: MatchState;
  move: Move;
}): string[] {
  const turn = before.log.length;
  const entry = after.log[turn];
  if (!entry) {
    return ['the move was not recorded'];
  }
  if (entry.id !== move.id) {
    return [`the screen played ${entry.id} instead of ${move.id}`];
  }

  const draws = (after.rollTape?.[turn] ?? []).slice();
  const replayed = parley.moveDeal(before, move, () => draws.shift() ?? Number.NaN);
  const fields = [
    ...(['turn', 'risk', 'trust', 'crisis', 'rate'] as const),
    ...(['term', 'seen', 'over', 'count', 'signed'] as const),
  ];
  return fields
    .filter((field) => JSON.stringify(replayed[field]) !== JSON.stringify(after[field]))
    .map((field) => 'engine disagrees on ' + field);
}

export interface PlanCard {
  /** 0-9 are the player's own options, 10-19 the likely answers, and so on. */
  n: number;
  isChosen: boolean;
  /** A number, or "?" before the player has guessed. */
  score: string;
  lamps: number;
}

export const readPlanCards = (): PlanCard[] =>
  [...document.querySelectorAll<HTMLElement>('[data-act=node]')].map((card) => ({
    n: Number(card.dataset['n']),
    isChosen: card.getAttribute('aria-pressed') === 'true',
    score: card.querySelector<HTMLElement>('[data-part=score]')?.innerText ?? '',
    lamps: card.querySelectorAll('[data-light]').length,
  }));

/** The text of every What if? card that sticks out of the map or cuts off its own title. */
export function findSpilledPlanCards(): string[] {
  const stage = document.querySelector('[data-part=tree]')?.getBoundingClientRect();
  if (!stage) {
    return ['the map is missing'];
  }
  const isSpilled = (card: HTMLElement): boolean => {
    const box = card.getBoundingClientRect();
    const title = card.querySelector('b');
    return (
      box.left < stage.left - 1 ||
      box.right > stage.right + 1 ||
      box.bottom > stage.bottom + 1 ||
      title === null ||
      title.scrollWidth > title.clientWidth + 1
    );
  };
  return [...document.querySelectorAll<HTMLElement>('[data-act=node]')]
    .filter(isSpilled)
    .map((card) => card.innerText.replace(/\s+/g, ' '));
}

export type Style = 'sensible' | 'reckless' | 'listener';

/** Picks the next move for the player. Only works in matches where the page knows both hands. */
export function chooseMove(style: Style): Move {
  const { s: match } = JSON.parse(sessionStorage.getItem('parley-game') ?? 'null') as {
    s: MatchState;
  };
  const LISTEN = 60;
  const ACCEPT = 70;
  const WALK_AWAY = 80;
  const turn = match.log.length;
  const secret = match.secret[match.turn];
  const previous = match.log.at(-1);
  if (previous?.kind === 4 && parley.gates(match).length === 0) {
    return { id: ACCEPT, rx: -1 };
  }

  const [seller, buyer] = match.secret;
  const knowsPrice = secret.intel.includes(0);
  const isLeaveStory = Boolean(match.story) && parley.stories[match.c]?.[0] === parley.LEAVE;
  if (isLeaveStory && knowsPrice && !parley.canAgree(seller.money, buyer.money)) {
    return { id: WALK_AWAY, rx: -1 };
  }

  if (style === 'reckless') {
    const asksToSign = previous?.kind === 4 || turn % 4 < 2;
    const card = secret.hand[asksToSign ? 4 : 3]?.[0];
    if (card === undefined) {
      throw new Error('the hand is empty');
    }
    return {
      id: card,
      rx: previous ? 0 : -1,
      rate: match.turn === 1 ? 80 : 100,
      term: 1 - secret.priority,
    };
  }
  if (style === 'listener' && previous && previous.id !== LISTEN && turn % 4 === 2) {
    return { id: LISTEN, rx: 1 };
  }
  const move = parley.aiMove(match);
  return previous ? move : { ...move, rx: -1 };
}

export function findResultProblems(): string[] {
  const { s: match } = JSON.parse(sessionStorage.getItem('parley-game') ?? 'null') as StoredGame;
  const summary = document.querySelector<HTMLElement>('[data-part=summary]')?.innerText ?? '';
  if (!summary) {
    return ['no result screen'];
  }

  const problems: string[] = [];
  const { points, share, gain, total } = parley.scoreDeal(match);
  const showsPoints = summary.includes(`${points}/100`);
  if (match.signed && !showsPoints) {
    problems.push(`result does not show ${points}/100`);
  }
  if (!document.querySelector<HTMLElement>('[data-part=takeaway]')?.innerText.trim()) {
    problems.push('result has no takeaway');
  }
  if (parley.goodWalk(match) && !showsPoints) {
    problems.push('a good walk-away shows no points');
  }
  if (!match.signed) {
    return problems;
  }

  if (share[0] + share[1] !== 100) {
    problems.push('shares do not add up to 100');
  }
  for (const amount of [...gain, total]) {
    if (!summary.includes(parley.money(amount))) {
      problems.push('result is missing ' + parley.money(amount));
    }
  }
  if (gain[0] + gain[1] !== total) {
    problems.push('gains do not add up');
  }
  return problems;
}

/** Presses the buttons on one page of the help. React shows each change before the next step. */
export async function findGuideProblems(
  page: 'goal' | 'tour' | 'practice' | 'plan' | 'finish',
): Promise<string[]> {
  const problems: string[] = [];
  const check = (isRight: boolean, problem: string): void => {
    if (!isRight) {
      problems.push(`help: ${problem}`);
    }
  };
  const guide = (): HTMLElement => {
    const element = document.querySelector<HTMLElement>('[data-part=guide]');
    if (!element) {
      throw new Error('the help is not open');
    }
    return element;
  };
  const press = async (action: string, n?: number): Promise<void> => {
    const number = n === undefined ? '' : `[data-n="${n}"]`;
    guide().querySelector<HTMLButtonElement>(`[data-act="${action}"]${number}`)?.click();
    await Promise.resolve();
  };
  const { money, plus, mission, intentEffect } = parley;

  if (page === 'goal') {
    for (const price of [0, 2, 1]) {
      await press('lessonPrice', price);
      const isPraised = guide().querySelector('[data-part=verdict][data-good=true]') !== null;
      check(isPraised === (price === 1), `price ${price} is judged wrongly`);
    }
  }

  if (page === 'tour') {
    for (const seat of [0, 1]) {
      await press('lessonSeat', seat);
      const limit = money(seat === 1 ? 45_600 : 42_240);
      check(guide().innerText.includes(limit), `seat ${seat} does not show ${limit}`);
      for (let spot = 0; spot < 9; spot += 1) {
        await press('lessonSpot', spot);
        const info = guide().querySelector<HTMLElement>('[data-part=info]')?.innerText ?? '';
        check(info.includes(`${spot + 1} / 9`) && info.length > 80, `stop ${spot + 1} is empty`);
      }
    }
  }

  if (page === 'practice') {
    // The lesson plays the seller's answer to a price, with the rules of the first cards.
    const match = mission(0, 10, Math.random, true);
    const outcome = { ...match, over: '' as const };
    const price = {
      i: 1,
      id: 30,
      kind: 3,
      rx: -1,
      event: 0,
      before: outcome,
      after: outcome,
    } as const;
    const lesson = { ...match, seen: [false, false, false, true, false], log: [price] };
    const playButton = (): HTMLButtonElement | null =>
      guide().querySelector('[data-act=lessonPlay]');
    for (const reply of [0, 1, 2] satisfies Reaction[]) {
      for (const [n, card] of [0, 20, 40].entries()) {
        check(playButton()?.disabled === true, 'the turn can be played before choosing');
        await press('lessonReply', reply);
        await press('lessonCard', n);
        await press('lessonPlay');
        const { trust } = intentEffect(lesson, 0, card, reply);
        const result = guide().querySelector<HTMLElement>('[data-part=result] b')?.innerText ?? '';
        check(
          result.includes(` ${plus(trust)} `),
          `reply ${reply} and card ${card} show ${result}`,
        );
        await press('lessonAgain');
      }
    }
  }

  if (page === 'plan') {
    const scores = (): string[] =>
      [...guide().querySelectorAll<HTMLElement>('[data-act=lessonPlan] [data-part=score]')].map(
        (e) => e.innerText,
      );
    check(scores().join('') === '?????', 'scores are shown before the player picks');
    for (let plan = 0; plan < 5; plan += 1) {
      await press('lessonPlan', plan);
      check(
        scores().every((score) => Number(score) > 0),
        `plan ${plan} has no scores`,
      );
    }
  }

  if (page === 'finish') {
    check(
      guide().querySelectorAll('[data-part=steps] > div').length === 4,
      'the ending has not four steps',
    );
    check(
      guide().querySelector('[data-act=quick]') !== null,
      'the last page does not lead to a match',
    );
  }
  return problems;
}
