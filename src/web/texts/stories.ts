// What each story is about. Some have their own words, in own-stories.ts. The others are told with
// the words in their project, and with the goal their trial reached.
import { at, deals, prices } from '../../engine';
import { d, fill, languageOf, noText, unpack } from '../../i18n';
import type { Text, Translate } from '../../i18n';
import { money, perYear } from './common';
import { ownStories } from './own-stories';
import type { OwnStory } from './own-stories';
import { situationOf } from './situations';

/** The first story with a project. The projects follow each other without a gap. */
const FIRST_PROJECT = 3;
/** The result each trial reached. {{value}} is the public trial value. */
const trialGoals: readonly Text[] = [
  d({
    en: 'keep picking mistakes down to {{value}}',
    sv: 'hålla plockfelen nere på {{value}}',
    ru: 'снизить долю ошибок при сборке до {{value}}',
  }),
  d({
    en: 'keep empty trips down to {{value}} of all miles',
    sv: 'hålla tomkörningen nere på {{value}}',
    ru: 'сократить долю пробега без груза до {{value}}',
  }),
  d({
    en: 'keep spoiled goods down to {{value}}',
    sv: 'hålla svinnet nere på {{value}}',
    ru: 'снизить потери товара до {{value}}',
  }),
  d({
    en: 'hire someone in {{value}} days',
    sv: 'anställa någon på {{value}} dagar',
    ru: 'нанять человека за {{value}} дней',
  }),
  d({
    en: 'keep overtime down to {{value}}',
    sv: 'hålla övertiden nere på {{value}}',
    ru: 'сократить переработки до {{value}}',
  }),
  d({
    en: 'keep {{value}} of our managers',
    sv: 'behålla {{value}} av cheferna',
    ru: 'удержать {{value}} руководителей',
  }),
  d({
    en: 'handle an invoice for {{value}}',
    sv: 'hantera en faktura för {{value}}',
    ru: 'обработать счёт за {{value}}',
  }),
  d({
    en: 'finish the books in {{value}} days',
    sv: 'bli klara med bokslutet på {{value}} dagar',
    ru: 'закрыть месяц за {{value}} дней',
  }),
  d({
    en: 'keep late reports down to {{value}}',
    sv: 'hålla sena rapporter nere på {{value}}',
    ru: 'сократить долю опоздавших отчётов до {{value}}',
  }),
  d({
    en: 'drive for {{value}} per kilometre',
    sv: 'köra för {{value}} per kilometer',
    ru: 'тратить {{value}} на километр',
  }),
  d({
    en: 'get by on {{value}} a month',
    sv: 'klara oss på {{value}} i månaden',
    ru: 'расходовать всего {{value}} в месяц',
  }),
  d({
    en: 'keep machine downtime down to {{value}}',
    sv: 'hålla maskinstoppen nere på {{value}}',
    ru: 'сократить простой станков до {{value}}',
  }),
  d({
    en: 'keep empty shelves down to {{value}}',
    sv: 'hålla andelen tomma hyllor nere på {{value}}',
    ru: 'сократить долю пустых полок до {{value}}',
  }),
  d({
    en: 'get repeat orders up to {{value}}',
    sv: 'få upp andelen återköp till {{value}}',
    ru: 'довести долю повторных заказов до {{value}}',
  }),
  d({
    en: 'handle a return for {{value}}',
    sv: 'hantera en retur för {{value}}',
    ru: 'оформить возврат за {{value}}',
  }),
  d({
    en: 'put an update online in {{value}}',
    sv: 'släppa en uppdatering på {{value}}',
    ru: 'выпустить обновление за {{value}}',
  }),
  d({
    en: 'build the app in {{value}}',
    sv: 'bygga appen på {{value}}',
    ru: 'собрать приложение за {{value}}',
  }),
  d({
    en: 'cut the number of bugs to {{value}} per update',
    sv: 'få ner antalet fel till {{value}} per uppdatering',
    ru: 'снизить число ошибок до {{value}} на обновление',
  }),
  d({
    en: 'find {{value}} likely customers at one event',
    sv: 'hitta {{value}} möjliga kunder på ett evenemang',
    ru: 'найти {{value}} потенциальных клиентов на одной встрече',
  }),
  d({
    en: 'bring in a new customer for {{value}}',
    sv: 'få in en ny kund för {{value}}',
    ru: 'привлечь клиента за {{value}}',
  }),
  d({
    en: 'win {{value}} of the deals we try for',
    sv: 'vinna {{value}} av affärerna',
    ru: 'заключать {{value}} возможных сделок',
  }),
  d({
    en: 'pack each order for {{value}}',
    sv: 'packa varje order för {{value}}',
    ru: 'упаковать заказ за {{value}}',
  }),
  d({
    en: 'finish repairs in {{value}} hours',
    sv: 'klara reparationerna på {{value}} timmar',
    ru: 'закончить ремонт за {{value}} часов',
  }),
  d({
    en: 'use the machines {{value}} of the time',
    sv: 'använda maskinerna {{value}} av tiden',
    ru: 'использовать оборудование {{value}} времени',
  }),
  d({
    en: 'translate for {{value}} per word',
    sv: 'översätta för {{value}} per ord',
    ru: 'переводить за {{value}} за слово',
  }),
  d({
    en: 'book a trip for a {{value}} fee',
    sv: 'boka en resa för en avgift på {{value}}',
    ru: 'снизить сбор за бронирование до {{value}}',
  }),
  d({
    en: 'cut duplicate entries to {{value}}',
    sv: 'minska andelen dubbletter till {{value}}',
    ru: 'сократить долю повторных записей до {{value}}',
  }),
  d({
    en: 'keep dropped calls down to {{value}}',
    sv: 'få ner avbrutna samtal till {{value}}',
    ru: 'снизить долю обрывов до {{value}}',
  }),
  d({
    en: 'keep leftovers down to {{value}}',
    sv: 'få ner matsvinnet till {{value}}',
    ru: 'сократить остатки еды до {{value}}',
  }),
  d({
    en: 'get false alarms down to {{value}} a month',
    sv: 'få ner falsklarmen till {{value}} i månaden',
    ru: 'сократить ложные тревоги до {{value}} в месяц',
  }),
  d({
    en: 'get {{value}} of visitors to buy',
    sv: 'få {{value}} av besökarna att köpa',
    ru: 'добиться, чтобы покупали {{value}} посетителей',
  }),
  d({
    en: 'find any item in {{value}}',
    sv: 'hitta vilken vara som helst på {{value}}',
    ru: 'находить любой товар за {{value}}',
  }),
  d({
    en: 'keep late visits down to {{value}}',
    sv: 'få ner sena besök till {{value}}',
    ru: 'сократить долю опозданий до {{value}}',
  }),
  d({
    en: 'let customers pay in {{value}}',
    sv: 'låta kunderna betala på {{value}}',
    ru: 'сократить оплату до {{value}}',
  }),
  d({
    en: 'deliver a parcel for {{value}}',
    sv: 'leverera ett paket för {{value}}',
    ru: 'доставлять посылку за {{value}}',
  }),
  d({
    en: 'get complaints down to {{value}} a month',
    sv: 'få ner klagomålen till {{value}} i månaden',
    ru: 'сократить жалобы до {{value}} в месяц',
  }),
  d({
    en: 'keep flowers fresh for {{value}} days',
    sv: 'hålla blommorna fina i {{value}} dagar',
    ru: 'сохранять цветы свежими {{value}} дней',
  }),
  d({
    en: 'keep faded shirts down to {{value}}',
    sv: 'få ner blekta tröjor till {{value}}',
    ru: 'снизить долю выцветших футболок до {{value}}',
  }),
  d({
    en: 'keep wasted coffee down to {{value}}',
    sv: 'få ner kaffesvinnet till {{value}}',
    ru: 'сократить вылитый кофе до {{value}}',
  }),
  d({
    en: 'get by with just {{value}} hour offline a month',
    sv: 'klara oss med {{value}} timme utan nät i månaden',
    ru: 'оставаться без сети не больше {{value}} часа в месяц',
  }),
  d({
    en: 'get wrong bills down to {{value}}',
    sv: 'få ner felaktiga räkningar till {{value}}',
    ru: 'сократить ошибки в счетах до {{value}}',
  }),
  d({
    en: 'get cold days down to {{value}} a year',
    sv: 'få ner de kalla dagarna till {{value}} om året',
    ru: 'сократить холодные дни до {{value}} в год',
  }),
  d({
    en: 'keep broken tablets down to {{value}}',
    sv: 'få ner trasiga plattor till {{value}}',
    ru: 'сократить поломки планшетов до {{value}}',
  }),
  d({
    en: 'keep late deliveries down to {{value}}',
    sv: 'få ner sena leveranser till {{value}}',
    ru: 'сократить опоздания доставки до {{value}}',
  }),
  d({
    en: 'get the beds in {{value}} weeks',
    sv: 'få sängarna på {{value}} veckor',
    ru: 'получить кровати за {{value}} недель',
  }),
  d({
    en: 'get {{value}} of the team to the gym',
    sv: 'få {{value}} av teamet till gymmet',
    ru: 'привести в спортзал {{value}} команды',
  }),
  d({
    en: 'keep wrong orders down to {{value}}',
    sv: 'få ner felbeställningar till {{value}}',
    ru: 'сократить ошибки в заказах до {{value}}',
  }),
  d({
    en: 'drive a trip for {{value}}',
    sv: 'köra en tur för {{value}}',
    ru: 'обходиться {{value}} за поездку',
  }),
  d({
    en: 'get complaints down to {{value}} a year',
    sv: 'få ner klagomålen till {{value}} om året',
    ru: 'сократить жалобы до {{value}} в год',
  }),
  d({
    en: 'get {{value}} of the class to the finish',
    sv: 'få {{value}} av gruppen i mål',
    ru: 'довести до конца {{value}} группы',
  }),
  d({
    en: 'get down to {{value}} blind corner',
    sv: 'få ner det till {{value}} blint hörn',
    ru: 'оставить всего {{value}} слепую зону',
  }),
];

