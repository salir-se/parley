// The language button in ui.js changes this.
// eslint-disable-next-line prefer-const
let lang = Number(localStorage.getItem('parley-language')) || 0;
const t = (x) => x.split('|')[lang] ?? x.split('|')[0];
const list = (x) => t(x).split(';');
const side = (i) => list('Seller;Buyer|Säljare;Köpare|Продавец;Покупатель')[i];
const money = (n) =>
  new Intl.NumberFormat(['en-US', 'sv-SE', 'ru-RU'][lang], {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0,
  }).format(n);
const yr = () => t('year|år|год');
const modeName = (i) =>
  list(
    'Two on one screen;Play a friend online;Play the computer;Watch AI play|Två vid samma skärm;Möt en vän online;Möt datorn;Se AI spela|Вдвоём за одним экраном;С другом по сети;Против компьютера;Смотреть игру ИИ',
  )[i];
const label = (i, j) =>
  list(
    i
      ? 'Share priorities;Test the ROI;Request proof;Counteroffer;Seek approval|Dela behov;Pröva kalkylen;Begär bevis;Motbud;Sök godkännande|Раскрыть цель;Проверить выгоду;Запросить факты;Встречная цена;На согласование'
      : 'Probe deeper;Reframe value;Show proof;Trade terms;Ask to close|Fråga vidare;Visa värdet;Visa resultat;Byt villkor;Be om beslut|Уточнить цель;Показать выгоду;Привести факты;Обмен условиями;Закрыть сделку',
  )[j];
const suit = (i, j) =>
  list(
    i
      ? 'Needs;Costs;Check;Price;Sign|Behov;Kostnader;Kolla;Pris;Skriv på|Нужды;Расходы;Проверка;Цена;Подпись'
      : 'Ask;Benefit;Proof;Price;Sign|Fråga;Nytta;Bevis;Pris;Skriv på|Вопрос;Польза;Факты;Цена;Подпись',
  )[j];

const scenarios = (i) =>
  i >= 3
    ? project(i)
    : list(
        'Northstar · Help on weekends;Atlas · One tool for eight teams;Beacon · Move the orders safely|Northstar · Hjälp på helgen;Atlas · Ett verktyg för åtta team;Beacon · Flytta beställningarna tryggt|Northstar · Помощь по выходным;Atlas · Одна программа на восемь команд;Beacon · Перенести заказы без потерь',
      )[i];
// Some situations start with their own first words instead of the usual price question.
const situationOpener = (k) =>
  ({
    [PROMISE]: t(
      'Give us a big discount now, and we’ll buy a lot more next year.|Ge oss en rejäl rabatt nu, så köper vi mycket mer nästa år.|Дайте большую скидку сейчас, а в следующем году мы купим гораздо больше.',
    ),
    [OVERCHARGED]: t(
      'You charged us twice last month. Why should we stay?|Ni tog betalt två gånger förra månaden. Varför ska vi stanna?|В прошлом месяце вы списали деньги дважды. Зачем нам оставаться?',
    ),
    [MIDDLEMAN]: t(
      'I can open the door to the customer. But I want my share.|Jag kan öppna dörren till kunden. Men jag vill ha min del.|Я могу привести вас к клиенту. Но мне нужна моя доля.',
    ),
    [CASHBACK]: t(
      'The price is fine. But can we get some cash back afterwards?|Priset är okej. Men kan vi få lite pengar tillbaka efteråt?|Цена нормальная. А можно потом вернуть часть денег?',
    ),
    [AGAIN]: t(
      'Last time you gave us a nice discount. Same again, right?|Förra gången fick vi en fin rabatt. Samma igen, eller hur?|В прошлый раз вы дали хорошую скидку. Повторим?',
    ),
  })[k];
const openLine = (i) =>
  situationOpener(stories[i][0]) ||
  (i >= 3 && constraint(i)) ||
  list(
    'Your competitor is 20% cheaper. Can you match their price?;Why pay for everyone if only half the team uses it?;Our last move took months. Why risk it again?|Er konkurrent är 20 % billigare. Kan ni gå ner lika mycket?;Varför betala för alla om bara hälften använder det?;Förra bytet tog flera månader. Varför riskera det igen?|У конкурента на 20% дешевле. Сможете предложить ту же цену?;Зачем платить за всех, если пользоваться будет только половина команды?;В прошлый раз переезд занял месяцы. Зачем снова рисковать?',
  )[i];
