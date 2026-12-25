// What each story is about. The first three have their own words. The others are told with the
// words in their project, and with the goal their trial reached.
import { at, deals, prices } from '../../engine';
import { d, fill, languageOf, unpack } from '../../i18n';
import type { Text, Translate } from '../../i18n';
import { money, perYear } from './common';
import { situationOf } from './situations';

interface FirstStory {
  title: Text;
  opener: Text;
  brief: Text;
  need: Text;
  /** What the players say about the result. */
  value: Text;
  goal: Text;
  proof: Text;
  /** How the seller answers the opener. */
  answer: Text;
}

const firstStories: readonly FirstStory[] = [
  {
    title: d({
      en: 'Northstar · Help on weekends',
      sv: 'Northstar · Hjälp på helgen',
      ru: 'Northstar · Помощь по выходным',
    }),
    opener: d({
      en: 'Your competitor is 20% cheaper. Can you match their price?',
      sv: 'Er konkurrent är 20 % billigare. Kan ni gå ner lika mycket?',
      ru: 'У конкурента на 20% дешевле. Сможете предложить ту же цену?',
    }),
    brief: d({
      en: '120 people answer customers all week. The cheaper rival is closed on weekends.',
      sv: '120 personer svarar kunder hela veckan. Den billigare konkurrenten har stängt på helgen.',
      ru: '120 человек отвечают клиентам всю неделю. У конкурента подешевле по выходным никто не отвечает.',
    }),
    need: d({
      en: 'quick answers on weekends',
      sv: 'snabba svar på helgen',
      ru: 'быстрые ответы по выходным',
    }),
    value: d({
      en: 'Our price covers weekends too.',
      sv: 'Helger ingår också.',
      ru: 'Выходные уже входят в цену.',
    }),
    goal: d({
      en: 'We need help on weekends too.',
      sv: 'Vi behöver hjälp på helgen också.',
      ru: 'Нам нужна помощь и по выходным.',
    }),
    proof: d({
      en: 'Let’s test a Saturday call.',
      sv: 'Vi testar ett samtal på lördag.',
      ru: 'Попробуем позвонить в субботу.',
    }),
    answer: d({
      en: 'Their price leaves out weekends.',
      sv: 'Deras pris gäller inte helger.',
      ru: 'В их цену не входят выходные.',
    }),
  },
  {
    title: d({
      en: 'Atlas · One tool for eight teams',
      sv: 'Atlas · Ett verktyg för åtta team',
      ru: 'Atlas · Одна программа на восемь команд',
    }),
    opener: d({
      en: 'Why pay for everyone if only half the team uses it?',
      sv: 'Varför betala för alla om bara hälften använder det?',
      ru: 'Зачем платить за всех, если пользоваться будет только половина команды?',
    }),
    brief: d({
      en: 'Eight teams need one tool. Two have already tried it.',
      sv: 'Åtta team behöver samma verktyg. Två har redan testat.',
      ru: 'Восьми командам нужна одна программа. Две её уже попробовали.',
    }),
    need: d({
      en: 'everyone using it every week',
      sv: 'att alla använder det varje vecka',
      ru: 'чтобы все пользовались каждую неделю',
    }),
    value: d({
      en: 'Two teams have already tried it.',
      sv: 'Två team har redan testat.',
      ru: 'Две команды уже попробовали.',
    }),
    goal: d({
      en: 'All eight teams need to use it.',
      sv: 'Alla åtta team måste använda det.',
      ru: 'Нужно, чтобы все восемь команд этим пользовались.',
    }),
    proof: d({
      en: 'Ask the two teams that tried it.',
      sv: 'Fråga de två team som testade.',
      ru: 'Спросим две команды, которые уже попробовали.',
    }),
    answer: d({
      en: 'Let’s start with the two teams that tried it.',
      sv: 'Vi börjar med de två team som testade.',
      ru: 'Начнём с тех двух команд, которые уже попробовали.',
    }),
  },
  {
    title: d({
      en: 'Beacon · Move the orders safely',
      sv: 'Beacon · Flytta beställningarna tryggt',
      ru: 'Beacon · Перенести заказы без потерь',
    }),
    opener: d({
      en: 'Our last move took months. Why risk it again?',
      sv: 'Förra bytet tog flera månader. Varför riskera det igen?',
      ru: 'В прошлый раз переезд занял месяцы. Зачем снова рисковать?',
    }),
    brief: d({
      en: 'All orders must move to a new system before October. None may get lost.',
      sv: 'Alla beställningar ska flyttas till ett nytt system före oktober. Ingen får försvinna.',
      ru: 'До октября все заказы надо перенести в новую систему и ни одного не потерять.',
    }),
    need: d({
      en: 'no lost orders',
      sv: 'inga tappade beställningar',
      ru: 'ни одного потерянного заказа',
    }),
    value: d({
      en: 'Keeping orders moving is what saves you money.',
      sv: 'Ni sparar pengar om beställningarna inte stannar.',
      ru: 'Если заказы не остановятся, вы не потеряете деньги.',
    }),
    goal: d({
      en: 'Orders must keep coming in during the switch.',
      sv: 'Beställningarna måste fungera under bytet.',
      ru: 'Во время перехода заказы должны идти как обычно.',
    }),
    proof: d({
      en: 'We can try switching one order first.',
      sv: 'Vi kan prova med en beställning först.',
      ru: 'Давайте сначала перенесём один заказ.',
    }),
    answer: d({
      en: 'I wouldn’t risk losing orders either.',
      sv: 'Jag vill inte heller riskera att tappa beställningar.',
      ru: 'Я бы тоже не хотел терять заказы.',
    }),
  },
];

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

export const firstStory = (story: number): FirstStory | undefined => firstStories[story];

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
  const own = firstStory(story);
  if (own) {
    return t(own.title);
  }
  const { account, product } = projectOf(story);
  return `${account} · ${t(product)}`;
}

/** The facts everybody knows before the talk starts. */
export function storyFacts(t: Translate, story: number): string {
  const own = firstStory(story);
  return own ? t(own.brief) : trialResult(t, story);
}

const tooExpensive = d({
  en: 'Why pay {{price}} a year when we could {{alternative}}?',
  sv: 'Varför lägga {{price}} per år när vi kan {{alternative}}?',
  ru: 'Зачем платить {{price}} в год, если можно {{alternative}}?',
});
/** The buyer's first words. */
export function openLine(t: Translate, story: number): string {
  const opener = situationOf(story).opener ?? firstStory(story)?.opener;
  if (opener) {
    return t(opener);
  }
  const alternative = t(projectOf(story).alternative);
  return t(tooExpensive, { price: money(t, at(prices, story)), alternative });
}

export function trialGoal(t: Translate, story: number): string {
  const goal = at(trialGoals, story - firstStories.length);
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