export const ownStory = (story: number): OwnStory | undefined => ownStories[story];

interface Project {
  account: string;
  product: Text;
  measure: Text;
  before: string;
  after: string;
  savings: number;
  alternative: Text;
}

function projectOf(story: number): Project {
  const deal = at(deals, story);
  if (deal.length === 3) {
    throw new Error(`Story ${story} has its own words`);
  }
  const [, , , account, product, measure, before, after, savings, alternative] = deal;
  return {
    ...{ account, before, after, savings },
    product: unpack(product),
    measure: unpack(measure),
    alternative: unpack(alternative),
  };
}

/** Trial values are stored in English notation. */
function localValue(t: Translate, value: string): string {
  const language = languageOf(t);
  if (language === 'en') {
    return value;
  }
  const local = value
    .replace(/^\$(.+)/, '$1 $')
    .replace('.', ',')
    .replace('%', ' %');
  return language === 'ru' ? local.replace(' min', ' мин').replace('MWh', 'МВт·ч') : local;
}

export const annualSavings = (story: number): number => projectOf(story).savings;

export function trialResult(t: Translate, story: number): string {
  const { measure, before, after } = projectOf(story);
  return `${t(measure)} · ${localValue(t, before)} → ${localValue(t, after)}`;
}

export function storyTitle(t: Translate, story: number): string {
  const own = ownStory(story);
  if (own) {
    return t(own.title);
  }
  const { account, product } = projectOf(story);
  return `${account} · ${t(product)}`;
}

