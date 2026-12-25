import { findSpilledPlanCards, readPlanCards } from './in-page';
import type { PlanCard } from './in-page';
import type { Tab } from './tab';

/** Scoring plays hundreds of matches in the browser, which takes a while on a busy machine. */
const SCORING_PATIENCE = 20_000;
const FIRST_ANSWER = 10;
const FIRST_FOLLOW_UP = 20;
const MAX_ANSWERS = 3;

const readCards = (tab: Tab): Promise<PlanCard[]> => tab.page.evaluate(readPlanCards);
const optionsOf = (cards: PlanCard[]): PlanCard[] => cards.filter(({ n }) => n < FIRST_ANSWER);

function isBroken({ score, lamps }: PlanCard): boolean {
  const points = Number(score);
  return !(points >= 0 && points <= 100) || lamps !== 4;
}

/** Follows one option and checks the tree below it. */
async function tryOption(tab: Tab, option: number, optionCount: number): Promise<void> {
  await tab.press('node', option);
  const cards = await readCards(tab);
  const options = optionsOf(cards);
  const answers = cards.filter(({ n }) => n >= FIRST_ANSWER && n < FIRST_FOLLOW_UP);
  if (options.length !== optionCount || cards.some(isBroken)) {
    tab.report('the tree shows a broken score or light');
  }
  const chosen = options.filter(({ isChosen }) => isChosen).map(({ n }) => n);
  if (chosen.length !== 1 || chosen[0] !== option) {
    tab.report('the chosen option is not marked');
  }
  if (answers.length > MAX_ANSWERS) {
    tab.report('too many answers');
  }
  await tab.inspect('decision tree');
}

/**
 * On the What if? map the player guesses first, and then every option is scored.
 * Planning must never change the match.
 */
export async function tryPlans(tab: Tab, maxOptions = Infinity): Promise<void> {
  const before = JSON.stringify((await tab.game()).s);
  const unscored = await readCards(tab);
  if (unscored.some(({ score }) => score !== '?')) {
    tab.report('scores are shown before the player picks');
  }

  const optionCount = unscored.length;
  await tab.press('node', Math.min(3, optionCount - 1));
  await tab.page.waitForSelector(
    '[data-part=tree][data-ready=true] [data-grade]:not([data-grade=hidden])',
    {
      timeout: SCORING_PATIENCE,
    },
  );
  await tab.inspect('decision tree');
  for (let option = 0; option < Math.min(optionCount, maxOptions); option += 1) {
    await tryOption(tab, option, optionCount);
  }

  await tab.press('bestLine');
  const options = optionsOf(await readCards(tab));
  const best = Math.max(...options.map(({ score }) => Number(score)));
  if (Number(options.find(({ isChosen }) => isChosen)?.score) !== best) {
    tab.report('the best line does not start with the best score');
  }
  const spilled = await tab.page.evaluate(findSpilledPlanCards);
  tab.report(...spilled.map((card) => 'tree card does not fit: ' + card));
  if (JSON.stringify((await tab.game()).s) !== before) {
    tab.report('planning changed the match');
  }

  await tab.press('forecastHelp');
  await tab.inspect('what if help');
  await tab.press('dismiss');
}
