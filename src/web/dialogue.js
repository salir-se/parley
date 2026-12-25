// What the players say to each other. The words on each card are in cardwords.js.
const PRICE_PILE = 3;
const SIGN_PILE = 4;

const responses = [
  'Push back|Säg emot|Возразить',
  'I hear you|Jag hör dig|Понимаю',
  'Play it safe|Ta det lugnt|Осторожно',
];
const responseNames = () => responses.map((name) => t(name));
const contractName = (inStages) =>
  inStages
    ? t('Start small|Börja smått|Начать с малого')
    : t('Pay for the year now|Betala hela året nu|Оплата сразу за год');

// Moves that are not cards.
const actionWords = {
  [LISTEN]: {
    name: 'Listen|Lyssna|Слушать',
    line: 'Tell me more.|Berätta mer.|Расскажите подробнее.',
  },
  [ACCEPT]: {
    name: 'Sign deal|Skriv på|Подписать',
    line: 'Deal! I’ll sign.|Vi är överens! Jag skriver på.|Договорились! Подписываю.',
  },
  [WALK_AWAY]: {
    name: 'Walk away|Avbryt|Выйти из сделки',
    line: 'This won’t work for us. Let’s stop here.|Det här passar inte oss. Vi slutar här.|Нам это не подходит. Давайте на этом остановимся.',
  },
};
const nameDeal = (i, id) => t((actionWords[id] ?? cardWords[i][id]).name);

// A line on a card is a text, or one of these three when the words depend on the story.
// They may only use facts that both players can see.
function savingsLine(story) {
  if (firstStories[story]) {
    return t(firstStories[story].value);
  }
  const savings = money(deals[story][8]);
  return t(
    `We think it could be worth ${savings} a year to you.|Vi tror att det kan vara värt ${savings} om året för er.|По нашим расчётам, вы можете получить выгоду в ${savings} за год.`,
  );
}
function goalLine(story) {
  if (firstStories[story]) {
    return t(firstStories[story].goal);
  }
  const goal = trialGoal(story);
  return t(`Can we really ${goal}?|Kan vi verkligen ${goal}?|А мы точно сможем ${goal}?`);
}
const proofLine = (story) =>
  firstStories[story] ? t(firstStories[story].proof) : testResult(story);
const say = (line, story) => (typeof line === 'function' ? line(story) : t(line));

// Replies come in the order of the responses: push back, I hear you, play it safe.
// # stands for the price that was just named.
const repliesToPrice = [
  [
    '#? What else do we get?|#? Vad mer får vi?|#? Что ещё входит в цену?',
    'Let’s work with # for now.|Vi räknar på # så länge.|Пока будем исходить из #.',
    'I need to check if we can spend #.|Jag måste kolla om vi kan lägga #.|Мне нужно проверить, можем ли мы потратить #.',
  ],
  [
    '#? I’d want something in return.|#? Då vill jag ha något i utbyte.|#? Тогда и вы пойдите нам навстречу.',
    'Let’s see if # works.|Vi ser om # fungerar.|Посмотрим, подойдёт ли #.',
    'I can’t promise # yet.|Jag kan inte lova # än.|Пока не могу обещать #.',
  ],
];
const repliesToSigning = [
  'I want one more thing first.|Jag vill ha en sak till först.|Сначала ещё одно условие.',
  'We’re close. Let’s check one thing.|Vi är nära. Vi kollar en sak.|Мы почти договорились. Уточним одну вещь.',
  'I need to be sure before I sign.|Jag måste vara säker innan jag skriver på.|Перед подписью хочу всё проверить.',
];
const repliesToSilence = [
  'What’s the real reason?|Vad är den riktiga anledningen?|А в чём настоящая причина?',
  'Sure, take your time.|Visst, ta den tid du behöver.|Конечно, не торопитесь.',
  'No rush. Let’s keep it simple.|Ingen brådska. Vi håller det enkelt.|Никакой спешки. Давайте попроще.',
];
const otherReplies = [
  'Here’s what I want.|Det här vill jag.|Вот чего я хочу.',
  'Here’s my idea.|Jag har en idé.|У меня есть идея.',
  'Here’s what worries me.|Det här oroar mig.|Вот что меня беспокоит.',
];
// Replies for the player who answers a price with a price of their own, or asks to sign.
const repliesWithNewTerms = [
  'I’ll take that price if we change one thing.|Jag tar priset om vi ändrar en sak.|Такая цена подойдёт, если изменим один пункт.',
  'The price works. Can we change how we start?|Priset fungerar. Kan vi ändra starten?|Цена подходит. Давайте поменяем условия.',
  'Only with a change to the terms.|Bara om vi ändrar villkoren.|Только если изменим условия.',
];
const repliesWithNewPrice = [
  'I’d like a better deal.|Jag vill ha ett bättre bud.|Хочу условия получше.',
  'Let me try a different number.|Jag provar en annan summa.|Предложу другую сумму.',
  'I need a bit more room.|Jag behöver lite mer marginal.|Мне нужен небольшой запас.',
];
const repliesWithSameOffer = [
  'Can you promise that in writing?|Kan ni lova det skriftligt?|Закрепим письменно?',
  'We agree on the price.|Vi är överens om priset.|По цене договорились.',
  'Let’s double-check the terms.|Vi dubbelkollar villkoren.|Сверим условия.',
];
const repliesBeforeSigning = [
  'Let’s settle this now.|Vi avgör det nu.|Давайте решим сейчас.',
  'That price works for me.|Priset passar mig.|Меня устраивает цена.',
  'I’ll need that in writing.|Jag vill ha det skriftligt.|Мне это нужно в письменном виде.',
];

