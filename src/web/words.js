// The language of every text: 0 English, 1 Swedish, 2 Russian. ui.js changes it.
let lang = Number(localStorage.getItem('parley-language')) || 0;
const ENGLISH = 0;
const RUSSIAN = 2;

// A text holds its three languages in one string: 'English|Swedish|Russian'.
const t = (text) => text.split('|')[lang] ?? text.split('|')[0];
// Several short texts in one string: 'one;two|ett;två|раз;два'.
const list = (texts) => t(texts).split(';');
// Like reading an array, a missing index gives undefined.
const textAt = (texts, index) => (index in texts ? t(texts[index]) : undefined);

const money = (amount) =>
  new Intl.NumberFormat(['en-US', 'sv-SE', 'ru-RU'][lang], {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0,
  }).format(amount);
const plus = (value) => (value > 0 ? '+' + value : String(value));
const yr = () => t('year|år|год');

// Wherever something belongs to a side, the seller (Alex) is 0 and the buyer (Maya) is 1.
const sideNames = ['Seller|Säljare|Продавец', 'Buyer|Köpare|Покупатель'];
const side = (i) => textAt(sideNames, i);
const riskName = (i) =>
  i ? t('Maya’s risk|Mayas risk|Риск Майи') : t('Alex’s risk|Alex risk|Риск Алекса');
const trustOf = (i) =>
  i
    ? t('Maya’s trust|Mayas förtroende|Доверие Майи')
    : t('Alex’s trust|Alex förtroende|Доверие Алекса');

const modeNames = [
  'Two on one screen|Två vid samma skärm|Вдвоём за одним экраном',
  'Play a friend online|Möt en vän online|С другом по сети',
  'Play the computer|Möt datorn|Против компьютера',
  'Watch AI play|Se AI spela|Смотреть игру ИИ',
];
const modeName = (mode) => textAt(modeNames, mode);

// The five piles of each side: what they are for, and the short name on the card.
const pileLabels = [
  [
    'Probe deeper|Fråga vidare|Уточнить цель',
    'Reframe value|Visa värdet|Показать выгоду',
    'Show proof|Visa resultat|Привести факты',
    'Trade terms|Byt villkor|Обмен условиями',
    'Ask to close|Be om beslut|Закрыть сделку',
  ],
  [
    'Share priorities|Dela behov|Раскрыть цель',
    'Test the ROI|Pröva kalkylen|Проверить выгоду',
    'Request proof|Begär bevis|Запросить факты',
    'Counteroffer|Motbud|Встречная цена',
    'Seek approval|Sök godkännande|На согласование',
  ],
];
const label = (i, pile) => textAt(pileLabels[i ? 1 : 0], pile);
const pileNames = [
  [
    'Ask|Fråga|Вопрос',
    'Benefit|Nytta|Польза',
    'Proof|Bevis|Факты',
    'Price|Pris|Цена',
    'Sign|Skriv på|Подпись',
  ],
  [
    'Needs|Behov|Нужды',
    'Costs|Kostnader|Расходы',
    'Check|Kolla|Проверка',
    'Price|Pris|Цена',
    'Sign|Skriv på|Подпись',
  ],
];
const suit = (i, pile) => textAt(pileNames[i ? 1 : 0], pile);