/** The facts everybody knows before the talk starts. */
export function storyFacts(t: Translate, story: number): string {
  const own = ownStory(story);
  return own ? t(own.brief) : trialResult(t, story);
}

const tooExpensive = d({
  en: 'Why pay {{price}} a year when we could {{alternative}}?',
  sv: 'Varför lägga {{price}} per år när vi kan {{alternative}}?',
  ru: 'Зачем платить {{price}} в год, если можно {{alternative}}?',
});
/** The buyer's first words. */
export function openLine(t: Translate, story: number): string {
  const opener = situationOf(story).opener ?? ownStory(story)?.opener;
  if (opener) {
    return t(opener);
  }
  const alternative = t(projectOf(story).alternative);
  return t(tooExpensive, { price: money(t, at(prices, story)), alternative });
}

export function trialGoal(t: Translate, story: number): string {
  const goal = at(trialGoals, story - FIRST_PROJECT);
  return fill(t, goal, { value: localValue(t, projectOf(story).after) });
}

const testShows = d({
  en: 'The test shows you can {{goal}}.',
  sv: 'Testet visar att ni kan {{goal}}.',
  ru: 'Тест показал, что вы сможете {{goal}}.',
});
/** Maya's team did the trial, so Alex speaks about "you" and "your". */
export function testResult(t: Translate, story: number): string {
  const goal = trialGoal(t, story)
    .replace(/\bour /, 'your ')
    .replace('klara oss', 'klara er');
  return t(testShows, { goal });
}

export const startingPrice = (t: Translate, story: number): string => perYear(t, at(prices, story));

/** What the seller should do in this story. Some stories add something only the seller knows. */
export function sellerTip(t: Translate, story: number): string {
  const secret = ownStory(story)?.secret;
  const tip = t(situationOf(story).tip);
  return secret ? `${t(secret)} ${tip}` : tip;
}
/** What to remember after the match. */
export const lessonOf = (story: number): Text => ownStory(story)?.lesson ?? situationOf(story).tip;
/** Shown on a card that falls into the trap of the story. */
export const warningOf = (story: number): Text =>
  ownStory(story)?.warning ?? situationOf(story).twist ?? noText;