/** Whether this is the quiet buyer who only says that she will think about it. */
const isSilence = (s, i, id) =>
  id === LISTEN && i === 1 && Boolean(s.story) && stories[s.c][0] === SILENT;

/** The answer to the other player's last move. Negative rx means that no response was chosen. */
function reactionLine(prev, rx, s = { c: 0 }) {
  if (!prev || rx < 0) {
    return '';
  }
  const replies = cardWords[prev.i][prev.id]?.replies;
  if (replies) {
    return say(replies[rx], s.c);
  }
  if (prev.kind === PRICE_PILE) {
    const price = money(cash(s, prev.after?.rate ?? 100));
    return textAt(repliesToPrice[prev.i], rx).replace('#', () => price);
  }
  if (prev.kind === SIGN_PILE) {
    return textAt(repliesToSigning, rx);
  }
  return textAt(isSilence(s, prev.i, prev.id) ? repliesToSilence : otherReplies, rx);
}
function repliesToOffer(offer, rate, term) {
  if (rate !== offer.rate) {
    return repliesWithNewPrice;
  }
  return term === offer.term ? repliesWithSameOffer : repliesWithNewTerms;
}
/** Like reactionLine, but fits the card that is played with it when a price was just named. */
function replyFor(s, prev, rx, id, rate, term) {
  if (prev?.kind === PRICE_PILE && which(id) === PRICE_PILE) {
    return textAt(repliesToOffer(prev.after, rate, term), rx);
  }
  if (prev?.kind === PRICE_PILE && which(id) === SIGN_PILE) {
    return textAt(repliesBeforeSigning, rx);
  }
  return reactionLine(prev, rx, s);
}

function paymentLine(i, term) {
  if (term) {
    return t('We’d start in stages.|Vi börjar i etapper.|Начнём поэтапно.');
  }
  return i
    ? t('We’d pay up front.|Vi betalar i förskott.|Заплатим сразу за год.')
    : t('You’d pay up front.|Ni betalar i förskott.|Оплата сразу за год.');
}
/** What a player says with a card or another move. */
function lineDeal(s, i, id, rate = s.rate, term = s.term) {
  if (isSilence(s, i, id)) {
    return t('Let me think about it.|Jag ska fundera på det.|Мне надо подумать.');
  }
  if (actionWords[id]) {
    return t(actionWords[id].line);
  }
  const price = money(cash(s, rate));
  const line = say(cardWords[i][id].line, s.c).replace('#', () => price);
  return which(id) === PRICE_PILE ? line + ' ' + paymentLine(i, term) : line;
}

// Seller cards by how they follow the opening objection. The other cards compare the options.
const SHOW_RESULT = 20;
const answersByItself = [7, 8, 9, 10, SHOW_RESULT];
const talksMoney = [2, 4];
const asksBack = [0, 3, 5, 6];
/** How the seller answers the opening objection before the line on the first card. */
function firstAnswer(story, id) {
  const { answer } = situationOf(story);
  if (answer) {
    return t(answer);
  }
  if (which(id) === PRICE_PILE) {
    return t('Let’s talk price.|Vi pratar pris.|Давайте обсудим цену.');
  }
  if (firstStories[story]) {
    return id === SHOW_RESULT ? '' : t(firstStories[story].answer);
  }
  if (answersByItself.includes(id)) {
    return '';
  }
  if (talksMoney.includes(id)) {
    return t(
      'I hear you. That’s a lot of money.|Jag förstår. Det är mycket pengar.|Понимаю. Сумма большая.',
    );
  }
  if (asksBack.includes(id)) {
    return t(
      'Fair question. Let me ask you one first.|Bra fråga. Får jag fråga en sak först?|Справедливый вопрос. Можно сначала уточню?',
    );
  }
  return t(
    'Let’s compare the two options.|Vi jämför de två alternativen.|Давайте сравним оба варианта.',
  );
}
/** The line on a card, exactly the same in the hand and in the log. */
function spokenCard(s, i, id, rate, term, first) {
  const line = lineDeal(s, i, id, rate, term);
  const opensTheGame = first && !i && id < 50;
  return opensTheGame ? (firstAnswer(s.c, id) + ' ' + line).trim() : line;
}