// The first three stories have their own words. The others are told with the words in their deal.
//   value, goal, proof  what the players say about the result
//   answer              how the seller answers the opener
const firstStories = [
  {
    title:
      'Northstar · Help on weekends|Northstar · Hjälp på helgen|Northstar · Помощь по выходным',
    opener:
      'Your competitor is 20% cheaper. Can you match their price?|Er konkurrent är 20 % billigare. Kan ni gå ner lika mycket?|У конкурента на 20% дешевле. Сможете предложить ту же цену?',
    brief:
      '120 people answer customers all week. The cheaper rival is closed on weekends.|120 personer svarar kunder hela veckan. Den billigare konkurrenten har stängt på helgen.|120 человек отвечают клиентам всю неделю. У конкурента подешевле по выходным никто не отвечает.',
    need: 'quick answers on weekends|snabba svar på helgen|быстрые ответы по выходным',
    value: 'Our price covers weekends too.|Helger ingår också.|Выходные уже входят в цену.',
    goal: 'We need help on weekends too.|Vi behöver hjälp på helgen också.|Нам нужна помощь и по выходным.',
    proof:
      'Let’s test a Saturday call.|Vi testar ett samtal på lördag.|Попробуем позвонить в субботу.',
    answer:
      'Their price leaves out weekends.|Deras pris gäller inte helger.|В их цену не входят выходные.',
  },
  {
    title:
      'Atlas · One tool for eight teams|Atlas · Ett verktyg för åtta team|Atlas · Одна программа на восемь команд',
    opener:
      'Why pay for everyone if only half the team uses it?|Varför betala för alla om bara hälften använder det?|Зачем платить за всех, если пользоваться будет только половина команды?',
    brief:
      'Eight teams need one tool. Two have already tried it.|Åtta team behöver samma verktyg. Två har redan testat.|Восьми командам нужна одна программа. Две её уже попробовали.',
    need: 'everyone using it every week|att alla använder det varje vecka|чтобы все пользовались каждую неделю',
    value:
      'Two teams have already tried it.|Två team har redan testat.|Две команды уже попробовали.',
    goal: 'All eight teams need to use it.|Alla åtta team måste använda det.|Нужно, чтобы все восемь команд этим пользовались.',
    proof:
      'Ask the two teams that tried it.|Fråga de två team som testade.|Спросим две команды, которые уже попробовали.',
    answer:
      'Let’s start with the two teams that tried it.|Vi börjar med de två team som testade.|Начнём с тех двух команд, которые уже попробовали.',
  },
  {
    title:
      'Beacon · Move the orders safely|Beacon · Flytta beställningarna tryggt|Beacon · Перенести заказы без потерь',
    opener:
      'Our last move took months. Why risk it again?|Förra bytet tog flera månader. Varför riskera det igen?|В прошлый раз переезд занял месяцы. Зачем снова рисковать?',
    brief:
      'All orders must move to a new system before October. None may get lost.|Alla beställningar ska flyttas till ett nytt system före oktober. Ingen får försvinna.|До октября все заказы надо перенести в новую систему и ни одного не потерять.',
    need: 'no lost orders|inga tappade beställningar|ни одного потерянного заказа',
    value:
      'Keeping orders moving is what saves you money.|Ni sparar pengar om beställningarna inte stannar.|Если заказы не остановятся, вы не потеряете деньги.',
    goal: 'Orders must keep coming in during the switch.|Beställningarna måste fungera under bytet.|Во время перехода заказы должны идти как обычно.',
    proof:
      'We can try switching one order first.|Vi kan prova med en beställning först.|Давайте сначала перенесём один заказ.',
    answer:
      'I wouldn’t risk losing orders either.|Jag vill inte heller riskera att tappa beställningar.|Я бы тоже не хотел терять заказы.',
  },
];

