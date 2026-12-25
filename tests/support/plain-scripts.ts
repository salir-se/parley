// The screens and their texts (src/web/*.js) are still plain scripts: they share global names
// and can't be imported. This is the only file that runs them from text. It hands the names that
// tests need to TypeScript as typed objects. Delete it when the screens are React components.
// See docs/TypeScript.md.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compileFunction } from 'node:vm';

import type { LogEntry, MatchView, PlanNode, Reaction, Side } from '../../src/engine';
// The scripts expect the rules as global names.
import '../../src/engine/browser-globals';
import { ROOT } from './root';

/** 0 is English, 1 is Swedish, 2 is Russian. */
export type LanguageIndex = 0 | 1 | 2;
export const LANGUAGE_INDEXES: readonly LanguageIndex[] = [0, 1, 2];

/** What the text scripts offer. Change `lang` to read the texts in another language. */
export interface Texts {
  lang: LanguageIndex;
  money(amount: number): string;
  plus(value: number): string;
  suit(side: Side, suit: number): string;
  scenarios(story: number): string;
  openLine(story: number): string;
  nameDeal(side: Side, card: number): string;
  lineDeal(match: MatchView, side: Side, card: number, rate: number, term: number): string;
  reactionLine(
    heard: { i: Side; id: number; kind: number; after?: { rate: number } },
    reaction: number,
    match?: MatchView,
  ): string;
  spokenCard(
    match: MatchView,
    side: Side,
    card: number,
    rate: number,
    term: number,
    isFirst: boolean,
  ): string;
  readonly fullRules: readonly string[];
}

interface Game {
  mode: number;
  seat: Side;
  joined?: boolean;
  showBrief?: boolean;
  s: MatchView;
}

/** The What if? map: the scored options, and the path the player has chosen through them. */
interface Planning {
  guess: number | null;
  tree: PlanNode[] | null;
  path: number[];
  focus: number;
}

/** The names inside ui.js that tests read, call or change. */
export interface Screens extends Texts {
  readonly app: { innerHTML: string };
  readonly modal: { innerHTML: string };
  $(selector: string): { innerHTML: string };
  menu: boolean;
  hasMatch: boolean;
  game: Game;
  playback: { record: { publicView: true; s: object }; pos: number } | null;
  planning: Planning | null;
  /** The chosen reply, stack and card. -1 is none. */
  answer: Reaction;
  group: number;
  choiceId: number;
  readonly tabMode: number;
  readonly tabSeat: number;
  draw(): void;
  /** What a click on a control with this `data-act` and `data-n` does. */
  handle(action: string, n?: number): void;
  beforeTurn(match: MatchView): string;
  openingWords(story: number): string;
  openingScene(story: number, limit: number): string;
  historyDeal(match: MatchView): void;
  message(match: MatchView, entry: LogEntry): string;
  disposition(match: MatchView, side: Side): string;
  turnChoices(match: MatchView, side: Side): string;
  mapDeal(match: MatchView, side: Side): string;
  followBest(planning: Planning): void;
  explainMap(): void;
  roleName(side: Side): string;
}

const TEXT_NAMES = [
  ...['lang', 'money', 'plus', 'suit', 'scenarios', 'openLine'],
  ...['nameDeal', 'lineDeal', 'reactionLine', 'spokenCard'],
];
const SCREEN_NAMES = [
  ...TEXT_NAMES,
  ...['fullRules', 'app', 'modal', '$', 'menu', 'hasMatch', 'game', 'playback', 'planning'],
  ...['answer', 'group', 'choiceId', 'tabMode', 'tabSeat', 'draw', 'handle', 'beforeTurn'],
  ...['openingWords', 'openingScene', 'historyDeal', 'message', 'disposition', 'turnChoices'],
  ...['mapDeal', 'followBest', 'explainMap', 'roleName'],
];
const TEXT_SCRIPTS = ['words', 'dialogue', 'cardwords'];

export const readScript = (name: string): string =>
  readFileSync(join(ROOT, 'src/web', name + '.js'), 'utf8');

const joinScripts = (names: string[]): string => names.map(readScript).join('\n');

/** Script text for an object whose properties read and change the variables with these names. */
const accessTo = (names: string[]): string =>
  `{${names.map((name) => `get ${name}() { return ${name}; }, set ${name}(value) { ${name} = value; }`).join(',\n')}}`;

/** Runs script text with stand-ins for browser globals, and returns what it returns. */
function run(script: string, browser: Record<string, unknown>): unknown {
  const body: unknown = compileFunction(script, Object.keys(browser));
  return (body as (...values: unknown[]) => unknown)(...Object.values(browser));
}

const emptyStorage = { getItem: () => null, setItem: () => undefined };

export function loadTexts(): Texts {
  const script = `${joinScripts(TEXT_SCRIPTS)}\nreturn ${accessTo(TEXT_NAMES)};`;
  return run(script, { localStorage: emptyStorage }) as Texts;
}

/** A page with no content, where every element exists and remembers what was put in it. */
function createDocument(): object {
  const elements = new Map<string, object>();
  return {
    documentElement: {},
    addEventListener: () => undefined,
    querySelectorAll: () => [],
    querySelector: (selector: string) => {
      const element = elements.get(selector) ?? {
        addEventListener: () => undefined,
        classList: { remove: () => undefined },
        showModal: () => undefined,
      };
      elements.set(selector, element);
      return element;
    },
  };
}

/** Everything in ui.js before the lines that start the game, which need a real browser. */
function screensWithoutStart(): string {
  const [declarations, start] = readScript('ui').split(
    /^ {2}save\(\);\n {2}draw\(\);\n {2}poll\(\);\n {2}syncOld\(\);$/m,
  );
  if (declarations === undefined || start === undefined) {
    throw new Error('ui.js no longer starts the game with save, draw, poll and syncOld');
  }
  return declarations;
}

/** Runs the real screens without a browser. */
export function loadScreens(): Screens {
  // ui.js is one function that calls itself, so its names must be handed out from inside it.
  const script = `
    ${joinScripts([...TEXT_SCRIPTS, 'rules', 'guide'])}
    const screens = ${screensWithoutStart()}
      return ${accessTo(SCREEN_NAMES)};
    })();
    return screens;`;
  const page = createDocument();
  return run(script, {
    localStorage: emptyStorage,
    sessionStorage: emptyStorage,
    document: page,
    window: page,
    location: { hash: '#cards' },
    // The game preloads card pictures. Loading them is checked in the browser.
    Image: class {},
  }) as Screens;
}

/** The function in ui.js that names the picture of a card. */
export function loadCardFile(): (side: Side, card: number) => string {
  const ui = readScript('ui');
  const declarationOf = (name: string): string => {
    // It ends on its first line, or on the next line with the same indent.
    const pattern = `^ {2}const ${name} = (?:.*;|[^]*?\\n {2}\\S.*;)$`;
    const [declaration] = new RegExp(pattern, 'm').exec(ui) ?? [];
    if (declaration === undefined) {
      throw new Error('ui.js has no ' + name);
    }
    return declaration;
  };
  const script = `${declarationOf('specialArt')}\n${declarationOf('cardFile')}\nreturn cardFile;`;
  return run(script, {}) as (side: Side, card: number) => string;
}

/** The first lines of a built ui.js, which reload a page that mixes two releases. */
export function runReleaseGuard(builtScript: string, browser: Record<string, unknown>): void {
  const [guard, rest] = builtScript.split('const paths = ');
  if (guard === undefined || rest === undefined) {
    throw new Error('ui.js no longer has its release check before the icons');
  }
  run(guard + '})();', browser);
}
