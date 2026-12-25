import { at } from './at';
import { BUYER, EASY, HARD, SELLER, Surprises } from './codes';
import {
  AGAIN,
  BAD_NEWS,
  BARGAIN,
  BIG_BITE,
  BURNED,
  CASHBACK,
  DIG_DEEPER,
  FRIENDLY,
  LEAVE,
  MIDDLEMAN,
  NOD_ALONG,
  OVERCHARGED,
  PAID_FIRST,
  PROMISE,
  PROVE_HERE,
  RIVAL,
  RUSHED,
  SILENT,
  STRETCHED,
  WORRIED,
} from './situations';
import { storyList } from './story-list';
import type { Story } from './story-list';
import type { Deal, Level, StoryRules } from './types';

export * from './situations';

function toDeal({ price, project }: Story): Deal {
  if (!project) {
    return [price, 0, 0];
  }
  const { account, product, measure, baseline, pilotResult, annualBenefit, fallback } = project;
  return [price, 0, 0, account, product, measure, baseline, pilotResult, annualBenefit, fallback];
}

/** The stories as the screens read them: by position. */
export const deals: readonly Deal[] = storyList.map(toDeal);

export const stories: readonly (readonly [situation: number, level: Level])[] = storyList.map(
  ({ situation, level }) => [situation, level] as const,
);

/** The list price of each story, in dollars a year. */
export const prices = storyList.map(({ price }) => price);

/** The rules before a story changes them. Start values are public, the lists are secret limits. */
export const PLAIN: StoryRules = {
  risk: [33, 42],
  trust: [55, 51],
  money: [
    [78, 83, 88],
    [90, 95, 100],
  ],
  riskMax: [
    [48, 55, 62],
    [48, 55, 62],
  ],
  trustMin: [
    [20, 25, 30],
    [20, 25, 30],
  ],
  events: [
    Surprises.safetyQuestions,
    Surprises.busyCrew,
    Surprises.happyBoss,
    Surprises.closerDeadline,
  ],
  latest: 7,
};

/** Everybody has more room in an easy story and less in a hard one. */
function applyLevel(rules: StoryRules, level: Level): void {
  const { safetyQuestions, busyCrew, happyBoss, closerDeadline } = Surprises;
  if (level === EASY) {
    rules.riskMax = [
      [55, 62],
      [55, 62],
    ];
    rules.events = [safetyQuestions, happyBoss, happyBoss, closerDeadline];
  }
  if (level === HARD) {
    rules.risk[SELLER] = 37;
    rules.riskMax[SELLER] = [48, 55];
    rules.events = [safetyQuestions, busyCrew, busyCrew, closerDeadline];
  }
}

function applySituation(rules: StoryRules, situation: number, level: Level): void {
  const { busyCrew, happyBoss, closerDeadline, rivalCalls } = Surprises;
  const isEasy = level === EASY;
  const isHard = level === HARD;
  const byLevel = <T>(easy: T, medium: T, hard: T): T => at([easy, medium, hard], level);

  switch (situation) {
    case FRIENDLY:
      rules.trust = [58, 60];
      rules.money[BUYER] = [95, 100];
      break;
    case BARGAIN:
      rules.money = [[78, 83], isHard ? [85] : [85, 90]];
      break;
    case BURNED:
      rules.trust[BUYER] = byLevel(42, 38, 35);
      rules.trustMin[BUYER] = isEasy ? [20, 25] : [25, 30];
      break;
    case WORRIED:
      rules.risk[BUYER] = byLevel(45, 47, 48);
      rules.riskMax[BUYER] = isHard ? [48, 55] : [55, 62];
      break;
    case RUSHED:
      rules.events = isEasy ? [happyBoss, closerDeadline] : [closerDeadline];
      rules.latest = byLevel(5, 4, 3);
      break;
    case STRETCHED:
      rules.risk[SELLER] = byLevel(38, 42, 44);
      rules.events = isEasy ? [busyCrew, happyBoss] : [busyCrew, busyCrew, closerDeadline];
      break;
    case RIVAL:
      rules.trust[BUYER] = byLevel(52, 49, 46);
      rules.events = isEasy ? [happyBoss, rivalCalls] : [rivalCalls];
      rules.money = [
        [78, 83],
        [85, 90, 95],
      ];
      break;
    case SILENT:
      rules.trust[BUYER] = byLevel(50, 47, 44);
      break;
    case LEAVE:
      // Sometimes no price works for both. Finding that out and leaving is the right move.
      rules.money = [[88], byLevel([80, 95], [80, 85, 90], [80, 85, 85, 90])];
      rules.events = [happyBoss, closerDeadline];
      break;
    case PROMISE:
    case CASHBACK:
      rules.money = [
        [78, 83],
        [85, 90, 95],
      ];
      rules.risk[SELLER] = byLevel(35, 37, 39);
      break;
    case OVERCHARGED:
      rules.trust[BUYER] = byLevel(38, 35, 32);
      rules.trustMin[BUYER] = isEasy ? [20, 25] : [25, 30];
      rules.risk[BUYER] = 44;
      rules.riskMax[BUYER] = [55, 62];
      break;
    case MIDDLEMAN:
      rules.trust[BUYER] = byLevel(50, 47, 44);
      rules.money = [
        [83, 88],
        [90, 95, 100],
      ];
      break;
    case AGAIN:
      rules.money = [
        [83, 88],
        [90, 95],
      ];
      rules.risk[SELLER] = byLevel(35, 37, 39);
      break;
    case DIG_DEEPER:
      rules.trust[BUYER] = byLevel(52, 50, 47);
      break;
    case PROVE_HERE:
      rules.trust[BUYER] = byLevel(48, 42, 38);
      rules.risk[BUYER] = byLevel(42, 45, 47);
      break;
    case BIG_BITE:
      rules.trust[BUYER] = byLevel(47, 43, 40);
      rules.risk[BUYER] = byLevel(43, 45, 47);
      rules.riskMax[BUYER] = isHard ? [48, 55] : [55, 62];
      break;
    case BAD_NEWS:
      rules.trust[BUYER] = byLevel(47, 43, 41);
      break;
    case PAID_FIRST:
      rules.risk[SELLER] = byLevel(32, 33, 34);
      break;
    case NOD_ALONG:
      rules.risk[SELLER] = byLevel(32, 32, 33);
      break;
    default:
      throw new Error('Unknown situation: ' + String(situation));
  }
}

/** The start values, possible limits and surprises of story `c`. */
export function storyRules(c: number): StoryRules {
  const [situation, level] = at(stories, c);
  const rules = structuredClone(PLAIN);
  applyLevel(rules, level);
  // The situation comes last, because it matters more than the level.
  applySituation(rules, situation, level);
  return rules;
}

/** Prices move in steps of five, so a deal needs a step that fits both limits. */
export const canAgree = (low: number, high: number): boolean => Math.ceil(low / 5) * 5 <= high;

/** The match lengths a player can choose, in rounds. */
export const limits = [5, 10, 20, 50];
export const cap = (state: { limit?: number }): number => state.limit ?? 5;

/** A random story, but not the one just played. */
export function randomCase(exclude?: number): number {
  const available = deals.map((_, story) => story).filter((story) => story !== exclude);
  return at(available, Math.floor(Math.random() * available.length));
}