// What kind of person or problem a story is about, and what it teaches.
//   twist           shown when a card falls into the trap of the situation
//   opener, answer  first words that replace the usual ones of the story
const situations = {
  [FRIENDLY]: {
    name: 'Friendly buyer|Vänlig köpare|Дружелюбный покупатель',
    mood: 'Maya already likes Alex.|Maya gillar redan Alex.|Алекс Майе уже нравится.',
    tip: 'Ask anyway, and don’t give money away just because she’s nice.|Fråga ändå, och ge inte bort pengar bara för att hon är trevlig.|Всё равно спрашивайте и не дарите деньги только за хорошее отношение.',
  },
  [BARGAIN]: {
    name: 'Bargain hunter|Prisjägare|Охотник за скидками',
    mood: 'Maya loves a discount.|Maya älskar rabatter.|Майя обожает скидки.',
    tip: 'Ask what it’s worth to her before you talk price.|Fråga vad det är värt för henne innan du pratar pris.|Узнайте, насколько это для неё ценно, прежде чем говорить о цене.',
    twist: 'She smells a discount|Hon vädrar rabatt|Она почуяла скидку',
  },
  [BURNED]: {
    name: 'Burned before|Bränd förut|Уже обжигались',
    mood: 'Maya trusted a seller once and regretted it.|Maya litade på en säljare en gång och ångrade sig.|Однажды Майя поверила продавцу и пожалела.',
    tip: 'Ask her something before you name a price or ask her to sign.|Fråga henne något innan du nämner ett pris eller ber om underskrift.|Спросите о чём-нибудь, прежде чем называть цену или просить подпись.',
    twist: 'She wants a question first|Hon vill få en fråga först|Сначала спросите её',
  },
  [WORRIED]: {
    name: 'Worried buyer|Orolig köpare|Тревожный покупатель',
    mood: 'Maya is afraid something will go wrong.|Maya är rädd att något går fel.|Майя боится, что что-то пойдёт не так.',
    tip: 'Show proof before you name a price or ask her to sign.|Visa bevis innan du nämner ett pris eller ber om underskrift.|Покажите факты, прежде чем называть цену или просить подпись.',
    twist: 'She wants proof first|Hon vill se bevis först|Сначала покажите факты',
  },
  [RUSHED]: {
    name: 'In a rush|Har bråttom|Нужно срочно',
    mood: 'Maya needs this done soon.|Maya behöver det här snart.|Майе это нужно срочно.',
    tip: 'Keep it short. Ask your questions early and leave time to sign.|Fatta dig kort. Fråga tidigt och lämna tid för underskriften.|Говорите коротко. Спрашивайте в начале и оставьте время на подпись.',
    twist: 'She’s running out of time|Hon har ont om tid|У неё мало времени',
  },
  [STRETCHED]: {
    name: 'Busy crew|Fullt upp för teamet|Команда загружена',
    mood: 'Alex’s crew has a lot to do already.|Alex team har redan fullt upp.|У команды Алекса и так много дел.',
    tip: 'Pushing back makes Alex’s risk climb. Pick your battles.|Att säga emot höjer Alex risk. Välj dina strider.|Споры повышают риск Алекса. Спорьте только о важном.',
    twist: 'Too much for your crew|För mycket för ditt team|Команда не справится',
  },
  [RIVAL]: {
    name: 'A rival offer|Konkurrent i bilden|Есть конкурент',
    mood: 'Maya has another offer on her desk.|Maya har ett annat bud på bordet.|У Майи на столе лежит другое предложение.',
    tip: 'Show what she gets with you before you talk price. The cheapest offer doesn’t always win.|Visa vad hon får hos dig innan du pratar pris. Billigast vinner inte alltid.|Покажите, что она получит именно от вас, а потом говорите о цене. Побеждает не всегда самый дешёвый.',
    twist: 'She’ll just compare prices|Hon jämför bara priser|Она просто сравнит цены',
  },
  [SILENT]: {
    name: 'Gone quiet|Tyst köpare|Молчаливый покупатель',
    mood: 'Maya keeps saying “Let me think about it.”|Maya säger hela tiden ”Jag ska fundera”.|Майя всё время говорит: «Мне надо подумать».',
    tip: 'When she goes quiet, don’t chase her with a price. Ask one easy question.|Jaga henne inte med ett pris när hon tystnar. Ställ en enkel fråga.|Если она замолчала, не гонитесь за ней с ценой. Задайте один простой вопрос.',
    twist: 'Too much for a quiet buyer|För mycket för en tyst köpare|Слишком напористо, она молчит',
  },
  [LEAVE]: {
    name: 'Maybe no deal|Kanske ingen affär|Может, и не судьба',
    mood: 'Sometimes the numbers just don’t fit.|Ibland går siffrorna helt enkelt inte ihop.|Иногда цифры просто не сходятся.',
    tip: 'Find out her top price. If nothing fits, leave as friends. That’s a win too.|Ta reda på hennes högsta pris. Om inget passar, skiljs som vänner. Det är också en vinst.|Узнайте её предел. Если ничего не подходит, расстаньтесь друзьями. Это тоже победа.',
  },
  [PROMISE]: {
    name: 'Big order later|Stor order sen|Большой заказ потом',
    mood: 'Maya promises a big order later if she gets a discount now.|Maya lovar en stor order senare om hon får rabatt nu.|Майя обещает большой заказ потом, если скидка будет сейчас.',
    tip: 'A promise isn’t money. Lower the price only if she pays for the year now.|Ett löfte är inga pengar. Sänk priset bara om hon betalar hela året nu.|Обещание — ещё не деньги. Снижайте цену, только если она платит сразу за год.',
    twist: 'A promise isn’t money|Ett löfte är inga pengar|Обещание — не деньги',
    opener:
      'Give us a big discount now, and we’ll buy a lot more next year.|Ge oss en rejäl rabatt nu, så köper vi mycket mer nästa år.|Дайте большую скидку сейчас, а в следующем году мы купим гораздо больше.',
    answer:
      'That sounds exciting. Let’s start with today.|Det låter spännande. Vi börjar med i dag.|Звучит заманчиво. Давайте начнём с сегодняшнего дня.',
  },
  [OVERCHARGED]: {
    name: 'Overcharged customer|Fick för hög räkning|Списали лишнее',
    mood: 'Maya was charged too much and wants to leave.|Maya fick betala för mycket och vill sluta.|С Майи взяли лишнее, и она хочет уйти.',
    tip: 'Don’t argue. Say “I hear you” before you talk about money.|Säg inte emot. Säg ”Jag hör dig” innan du pratar pengar.|Не спорьте. Сначала «Понимаю», потом о деньгах.',
    twist: 'She wants to be heard first|Hon vill bli hörd först|Сначала выслушайте её',
    opener:
      'You charged us twice last month. Why should we stay?|Ni tog betalt två gånger förra månaden. Varför ska vi stanna?|В прошлом месяце вы списали деньги дважды. Зачем нам оставаться?',
    answer:
      'You’re right, and I’m sorry. We’ll pay it back.|Du har rätt, och jag är ledsen. Vi betalar tillbaka.|Вы правы, простите. Мы всё вернём.',
  },
  [MIDDLEMAN]: {
    name: 'The middleman|Mellanhanden|Посредник',
    mood: 'Maya isn’t the customer. She knows the customer and wants a share.|Maya är inte kunden. Hon känner kunden och vill ha en del.|Майя не клиент. Она знает клиента и хочет свою долю.',
    tip: 'Ask who really decides and what the share is before you name a price.|Fråga vem som egentligen bestämmer och hur stor delen är innan du nämner ett pris.|Узнайте, кто на самом деле решает и какова доля, а потом называйте цену.',
    twist: 'You don’t know who decides|Du vet inte vem som bestämmer|Вы не знаете, кто решает',
    opener:
      'I can open the door to the customer. But I want my share.|Jag kan öppna dörren till kunden. Men jag vill ha min del.|Я могу привести вас к клиенту. Но мне нужна моя доля.',
    answer: 'Thanks for opening the door.|Tack för att du öppnar dörren.|Спасибо, что помогаете.',
  },
  [CASHBACK]: {
    name: 'Cash back|Pengar tillbaka|Кэшбэк',
    mood: 'Maya likes the price but wants money back afterwards.|Maya gillar priset men vill ha pengar tillbaka efteråt.|Цена Майю устраивает, но потом она хочет вернуть часть денег.',
    tip: 'Cash back for what? Agree how you’ll measure the result, and put it in the contract.|Pengar tillbaka för vad? Kom överens om hur resultatet mäts och skriv in det i avtalet.|Кэшбэк за что? Договоритесь, как измерить результат, и запишите это в договор.',
    twist: 'Cash back for what?|Pengar tillbaka för vad?|Кэшбэк за что?',
    opener:
      'The price is fine. But can we get some cash back afterwards?|Priset är okej. Men kan vi få lite pengar tillbaka efteråt?|Цена нормальная. А можно потом вернуть часть денег?',
    answer: 'We can look at that.|Det kan vi titta på.|Это можно обсудить.',
  },
  [AGAIN]: {
    name: 'Same discount again|Samma rabatt igen|Снова скидка',
    mood: 'Maya got a discount the first time and expects it again.|Maya fick rabatt första gången och räknar med den igen.|В первый раз Майя получила скидку и ждёт её снова.',
    tip: 'The first discount was a welcome gift. Show what she got for her money before you touch the price.|Första rabatten var en välkomstgåva. Visa vad hon fick för pengarna innan du rör priset.|Первая скидка была подарком. Покажите, что она получила за свои деньги, и только потом говорите о цене.',
    twist:
      'Now she’ll always expect it|Då räknar hon alltid med det|Теперь она будет ждать этого всегда',
    opener:
      'Last time you gave us a nice discount. Same again, right?|Förra gången fick vi en fin rabatt. Samma igen, eller hur?|В прошлый раз вы дали хорошую скидку. Повторим?',
    answer: 'I’m glad you came back.|Vad roligt att ni är tillbaka.|Рад, что вы вернулись.',
  },
};
const situationOf = (story) => situations[stories[story][0]];
const situationName = (story) => t(situationOf(story).name);
const situationMood = (story) => t(situationOf(story).mood);
const situationTip = (story) => t(situationOf(story).tip);
const twistName = (story) => t(situationOf(story).twist ?? '');
const levelName = (level) =>
  textAt(['Easy|Lätt|Легко', 'Medium|Medel|Средне', 'Hard|Svår|Сложно'], level);