const brief = (i) =>
  i >= 3
    ? project(i) + ' · ' + aim(i)
    : list(
        '120 people answer customers all week. The cheaper rival is closed on weekends.;Eight teams need one tool. Two have already tried it.;All orders must move to a new system before October. None may get lost.|120 personer svarar kunder hela veckan. Den billigare konkurrenten har stängt på helgen.;Åtta team behöver samma verktyg. Två har redan testat.;Alla beställningar ska flyttas till ett nytt system före oktober. Ingen får försvinna.|120 человек отвечают клиентам всю неделю. У конкурента подешевле по выходным никто не отвечает.;Восьми командам нужна одна программа. Две её уже попробовали.;До октября все заказы надо перенести в новую систему и ни одного не потерять.',
      )[i];
const needs = (i) =>
  i >= 3
    ? t(deals[i][5])
    : list(
        'quick answers on weekends;everyone using it every week;no lost orders|snabba svar på helgen;att alla använder det varje vecka;inga tappade beställningar|быстрые ответы по выходным;чтобы все пользовались каждую неделю;ни одного потерянного заказа',
      )[i];

const fallback = (c) =>
  list(
    'Switch to the rival at $38,400 plus $12,000 migration. Weekend coverage is extra.;Keep two pilot teams and defer the six-team expansion until June.;Keep the current process at $4,000 per month until the peak season is over.|Byt leverantör för 38 400 dollar plus 12 000 för flytten. Helgsupport tillkommer.;Behåll två pilotteam och skjut upp övriga sex team till juni.;Fortsätt manuellt för 4 000 dollar i månaden tills högsäsongen är över.|Перейти к конкуренту за 38 400 долларов плюс 12 000 за миграцию. Поддержка по выходным отдельно.;Оставить две пилотные команды, отложить расширение на шесть команд до июня.;Сохранить текущий процесс за 4 000 долларов в месяц до конца высокого сезона.',
  )[c];

// Test values are stored in English notation. Show each language its own.
const localValue = (x) =>
  lang
    ? x
        .replace(/^\$(.+)/, '$1 $')
        .replace('.', ',')
        .replace('%', ' %')
        .replace(' min', lang === 2 ? ' мин' : ' min')
        .replace('MWh', lang === 2 ? 'МВт·ч' : 'MWh')
    : x;
const metric = (c) =>
  t(deals[c][5]) + ' · ' + localValue(deals[c][6]) + ' → ' + localValue(deals[c][7]);
const project = (c) => deals[c][3] + ' · ' + t(deals[c][4]);
const constraint = (c) =>
  t(
    'Why pay ' +
      money(prices[c]) +
      ' a year when we could ' +
      t(deals[c][9]) +
      '?|Varför lägga ' +
      money(prices[c]) +
      ' per år när vi kan ' +
      t(deals[c][9]) +
      '?|Зачем платить ' +
      money(prices[c]) +
      ' в год, если можно ' +
      t(deals[c][9]) +
      '?',
  );
const aim = (c) =>
  t(
    'We need the pilot results to hold at full scale.|Testresultaten måste hålla i full skala.|Нам нужны те же результаты после полного запуска.',
  ) +
  ' ' +
  metric(c) +
  '.';

function hint(s, n) {
  const a = list(
    'Our finance director has asked to join the final call.;The operations lead postponed the last rollout. This time she has the final say.;I keep hearing “How soon will we see an improvement?”;The last supplier overpromised. Nobody wants that risk again.|Ekonomichefen vill vara med på sista mötet.;Driftchefen sköt upp införandet sist. Nu har hon sista ordet.;Alla frågar hur snart vi kan se en förbättring.;Förra leverantören lovade för mycket. Ingen vill ta den risken igen.|Финансовый директор попросил подключиться к последней встрече.;Руководитель операций отложила прошлый запуск. Сейчас решение за ней.;Все спрашивают, как скоро мы увидим улучшение.;Прошлый поставщик обещал слишком много. Мы не готовы снова рисковать.',
  );
  const b = list(
    'The only signature we’re missing is the budget owner’s.;It’s the people running the service who can veto this.;We have one quarter to demonstrate a result.;We got burned by a surprise last year. I need a safety net.|Det enda som saknas är budgetägarens underskrift.;Det är driftteamet som kan stoppa affären.;Vi har ett kvartal på oss att visa resultat.;Vi fick en obehaglig överraskning i fjol. Vi behöver ett skyddsnät.|Нам не хватает только подписи владельца бюджета.;Именно те, кто отвечает за работу сервиса, могут заблокировать сделку.;У нас один квартал, чтобы показать результат.;В прошлом году нас подвели. Теперь нужна страховка.',
  );
  return (s.variant ? b : a)[n];
}

// Shared by the board and the card texts.
const riskName = (i) =>
  i ? t('Maya’s risk|Mayas risk|Риск Майи') : t('Alex’s risk|Alex risk|Риск Алекса');
const trustOf = (i) =>
  i
    ? t('Maya’s trust|Mayas förtroende|Доверие Майи')
    : t('Alex’s trust|Alex förtroende|Доверие Алекса');
const plus = (v) => (v > 0 ? '+' + v : String(v));
