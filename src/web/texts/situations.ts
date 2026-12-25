// What kind of person or problem a story is about, and what it teaches.
import {
  AGAIN,
  at,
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
  stories,
  STRETCHED,
  WORRIED,
} from '../../engine';
import type { Level } from '../../engine';
import { d } from '../../i18n';
import type { Text } from '../../i18n';

interface Situation {
  name: Text;
  mood: Text;
  /** Written for the seller. */
  tip: Text;
  /** Shown when a card falls into the trap of the situation. */
  twist?: Text;
  /** First words that replace the usual ones of the story. */
  opener?: Text;
  answer?: Text;
}

const situations: Readonly<Record<number, Situation>> = {
  [FRIENDLY]: {
    name: d({ en: 'Friendly buyer', sv: 'Vänlig köpare', ru: 'Дружелюбный покупатель' }),
    mood: d({
      en: 'Maya already likes Alex.',
      sv: 'Maya gillar redan Alex.',
      ru: 'Алекс Майе уже нравится.',
    }),
    tip: d({
      en: 'Ask anyway, and don’t give money away just because she’s nice.',
      sv: 'Fråga ändå, och ge inte bort pengar bara för att hon är trevlig.',
      ru: 'Всё равно спрашивайте и не дарите деньги только за хорошее отношение.',
    }),
  },
  [BARGAIN]: {
    name: d({ en: 'Bargain hunter', sv: 'Prisjägare', ru: 'Охотник за скидками' }),
    mood: d({
      en: 'Maya loves a discount.',
      sv: 'Maya älskar rabatter.',
      ru: 'Майя обожает скидки.',
    }),
    tip: d({
      en: 'Ask what it’s worth to her before you talk price.',
      sv: 'Fråga vad det är värt för henne innan du pratar pris.',
      ru: 'Узнайте, насколько это для неё ценно, прежде чем говорить о цене.',
    }),
    twist: d({ en: 'She smells a discount', sv: 'Hon vädrar rabatt', ru: 'Она почуяла скидку' }),
  },
  [BURNED]: {
    name: d({ en: 'Burned before', sv: 'Bränd förut', ru: 'Уже обжигались' }),
    mood: d({
      en: 'Maya trusted a seller once and regretted it.',
      sv: 'Maya litade på en säljare en gång och ångrade sig.',
      ru: 'Однажды Майя поверила продавцу и пожалела.',
    }),
    tip: d({
      en: 'Ask her something before you name a price or ask her to sign.',
      sv: 'Fråga henne något innan du nämner ett pris eller ber om underskrift.',
      ru: 'Спросите о чём-нибудь, прежде чем называть цену или просить подпись.',
    }),
    twist: d({
      en: 'She wants a question first',
      sv: 'Hon vill få en fråga först',
      ru: 'Сначала спросите её',
    }),
  },
  [WORRIED]: {
    name: d({ en: 'Worried buyer', sv: 'Orolig köpare', ru: 'Тревожный покупатель' }),
    mood: d({
      en: 'Maya is afraid something will go wrong.',
      sv: 'Maya är rädd att något går fel.',
      ru: 'Майя боится, что что-то пойдёт не так.',
    }),
    tip: d({
      en: 'Show proof before you name a price or ask her to sign.',
      sv: 'Visa bevis innan du nämner ett pris eller ber om underskrift.',
      ru: 'Покажите факты, прежде чем называть цену или просить подпись.',
    }),
    twist: d({
      en: 'She wants proof first',
      sv: 'Hon vill se bevis först',
      ru: 'Сначала покажите факты',
    }),
  },
  [RUSHED]: {
    name: d({ en: 'In a rush', sv: 'Har bråttom', ru: 'Нужно срочно' }),
    mood: d({
      en: 'Maya needs this done soon.',
      sv: 'Maya behöver det här snart.',
      ru: 'Майе это нужно срочно.',
    }),
    tip: d({
      en: 'Keep it short. Ask your questions early and leave time to sign.',
      sv: 'Fatta dig kort. Fråga tidigt och lämna tid för underskriften.',
      ru: 'Говорите коротко. Спрашивайте в начале и оставьте время на подпись.',
    }),
    twist: d({
      en: 'She’s running out of time',
      sv: 'Hon har ont om tid',
      ru: 'У неё мало времени',
    }),
  },
  [STRETCHED]: {
    name: d({ en: 'Busy crew', sv: 'Fullt upp för teamet', ru: 'Команда загружена' }),
    mood: d({
      en: 'Alex’s crew has a lot to do already.',
      sv: 'Alex team har redan fullt upp.',
      ru: 'У команды Алекса и так много дел.',
    }),
    tip: d({
      en: 'Pushing back makes Alex’s risk climb. Pick your battles.',
      sv: 'Att säga emot höjer Alex risk. Välj dina strider.',
      ru: 'Споры повышают риск Алекса. Спорьте только о важном.',
    }),
    twist: d({
      en: 'Too much for your crew',
      sv: 'För mycket för ditt team',
      ru: 'Команда не справится',
    }),
  },
  [RIVAL]: {
    name: d({ en: 'A rival offer', sv: 'Konkurrent i bilden', ru: 'Есть конкурент' }),
    mood: d({
      en: 'Maya has another offer on her desk.',
      sv: 'Maya har ett annat bud på bordet.',
      ru: 'У Майи на столе лежит другое предложение.',
    }),
    tip: d({
      en: 'Show what she gets with you before you talk price. The cheapest offer doesn’t always win.',
      sv: 'Visa vad hon får hos dig innan du pratar pris. Billigast vinner inte alltid.',
      ru: 'Покажите, что она получит именно от вас, а потом говорите о цене. Побеждает не всегда самый дешёвый.',
    }),
    twist: d({
      en: 'She’ll just compare prices',
      sv: 'Hon jämför bara priser',
      ru: 'Она просто сравнит цены',
    }),
  },
  [SILENT]: {
    name: d({ en: 'Gone quiet', sv: 'Tyst köpare', ru: 'Молчаливый покупатель' }),
    mood: d({
      en: 'Maya keeps saying “Let me think about it.”',
      sv: 'Maya säger hela tiden ”Jag ska fundera”.',
      ru: 'Майя всё время говорит: «Мне надо подумать».',
    }),
    tip: d({
      en: 'When she goes quiet, don’t chase her with a price. Ask one easy question.',
      sv: 'Jaga henne inte med ett pris när hon tystnar. Ställ en enkel fråga.',
      ru: 'Если она замолчала, не гонитесь за ней с ценой. Задайте один простой вопрос.',
    }),
    twist: d({
      en: 'Too much for a quiet buyer',
      sv: 'För mycket för en tyst köpare',
      ru: 'Слишком напористо, она молчит',
    }),
  },
  [LEAVE]: {
    name: d({ en: 'Maybe no deal', sv: 'Kanske ingen affär', ru: 'Может, и не судьба' }),
    mood: d({
      en: 'Sometimes the numbers just don’t fit.',
      sv: 'Ibland går siffrorna helt enkelt inte ihop.',
      ru: 'Иногда цифры просто не сходятся.',
    }),
    tip: d({
      en: 'Find out her top price. If nothing fits, leave as friends. That’s a win too.',
      sv: 'Ta reda på hennes högsta pris. Om inget passar, skiljs som vänner. Det är också en vinst.',
      ru: 'Узнайте её предел. Если ничего не подходит, расстаньтесь друзьями. Это тоже победа.',
    }),
  },
  [PROMISE]: {
    name: d({ en: 'Big order later', sv: 'Stor order sen', ru: 'Большой заказ потом' }),
    mood: d({
      en: 'Maya promises a big order later if she gets a discount now.',
      sv: 'Maya lovar en stor order senare om hon får rabatt nu.',
      ru: 'Майя обещает большой заказ потом, если скидка будет сейчас.',
    }),
    tip: d({
      en: 'A promise isn’t money. Lower the price only if she pays for the year now.',
      sv: 'Ett löfte är inga pengar. Sänk priset bara om hon betalar hela året nu.',
      ru: 'Обещание — ещё не деньги. Снижайте цену, только если она платит сразу за год.',
    }),
    twist: d({
      en: 'A promise isn’t money',
      sv: 'Ett löfte är inga pengar',
      ru: 'Обещание — не деньги',
    }),
    opener: d({
      en: 'Give us a big discount now, and we’ll buy a lot more next year.',
      sv: 'Ge oss en rejäl rabatt nu, så köper vi mycket mer nästa år.',
      ru: 'Дайте большую скидку сейчас, а в следующем году мы купим гораздо больше.',
    }),
    answer: d({
      en: 'That sounds exciting. Let’s start with today.',
      sv: 'Det låter spännande. Vi börjar med i dag.',
      ru: 'Звучит заманчиво. Давайте начнём с сегодняшнего дня.',
    }),
  },
  [OVERCHARGED]: {
    name: d({ en: 'Overcharged customer', sv: 'Fick för hög räkning', ru: 'Списали лишнее' }),
    mood: d({
      en: 'Maya was charged too much and wants to leave.',
      sv: 'Maya fick betala för mycket och vill sluta.',
      ru: 'С Майи взяли лишнее, и она хочет уйти.',
    }),
    tip: d({
      en: 'Don’t argue. Say “I hear you” before you talk about money.',
      sv: 'Säg inte emot. Säg ”Jag hör dig” innan du pratar pengar.',
      ru: 'Не спорьте. Сначала «Понимаю», потом о деньгах.',
    }),
    twist: d({
      en: 'She wants to be heard first',
      sv: 'Hon vill bli hörd först',
      ru: 'Сначала выслушайте её',
    }),
    opener: d({
      en: 'You charged us twice last month. Why should we stay?',
      sv: 'Ni tog betalt två gånger förra månaden. Varför ska vi stanna?',
      ru: 'В прошлом месяце вы списали деньги дважды. Зачем нам оставаться?',
    }),
    answer: d({
      en: 'You’re right, and I’m sorry. We’ll pay it back.',
      sv: 'Du har rätt, och jag är ledsen. Vi betalar tillbaka.',
      ru: 'Вы правы, простите. Мы всё вернём.',
    }),
  },
  [MIDDLEMAN]: {
    name: d({ en: 'The middleman', sv: 'Mellanhanden', ru: 'Посредник' }),
    mood: d({
      en: 'Maya isn’t the customer. She knows the customer and wants a share.',
      sv: 'Maya är inte kunden. Hon känner kunden och vill ha en del.',
      ru: 'Майя не клиент. Она знает клиента и хочет свою долю.',
    }),
    tip: d({
      en: 'Ask who really decides and what the share is before you name a price.',
      sv: 'Fråga vem som egentligen bestämmer och hur stor delen är innan du nämner ett pris.',
      ru: 'Узнайте, кто на самом деле решает и какова доля, а потом называйте цену.',
    }),
    twist: d({
      en: 'You don’t know who decides',
      sv: 'Du vet inte vem som bestämmer',
      ru: 'Вы не знаете, кто решает',
    }),
    opener: d({
      en: 'I can open the door to the customer. But I want my share.',
      sv: 'Jag kan öppna dörren till kunden. Men jag vill ha min del.',
      ru: 'Я могу привести вас к клиенту. Но мне нужна моя доля.',
    }),
    answer: d({
      en: 'Thanks for opening the door.',
      sv: 'Tack för att du öppnar dörren.',
      ru: 'Спасибо, что помогаете.',
    }),
  },
  [CASHBACK]: {
    name: d({ en: 'Cash back', sv: 'Pengar tillbaka', ru: 'Кэшбэк' }),
    mood: d({
      en: 'Maya likes the price but wants money back afterwards.',
      sv: 'Maya gillar priset men vill ha pengar tillbaka efteråt.',
      ru: 'Цена Майю устраивает, но потом она хочет вернуть часть денег.',
    }),
    tip: d({
      en: 'Cash back for what? Agree how you’ll measure the result, and put it in the contract.',
      sv: 'Pengar tillbaka för vad? Kom överens om hur resultatet mäts och skriv in det i avtalet.',
      ru: 'Кэшбэк за что? Договоритесь, как измерить результат, и запишите это в договор.',
    }),
    twist: d({ en: 'Cash back for what?', sv: 'Pengar tillbaka för vad?', ru: 'Кэшбэк за что?' }),
    opener: d({
      en: 'The price is fine. But can we get some cash back afterwards?',
      sv: 'Priset är okej. Men kan vi få lite pengar tillbaka efteråt?',
      ru: 'Цена нормальная. А можно потом вернуть часть денег?',
    }),
    answer: d({
      en: 'We can look at that.',
      sv: 'Det kan vi titta på.',
      ru: 'Это можно обсудить.',
    }),
  },
  [AGAIN]: {
    name: d({ en: 'Same discount again', sv: 'Samma rabatt igen', ru: 'Снова скидка' }),
    mood: d({
      en: 'Maya got a discount the first time and expects it again.',
      sv: 'Maya fick rabatt första gången och räknar med den igen.',
      ru: 'В первый раз Майя получила скидку и ждёт её снова.',
    }),
    tip: d({
      en: 'The first discount was a welcome gift. Show what she got for her money before you touch the price.',
      sv: 'Första rabatten var en välkomstgåva. Visa vad hon fick för pengarna innan du rör priset.',
      ru: 'Первая скидка была подарком. Покажите, что она получила за свои деньги, и только потом говорите о цене.',
    }),
    twist: d({
      en: 'Now she’ll always expect it',
      sv: 'Då räknar hon alltid med det',
      ru: 'Теперь она будет ждать этого всегда',
    }),
    opener: d({
      en: 'Last time you gave us a nice discount. Same again, right?',
      sv: 'Förra gången fick vi en fin rabatt. Samma igen, eller hur?',
      ru: 'В прошлый раз вы дали хорошую скидку. Повторим?',
    }),
    answer: d({
      en: 'I’m glad you came back.',
      sv: 'Vad roligt att ni är tillbaka.',
      ru: 'Рад, что вы вернулись.',
    }),
  },
  [DIG_DEEPER]: {
    name: d({ en: 'Not the whole story', sv: 'Inte hela sanningen', ru: 'Это ещё не всё' }),
    mood: d({
      en: 'Maya hasn’t told Alex everything.',
      sv: 'Maya har inte berättat allt för Alex.',
      ru: 'Майя рассказала Алексу не всё.',
    }),
    tip: d({
      en: 'The first answer is rarely the whole story. Ask twice before you name a price.',
      sv: 'Det första svaret är sällan hela sanningen. Fråga två gånger innan du nämner ett pris.',
      ru: 'Первый ответ редко говорит всё. Спросите дважды, а потом называйте цену.',
    }),
    twist: d({
      en: 'You haven’t asked enough',
      sv: 'Du har inte frågat tillräckligt',
      ru: 'Вы спросили слишком мало',
    }),
  },
  [PROVE_HERE]: {
    name: d({ en: 'Prove it here', sv: 'Visa det här hos oss', ru: 'Докажите у нас' }),
    mood: d({
      en: 'Maya won’t trust just any test.',
      sv: 'Maya litar inte på vilket test som helst.',
      ru: 'Майя поверит не всякой проверке.',
    }),
    tip: d({
      en: 'Ask what the test must show before you show anything.',
      sv: 'Fråga vad testet måste visa innan du visar något.',
      ru: 'Сначала спросите, что должна показать проверка, а потом показывайте.',
    }),
    twist: d({
      en: 'What should this prove?',
      sv: 'Vad ska det här bevisa?',
      ru: 'А что это докажет?',
    }),
  },
  [BIG_BITE]: {
    name: d({ en: 'Too big a bite', sv: 'För mycket på en gång', ru: 'Слишком много сразу' }),
    mood: d({
      en: 'The deal on the table is too big for Maya.',
      sv: 'Affären på bordet är för stor för Maya.',
      ru: 'Сделка на столе слишком велика для Майи.',
    }),
    tip: d({
      en: 'Offer to start small. All at once is too much for her.',
      sv: 'Föreslå att ni börjar smått. Allt på en gång är för mycket för henne.',
      ru: 'Предложите начать с малого. Всё сразу для неё слишком много.',
    }),
    twist: d({ en: 'Too much at once', sv: 'För mycket på en gång', ru: 'Слишком много сразу' }),
  },
  [BAD_NEWS]: {
    name: d({ en: 'Bad news first', sv: 'Dåliga nyheter först', ru: 'Сначала плохая новость' }),
    mood: d({
      en: 'Something isn’t right yet, and it has to come out.',
      sv: 'Något stämmer inte än, och det måste fram.',
      ru: 'Что-то пока не так, и об этом надо сказать.',
    }),
    tip: d({
      en: 'Show it in your first two turns. Bad news gets worse with time.',
      sv: 'Visa det i dina två första drag. Dåliga nyheter blir värre med tiden.',
      ru: 'Покажите это в первые два хода. Плохая новость со временем только хуже.',
    }),
    twist: d({
      en: 'She needs to know first',
      sv: 'Hon behöver veta först',
      ru: 'Сначала расскажите ей',
    }),
  },
  [PAID_FIRST]: {
    name: d({ en: 'Who pays until then?', sv: 'Vem betalar så länge?', ru: 'А пока платит кто?' }),
    mood: d({
      en: 'Maya would rather pay later.',
      sv: 'Maya vill helst betala senare.',
      ru: 'Майя предпочла бы заплатить потом.',
    }),
    tip: d({
      en: 'Don’t carry her costs. Agree on payment now.',
      sv: 'Ligg inte ute med pengar åt henne. Kom överens om betalning nu.',
      ru: 'Не платите за неё. Договоритесь об оплате сразу.',
    }),
    twist: d({
      en: 'You’re paying for her',
      sv: 'Nu betalar du åt henne',
      ru: 'Вы платите за неё',
    }),
  },
  [NOD_ALONG]: {
    name: d({ en: 'Just one more thing', sv: 'Bara en sak till', ru: 'Ещё кое-что' }),
    mood: d({
      en: 'Maya keeps asking for a little more.',
      sv: 'Maya ber hela tiden om lite till.',
      ru: 'Майя всё время просит ещё немного.',
    }),
    tip: d({
      en: 'When she asks for more, “I hear you” sounds like a yes. Push back or play it safe.',
      sv: 'När hon vill ha mer låter ”Jag hör dig” som ett ja. Säg emot eller ta det lugnt.',
      ru: 'Когда она просит больше, «Понимаю» звучит как «да». Возразите или ответьте осторожно.',
    }),
    twist: d({
      en: 'That sounded like a yes',
      sv: 'Det lät som ett ja',
      ru: 'Это прозвучало как «да»',
    }),
  },
};

export const situationKind = (story: number): number => at(stories, story)[0];
export const levelOf = (story: number): Level => at(stories, story)[1];
export function situationOf(story: number): Situation {
  const situation = situations[situationKind(story)];
  if (!situation) {
    throw new Error(`Story ${story} has no situation texts`);
  }
  return situation;
}