/** Names the texts in a row of the deals table. They are not translated yet. */
function dealWords(story) {
  const [, , , account, product, measure, before, after, , alternative] = deals[story];
  return { account, product, measure, before, after, alternative };
}

// Test values are stored in English notation. Show each language its own.
function localValue(value) {
  if (lang === ENGLISH) {
    return value;
  }
  const local = value
    .replace(/^\$(.+)/, '$1 $')
    .replace('.', ',')
    .replace('%', ' %');
  return lang === RUSSIAN ? local.replace(' min', ' мин').replace('MWh', 'МВт·ч') : local;
}
function metric(story) {
  const { measure, before, after } = dealWords(story);
  return t(measure) + ' · ' + localValue(before) + ' → ' + localValue(after);
}
function project(story) {
  const { account, product } = dealWords(story);
  return account + ' · ' + t(product);
}
function constraint(story) {
  const price = money(prices[story]);
  const alternative = t(dealWords(story).alternative);
  return t(
    `Why pay ${price} a year when we could ${alternative}?|Varför lägga ${price} per år när vi kan ${alternative}?|Зачем платить ${price} в год, если можно ${alternative}?`,
  );
}
const aim = (story) =>
  t(
    'We need the pilot results to hold at full scale.|Testresultaten måste hålla i full skala.|Нам нужны те же результаты после полного запуска.',
  ) +
  ' ' +
  metric(story) +
  '.';

const scenarios = (story) => (firstStories[story] ? t(firstStories[story].title) : project(story));
function openLine(story) {
  const opener = situationOf(story).opener ?? firstStories[story]?.opener;
  return opener ? t(opener) : constraint(story);
}
const brief = (story) =>
  firstStories[story] ? t(firstStories[story].brief) : project(story) + ' · ' + aim(story);
const needs = (story) => t(firstStories[story]?.need ?? dealWords(story).measure);