// The trial result of each story after the first three. # is the public trial value.
const trialGoals = [
  'keep picking mistakes down to #|hålla plockfelen nere på #|снизить долю ошибок при сборке до #',
  'keep empty trips down to # of all miles|hålla tomkörningen nere på #|сократить долю пробега без груза до #',
  'keep spoiled goods down to #|hålla svinnet nere på #|снизить потери товара до #',
  'hire someone in # days|anställa någon på # dagar|нанять человека за # дней',
  'keep overtime down to #|hålla övertiden nere på #|сократить переработки до #',
  'keep # of our managers|behålla # av cheferna|удержать # руководителей',
  'handle an invoice for #|hantera en faktura för #|обработать счёт за #',
  'finish the books in # days|bli klara med bokslutet på # dagar|закрыть месяц за # дней',
  'keep late reports down to #|hålla sena rapporter nere på #|сократить долю опоздавших отчётов до #',
  'drive for # per kilometre|köra för # per kilometer|тратить # на километр',
  'get by on # a month|klara oss på # i månaden|расходовать всего # в месяц',
  'keep machine downtime down to #|hålla maskinstoppen nere på #|сократить простой станков до #',
  'keep empty shelves down to #|hålla andelen tomma hyllor nere på #|сократить долю пустых полок до #',
  'get repeat orders up to #|få upp andelen återköp till #|довести долю повторных заказов до #',
  'handle a return for #|hantera en retur för #|оформить возврат за #',
  'put an update online in #|släppa en uppdatering på #|выпустить обновление за #',
  'build the app in #|bygga appen på #|собрать приложение за #',
  'cut the number of bugs to # per update|få ner antalet fel till # per uppdatering|снизить число ошибок до # на обновление',
  'find # likely customers at one event|hitta # möjliga kunder på ett evenemang|найти # потенциальных клиентов на одной встрече',
  'bring in a new customer for #|få in en ny kund för #|привлечь клиента за #',
  'win # of the deals we try for|vinna # av affärerna|заключать # возможных сделок',
  'pack each order for #|packa varje order för #|упаковать заказ за #',
  'finish repairs in # hours|klara reparationerna på # timmar|закончить ремонт за # часов',
  'use the machines # of the time|använda maskinerna # av tiden|использовать оборудование # времени',
  'translate for # per word|översätta för # per ord|переводить за # за слово',
  'book a trip for a # fee|boka en resa för en avgift på #|снизить сбор за бронирование до #',
  'cut duplicate entries to #|minska andelen dubbletter till #|сократить долю повторных записей до #',
  'keep dropped calls down to #|få ner avbrutna samtal till #|снизить долю обрывов до #',
  'keep leftovers down to #|få ner matsvinnet till #|сократить остатки еды до #',
  'get false alarms down to # a month|få ner falsklarmen till # i månaden|сократить ложные тревоги до # в месяц',
  'get # of visitors to buy|få # av besökarna att köpa|добиться, чтобы покупали # посетителей',
  'find any item in #|hitta vilken vara som helst på #|находить любой товар за #',
  'keep late visits down to #|få ner sena besök till #|сократить долю опозданий до #',
  'let customers pay in #|låta kunderna betala på #|сократить оплату до #',
  'deliver a parcel for #|leverera ett paket för #|доставлять посылку за #',
  'get complaints down to # a month|få ner klagomålen till # i månaden|сократить жалобы до # в месяц',
  'keep flowers fresh for # days|hålla blommorna fina i # dagar|сохранять цветы свежими # дней',
  'keep faded shirts down to #|få ner blekta tröjor till #|снизить долю выцветших футболок до #',
  'keep wasted coffee down to #|få ner kaffesvinnet till #|сократить вылитый кофе до #',
  'get by with just # hour offline a month|klara oss med # timme utan nät i månaden|оставаться без сети не больше # часа в месяц',
  'get wrong bills down to #|få ner felaktiga räkningar till #|сократить ошибки в счетах до #',
  'get cold days down to # a year|få ner de kalla dagarna till # om året|сократить холодные дни до # в год',
  'keep broken tablets down to #|få ner trasiga plattor till #|сократить поломки планшетов до #',
  'keep late deliveries down to #|få ner sena leveranser till #|сократить опоздания доставки до #',
  'get the beds in # weeks|få sängarna på # veckor|получить кровати за # недель',
  'get # of the team to the gym|få # av teamet till gymmet|привести в спортзал # команды',
  'keep wrong orders down to #|få ner felbeställningar till #|сократить ошибки в заказах до #',
  'drive a trip for #|köra en tur för #|обходиться # за поездку',
  'get complaints down to # a year|få ner klagomålen till # om året|сократить жалобы до # в год',
  'get # of the class to the finish|få # av gruppen i mål|довести до конца # группы',
  'get down to # blind corner|få ner det till # blint hörn|оставить всего # слепую зону',
];
function trialGoal(story) {
  const value = localValue(dealWords(story).after);
  return t(trialGoals[story - firstStories.length]).replace('#', () => value);
}
// Maya's team did the trial, so Alex speaks about "you" and "your".
function testResult(story) {
  const goal = trialGoal(story);
  const english = goal.replace(/\bour /, 'your ');
  const swedish = goal.replace('klara oss', 'klara er');
  return t(
    `The test shows you can ${english}.|Testet visar att ni kan ${swedish}.|Тест показал, что вы сможете ${goal}.`,
  );
}
