// Text for the pages people find through search and AI assistants.
// Translate by meaning. Keep it short, casual and true: no made-up numbers, reviews or player counts.

import type { Category } from '../engine/new-scenarios';

/** The same text in English, Swedish and Russian. */
export type Localized<T = string> = readonly [en: T, sv: T, ru: T];

export type Language = 0 | 1 | 2;

export const LANGUAGES = ['en', 'sv', 'ru'] as const;

export type TalkGroup = 'classic' | Category;

/** One tricky moment in a sales talk, and what to say in it. */
export interface Talk {
  /** What "Practise this talk" opens: a situation or one story. Some talks are only to read. */
  kind?: number;
  story?: number;
  group: TalkGroup;
  slug: string;
  question: Localized;
  answer: Localized;
  say: Localized<readonly string[]>;
  avoid: Localized;
  why: Localized;
}

export interface Question {
  question: Localized;
  answer: Localized;
}

export const pageText = {
  title: [
    'Parley: a free card game for practising sales negotiation',
    'Parley: gratis kortspel där du övar på att förhandla',
    'Parley: бесплатная карточная игра о переговорах',
  ],
  description: [
    'Every card is something you can say to a customer. Play a quick talk against the computer or a friend, and get better at real sales talks. Free, in your browser.',
    'Varje kort är något du kan säga till en kund. Spela ett snabbt samtal mot datorn eller en vän och bli bättre på riktiga säljsamtal. Gratis i webbläsaren.',
    'Каждая карта — это реплика для разговора с клиентом. Сыграйте с компьютером или другом и увереннее ведите настоящие переговоры. Бесплатно, в браузере.',
  ],
  imageAlt: [
    'Parley playing cards fanned out on a dark table, with the words Make a deal',
    'Spelkort från Parley på ett mörkt bord och orden Gör en affär',
    'Карты Parley веером на тёмном столе и слова «Заключите сделку»',
  ],
  learnTitle: [
    'What to say in 44 tricky sales talks',
    'Vad du säger i 44 kluriga säljsamtal',
    'Что говорить в 44 непростых разговорах с клиентом',
  ],
  learnIntro: [
    'Short answers for real moments: the customer wants a discount, goes quiet or has a cheaper offer. Read one in a minute, then play most of them as a card game.',
    'Korta svar för riktiga lägen: kunden vill ha rabatt, blir tyst eller har ett billigare bud. Läs ett på en minut. De flesta kan du sedan spela som kortspel.',
    'Короткие ответы для живых ситуаций: клиент просит скидку, молчит или нашёл дешевле. Прочитайте за минуту. Почти каждый разговор можно потом сыграть в карты.',
  ],
  about: ['What is Parley?', 'Vad är Parley?', 'Что такое Parley?'],
  aboutText: [
    'Parley is a free browser card game that trains sales negotiation. You play the seller or the buyer, and every card is a line you could say in a real talk. A quick game has five rounds. You win by reaching a deal both sides can live with.',
    'Parley är ett gratis kortspel i webbläsaren som tränar dig i att förhandla. Du är säljare eller köpare, och varje kort är en replik du kan använda i ett riktigt samtal. Ett snabbt spel har fem rundor. Du vinner genom att hitta en affär som funkar för båda.',
    'Parley — бесплатная карточная игра в браузере, которая учит вести переговоры о продаже. Вы продавец или покупатель, а каждая карта — реплика для настоящего разговора. В быстрой партии пять раундов. Побеждает тот, кто находит сделку, удобную обоим.',
  ],
  faqTitle: ['Quick questions', 'Snabba frågor', 'Коротко о главном'],
  play: ['Play now', 'Spela nu', 'Играть'],
  practise: ['Practise this talk', 'Öva på det här samtalet', 'Сыграть этот разговор'],
  short: ['The short answer', 'Det korta svaret', 'Коротко'],
  say: ['Say this', 'Säg så här', 'Скажите так'],
  avoid: ['Don’t say this', 'Säg inte så här', 'Так не надо'],
  why: ['Why it works', 'Därför funkar det', 'Почему это работает'],
  more: ['More tricky talks', 'Fler kluriga samtal', 'Другие непростые разговоры'],
  all: ['All 44 talks', 'Alla 44 samtal', 'Все 44 разговора'],
  home: ['Home', 'Start', 'Главная'],
} as const satisfies Record<string, Localized>;

export const quickQuestions: readonly Question[] = [
  {
    question: ['Is Parley free?', 'Är Parley gratis?', 'Parley — это бесплатно?'],
    answer: [
      'Yes. Open the page and play. You don’t need an account or an app.',
      'Ja. Öppna sidan och spela. Du behöver varken konto eller app.',
      'Да. Откройте страницу и играйте. Ни регистрация, ни приложение не нужны.',
    ],
  },
  {
    question: [
      'Do I need to know anything about sales?',
      'Behöver jag kunna något om försäljning?',
      'Нужно ли разбираться в продажах?',
    ],
    answer: [
      'No. The game starts with easy stories, and each card shows what it does. You pick up the rest as you play.',
      'Nej. Spelet börjar med lätta berättelser och varje kort visar vad det gör. Resten lär du dig medan du spelar.',
      'Нет. Игра начинается с лёгких историй, а на каждой карте написано, что она делает. Остальное поймёте по ходу.',
    ],
  },
  {
    question: ['Can I play with a friend?', 'Kan jag spela med en vän?', 'Можно играть с другом?'],
    answer: [
      'Yes. Choose “More ways to play”, start an online game and send your friend the link.',
      'Ja. Välj ”Fler sätt att spela”, starta ett onlinespel och skicka länken till din vän.',
      'Да. Откройте «Другие режимы», начните онлайн-игру и отправьте другу ссылку.',
    ],
  },
  {
    question: ['What will I get better at?', 'Vad blir jag bättre på?', 'Чему я научусь?'],
    answer: [
      'Asking before you talk price, showing proof, staying calm and asking for a yes at the right time.',
      'Att fråga innan du pratar pris, visa bevis, hålla dig lugn och be om ett ja i rätt läge.',
      'Спрашивать до разговора о цене, показывать факты, сохранять спокойствие и вовремя предлагать подписать.',
    ],
  },
];

/** One talk for each of the first situations. src/pages/talks.ts adds the others. */
export const classicTalks: readonly Omit<Talk, 'group'>[] = [
  {
    kind: 9,
    slug: 'discount-now-big-order-later',
    question: [
      'What do you say when a customer wants a discount now and promises a big order later?',
      'Vad säger du när kunden vill ha rabatt nu och lovar en stor order sen?',
      'Что ответить, если клиент просит скидку сейчас и обещает большой заказ потом?',
    ],
    answer: [
      'Tie the discount to the order, not to the promise. Offer the better price from the day the big order is signed, or when the customer pays for a full year now. If the plan is real, that’s an easy yes.',
      'Koppla rabatten till ordern, inte till löftet. Ge det bättre priset den dag den stora ordern är påskriven, eller om kunden betalar för hela året nu. Är planen på riktigt är det lätt att säga ja.',
      'Привяжите скидку к заказу, а не к обещанию. Дайте лучшую цену с того дня, когда большой заказ подписан, или при оплате сразу за год. Если планы настоящие, согласиться легко.',
    ],
    say: [
      [
        '“Great plan! Let’s write the lower price into the contract for when you reach that number.”',
        '“If you pay for the year today, I can give you that price today.”',
      ],
      [
        '”Bra plan! Vi skriver in det lägre priset i avtalet, så gäller det när ni når den volymen.”',
        '”Betalar ni för hela året i dag kan jag ge er det priset i dag.”',
      ],
      [
        '«Отличный план! Давайте запишем в договор: дойдёте до этого объёма — цена станет ниже».',
        '«Если оплатите сразу за год, я дам эту цену уже сегодня».',
      ],
    ],
    avoid: [
      '“OK, I’ll trust you on that. Here’s the discount.”',
      '”Okej, jag litar på dig. Här är rabatten.”',
      '«Хорошо, верю на слово. Вот скидка».',
    ],
    why: [
      'A promise costs nothing to make. A condition shows you, kindly, whether the big order is real.',
      'Ett löfte kostar ingenting. Ett villkor visar på ett vänligt sätt om den stora ordern finns.',
      'Пообещать ничего не стоит. А условие вежливо покажет, есть ли этот большой заказ на самом деле.',
    ],
  },
  {
    kind: 10,
    slug: 'overcharged-customer-wants-to-cancel',
    question: [
      'What do you say to an overcharged customer who wants to cancel?',
      'Vad säger du till en kund som fått för hög räkning och vill säga upp?',
      'Что сказать клиенту, с которого взяли лишнее и который хочет уйти?',
    ],
    answer: [
      'Listen first, say sorry once and fix the bill before you talk about staying. Then explain what you’ve changed so it won’t happen again. Only after that, ask what would make it worth staying.',
      'Lyssna först, be om ursäkt en gång och rätta räkningen innan du pratar om att stanna. Berätta sedan vad ni har ändrat så att det inte händer igen. Fråga först därefter vad som skulle få kunden att stanna.',
      'Сначала выслушайте, один раз извинитесь и верните лишнее, а уже потом говорите о будущем. Объясните, что вы изменили, чтобы это не повторилось. И только затем спросите, при каких условиях клиент готов остаться.',
    ],
    say: [
      [
        '“You’re right, we charged you twice. The money is on its way back.”',
        '“Here’s what we changed so it can’t happen again.”',
      ],
      [
        '”Du har rätt, vi drog pengarna två gånger. De är på väg tillbaka.”',
        '”Så här har vi ändrat så att det inte kan hända igen.”',
      ],
      [
        '«Вы правы, мы списали деньги дважды. Уже возвращаем».',
        '«Вот что мы изменили, чтобы это не повторилось».',
      ],
    ],
    avoid: [
      '“It was only a system error. How about 10% off?”',
      '”Det var bara ett systemfel. Vad sägs om 10 % rabatt?”',
      '«Это просто сбой системы. Хотите скидку 10 %?»',
    ],
    why: [
      'The customer lost trust, not only money. A discount before the fix sounds like you’re paying them to be quiet.',
      'Kunden har förlorat förtroendet, inte bara pengar. En rabatt innan felet är rättat låter som att du köper tystnad.',
      'Клиент потерял не только деньги, но и доверие. Скидка до исправления ошибки звучит так, будто вы платите за молчание.',
    ],
  },
  {
    kind: 6,
    slug: 'competitor-is-cheaper',
    question: [
      'What do you say when a competitor is cheaper?',
      'Vad säger du när en konkurrent är billigare?',
      'Что ответить, если у конкурента дешевле?',
    ],
    answer: [
      'Don’t match the price straight away. Ask what the other offer includes and what matters most to the customer. Then show the one difference that matters to them, with proof, and talk about price last.',
      'Matcha inte priset direkt. Fråga vad det andra budet innehåller och vad som är viktigast för kunden. Visa sedan den skillnad som spelar roll för just dem, med bevis, och prata pris sist.',
      'Не спешите снижать цену до их уровня. Спросите, что входит в то предложение и что для клиента важнее всего. Потом покажите с фактами одно отличие, которое ему действительно важно, а о цене говорите в конце.',
    ],
    say: [
      [
        '“Good that you’re comparing. What’s included in their price?”',
        '“If the price were the same, who would you pick, and why?”',
      ],
      [
        '”Bra att ni jämför. Vad ingår i deras pris?”',
        '”Om priset var detsamma, vem skulle ni välja och varför?”',
      ],
      [
        '«Правильно, что сравниваете. А что входит в их цену?»',
        '«Если бы цена была одинаковой, кого бы вы выбрали и почему?»',
      ],
    ],
    avoid: [
      '“They’re bad. And I can go lower than that.”',
      '”De är dåliga. Och jag kan gå lägre än så.”',
      '«Они плохие. А я сделаю ещё дешевле».',
    ],
    why: [
      'If you only talk price, the cheapest offer wins. If you talk about what the customer needs, you have something to win with.',
      'Pratar du bara pris vinner den billigaste. Pratar du om vad kunden behöver har du något att vinna med.',
      'Если говорить только о цене, победит самый дешёвый. Если говорить о том, что нужно клиенту, вам есть чем выиграть.',
    ],
  },
  {
    kind: 7,
    slug: 'customer-goes-quiet',
    question: [
      'What do you do when a customer goes quiet or says “let me think about it”?',
      'Vad gör du när kunden blir tyst eller säger ”jag ska fundera”?',
      'Что делать, если клиент молчит или говорит «мне надо подумать»?',
    ],
    answer: [
      'Don’t chase with a lower price. Ask one small question that’s easy to answer, such as what they still wonder about. Then agree on a day to talk again.',
      'Jaga inte med ett lägre pris. Ställ en liten fråga som är lätt att svara på, till exempel vad de fortfarande undrar över. Bestäm sedan en dag då ni hörs igen.',
      'Не догоняйте клиента скидкой. Задайте один простой вопрос, например, что ещё вызывает сомнения. А потом договоритесь, в какой день созвонитесь.',
    ],
    say: [
      [
        '“Of course. What’s the one thing you’re still unsure about?”',
        '“Shall we talk on Thursday, whatever you decide?”',
      ],
      [
        '”Självklart. Vad är det du fortfarande är osäker på?”',
        '”Ska vi höras på torsdag, vad du än kommer fram till?”',
      ],
      [
        '«Конечно. А что пока смущает больше всего?»',
        '«Созвонимся в четверг, что бы вы ни решили?»',
      ],
    ],
    avoid: [
      '“Are you still there? I can take off another 15%!”',
      '”Är du kvar? Jag kan dra av 15 % till!”',
      '«Вы ещё тут? Могу скинуть ещё 15 %!»',
    ],
    why: [
      'Silence is often a worry nobody has said out loud. A question can find it. A discount only hides it.',
      'Tystnad är ofta en oro som ingen har sagt högt. En fråga kan hitta den. En rabatt gömmer den bara.',
      'За молчанием часто стоит невысказанное сомнение. Вопрос поможет его найти, а скидка только спрячет.',
    ],
  },
  {
    kind: 13,
    slug: 'customer-wants-the-same-discount-again',
    question: [
      'What do you say when a customer expects the same discount again?',
      'Vad säger du när kunden räknar med samma rabatt igen?',
      'Что ответить, если клиент снова ждёт прошлую скидку?',
    ],
    answer: [
      'Say that the first discount was a welcome offer. Then show what the customer got for the money before you talk about the price. If you do go lower, ask for something back, such as a longer contract.',
      'Säg att den första rabatten var ett välkomsterbjudande. Visa sedan vad kunden har fått för pengarna innan ni pratar pris. Går du ändå ner, be om något tillbaka, till exempel ett längre avtal.',
      'Скажите, что первая скидка была приветственной. Затем покажите, что клиент получил за эти деньги, и только потом говорите о цене. Если всё-таки снижаете, попросите что-то взамен, например договор на больший срок.',
    ],
    say: [
      [
        '“That was our welcome price. Here’s what you’ve got out of it so far.”',
        '“I can keep that price if we sign for two years.”',
      ],
      [
        '”Det var vårt välkomstpris. Så här mycket har ni fått ut av det hittills.”',
        '”Jag kan behålla priset om vi skriver på två år.”',
      ],
      [
        '«Это была цена для знакомства. Смотрите, что вы уже получили».',
        '«Могу оставить эту цену, если подпишем на два года».',
      ],
    ],
    avoid: [
      '“Same as last time? Sure.”',
      '”Samma som sist? Visst.”',
      '«Как в прошлый раз? Без проблем».',
    ],
    why: [
      'Give it twice for nothing and the discount becomes your normal price.',
      'Ger du den två gånger utan motkrav blir rabatten ditt vanliga pris.',
      'Дважды дали скидку просто так — и она стала вашей обычной ценой.',
    ],
  },
  {
    kind: 12,
    slug: 'customer-asks-for-cash-back',
    question: [
      'What do you say when a customer asks for cash back after the deal?',
      'Vad säger du när kunden vill ha pengar tillbaka efter affären?',
      'Что ответить, если клиент просит кэшбэк после сделки?',
    ],
    answer: [
      'Ask what the cash back is for. If it depends on a result, agree how you’ll measure it and write it into the contract. If someone wants the money privately, say no: that’s a bribe, not a discount.',
      'Fråga vad pengarna tillbaka är för. Hänger det på ett resultat kommer ni överens om hur det mäts och skriver in det i avtalet. Vill någon ha pengarna privat säger du nej: det är en muta, inte en rabatt.',
      'Спросите, за что именно кэшбэк. Если он зависит от результата, договоритесь, как его измерить, и впишите это в договор. Если кто-то хочет получить деньги лично себе, откажитесь: это взятка, а не скидка.',
    ],
    say: [
      [
        '“Happy to, if we link it to a result. What should we measure?”',
        '“Let’s put it in the contract so everyone can see it.”',
      ],
      [
        '”Gärna, om vi kopplar det till ett resultat. Vad ska vi mäta?”',
        '”Vi skriver in det i avtalet så att alla kan se det.”',
      ],
      [
        '«С удовольствием, если привяжем к результату. Что будем измерять?»',
        '«Давайте впишем это в договор, чтобы всё было открыто».',
      ],
    ],
    avoid: [
      '“Sure, we’ll sort something out between us.”',
      '”Visst, det löser vi oss emellan.”',
      '«Конечно, как-нибудь между собой решим».',
    ],
    why: [
      'An open refund with a clear rule is a fair deal. A vague promise is a future argument.',
      'En öppen återbetalning med en tydlig regel är schyst. Ett luddigt löfte blir ett bråk längre fram.',
      'Открытый возврат по понятному правилу — честная сделка. Расплывчатое обещание — будущая ссора.',
    ],
  },
  {
    kind: 11,
    slug: 'middleman-wants-a-commission',
    question: [
      'How do you deal with a middleman who wants a share of the sale?',
      'Hur hanterar du en mellanhand som vill ha en del av affären?',
      'Как вести дела с посредником, который хочет долю?',
    ],
    answer: [
      'Find out three things before you name a price: who really decides, what the middleman will do and how big the share is. Pay the share only when the customer has paid, and keep the agreement open and in writing.',
      'Ta reda på tre saker innan du nämner ett pris: vem som egentligen bestämmer, vad mellanhanden ska göra och hur stor delen är. Betala först när kunden har betalat, och håll avtalet öppet och skriftligt.',
      'Прежде чем называть цену, выясните три вещи: кто на самом деле решает, что сделает посредник и какова его доля. Платите долю только после оплаты от клиента, а договорённость оформите открыто и письменно.',
    ],
    say: [
      [
        '“Who makes the final decision, and can we meet them together?”',
        '“You get your share when the customer pays. Does that work?”',
      ],
      [
        '”Vem fattar det slutliga beslutet, och kan vi träffa dem tillsammans?”',
        '”Du får din del när kunden betalar. Funkar det?”',
      ],
      [
        '«Кто принимает окончательное решение и можем ли мы встретиться вместе?»',
        '«Вы получите свою долю, когда клиент заплатит. Подходит?»',
      ],
    ],
    avoid: [
      '“Tell them it costs this much. We’ll agree your share later.”',
      '”Säg att det kostar så här mycket. Din del tar vi sen.”',
      '«Скажите им такую цену, а вашу долю обсудим потом».',
    ],
    why: [
      'The share comes out of your price. If you learn its size too late, you may have sold at a loss.',
      'Delen tas från ditt pris. Får du veta hur stor den är för sent kan du ha sålt med förlust.',
      'Доля вычитается из вашей цены. Узнаете о ней слишком поздно — можете продать себе в убыток.',
    ],
  },
  {
    kind: 8,
    slug: 'when-to-walk-away-from-a-deal',
    question: [
      'When should you walk away from a deal?',
      'När ska du tacka nej till en affär?',
      'Когда стоит отказаться от сделки?',
    ],
    answer: [
      'Walk away when the customer’s highest price is below the lowest price you can live with, and changing the package doesn’t help. Say it early, stay friendly and leave the door open.',
      'Tacka nej när kundens högsta pris ligger under det lägsta du klarar, och det inte hjälper att ändra paketet. Säg det tidigt, var vänlig och lämna dörren öppen.',
      'Отказывайтесь, если предел клиента ниже вашей минимальной цены, а изменить состав предложения не помогает. Скажите об этом рано, по-дружески и оставьте дверь открытой.',
    ],
    say: [
      [
        '“I don’t think we can make these numbers work for both of us.”',
        '“If something changes, call me. I’d be glad to try again.”',
      ],
      [
        '”Jag tror inte att vi får ihop siffrorna för oss båda.”',
        '”Ring om något ändras. Jag försöker gärna igen.”',
      ],
      [
        '«Похоже, эти цифры не подойдут нам обоим».',
        '«Если что-то изменится, звоните. Буду рад попробовать снова».',
      ],
    ],
    avoid: [
      '“Fine, I’ll do it at a loss.”',
      '”Okej, jag gör det med förlust.”',
      '«Ладно, сделаю себе в убыток».',
    ],
    why: [
      'A bad deal costs you after the handshake. A friendly no keeps your time, your money and the contact.',
      'En dålig affär kostar dig efter handslaget. Ett vänligt nej sparar tid, pengar och kontakten.',
      'Плохая сделка обходится дорого уже после рукопожатия. Дружелюбный отказ бережёт время, деньги и отношения.',
    ],
  },
  {
    kind: 1,
    slug: 'customer-asks-for-a-discount',
    question: [
      'What do you say when a customer asks for a discount?',
      'Vad säger du när kunden vill ha rabatt?',
      'Что ответить, когда клиент просит скидку?',
    ],
    answer: [
      'Ask before you answer. Find out what the customer compares you with and what the result is worth to them. If you lower the price, trade it for something: faster payment, a longer contract or a smaller package.',
      'Fråga innan du svarar. Ta reda på vad kunden jämför med och vad resultatet är värt för dem. Sänker du priset ska du få något tillbaka: snabbare betalning, längre avtal eller ett mindre paket.',
      'Сначала спросите. Узнайте, с чем клиент вас сравнивает и сколько для него стоит результат. Если снижаете цену, обменяйте её на что-то: быструю оплату, договор на больший срок или меньший пакет.',
    ],
    say: [
      [
        '“What are you comparing us with?”',
        '“I can do that price if you pay for the whole year now.”',
      ],
      ['”Vad jämför ni oss med?”', '”Det priset går bra om ni betalar för hela året nu.”'],
      ['«С чем вы нас сравниваете?»', '«Дам эту цену, если оплатите сразу за год».'],
    ],
    avoid: ['“How much do you want off?”', '”Hur mycket vill du ha av?”', '«А сколько скинуть?»'],
    why: [
      'A quick discount tells the customer that the first price wasn’t real. A trade keeps the price honest.',
      'En snabb rabatt säger att det första priset inte var på riktigt. Ett byte håller priset ärligt.',
      'Мгновенная скидка говорит, что первая цена была ненастоящей. Обмен сохраняет доверие к цене.',
    ],
  },
  {
    kind: 2,
    slug: 'customer-had-a-bad-experience',
    question: [
      'How do you win over a customer who has been burned before?',
      'Hur vinner du en kund som har bränt sig förut?',
      'Как убедить клиента, который уже обжёгся?',
    ],
    answer: [
      'Ask what went wrong last time, and listen to the whole story. Then show how you handle exactly that problem, and offer a small first step. Leave price and signing for later.',
      'Fråga vad som gick fel förra gången och lyssna på hela berättelsen. Visa sedan hur du hanterar just det problemet och föreslå ett litet första steg. Spara pris och underskrift till senare.',
      'Спросите, что пошло не так в прошлый раз, и дослушайте до конца. Потом покажите, как вы решаете именно эту проблему, и предложите небольшой первый шаг. Цену и подпись оставьте на потом.',
    ],
    say: [
      ['“What went wrong last time?”', '“Let’s start small, so you can see how we work.”'],
      ['”Vad gick fel förra gången?”', '”Vi börjar i liten skala så att du får se hur vi jobbar.”'],
      [
        '«Что пошло не так в прошлый раз?»',
        '«Давайте начнём с малого, и вы увидите, как мы работаем».',
      ],
    ],
    avoid: [
      '“Trust me, we’re different.”',
      '”Lita på mig, vi är annorlunda.”',
      '«Поверьте, мы не такие».',
    ],
    why: [
      'The last seller said “trust me” too. A question and a small step show it instead.',
      'Den förra säljaren sa också ”lita på mig”. En fråga och ett litet steg visar det i stället.',
      'Прошлый продавец тоже говорил «поверьте». Вопрос и маленький шаг доказывают это делом.',
    ],
  },
  {
    kind: 3,
    slug: 'customer-is-afraid-of-the-risk',
    question: [
      'What do you say to a customer who is afraid something will go wrong?',
      'Vad säger du till en kund som är rädd att något går fel?',
      'Что сказать клиенту, который боится, что что-то пойдёт не так?',
    ],
    answer: [
      'Take the worry seriously and ask what exactly could go wrong. Then show proof: a live demo, a similar customer or a small test. Talk about price when the worry is smaller.',
      'Ta oron på allvar och fråga exakt vad som kan gå fel. Visa sedan bevis: en demo, en liknande kund eller ett litet test. Prata pris när oron har lagt sig.',
      'Отнеситесь к страху серьёзно и спросите, что именно может пойти не так. Затем покажите факты: живую демонстрацию, похожего клиента или небольшой тест. О цене говорите, когда тревога утихнет.',
    ],
    say: [
      ['“What’s the worst thing that could happen?”', '“Let’s test it with one team first.”'],
      ['”Vad är det värsta som kan hända?”', '”Vi testar med ett team först.”'],
      ['«Что самое плохое может случиться?»', '«Давайте сначала попробуем с одной командой».'],
    ],
    avoid: [
      '“Don’t worry about it, just sign here.”',
      '”Oroa dig inte, skriv bara på här.”',
      '«Не переживайте, просто подпишите».',
    ],
    why: [
      'A worried person doesn’t hear your price. They hear the risk.',
      'En orolig person hör inte ditt pris. Den hör risken.',
      'Встревоженный человек слышит не цену, а риск.',
    ],
  },
  {
    kind: 4,
    slug: 'customer-is-in-a-hurry',
    question: [
      'How do you sell to a customer who is in a hurry?',
      'Hur säljer du till en kund som har bråttom?',
      'Как продавать клиенту, который спешит?',
    ],
    answer: [
      'Keep it short. Ask your two most important questions first, offer one clear option and leave enough time to sign. A rush is no reason to skip the questions.',
      'Fatta dig kort. Ställ dina två viktigaste frågor först, föreslå ett tydligt alternativ och lämna tid för underskriften. Att det är bråttom är inget skäl att hoppa över frågorna.',
      'Говорите коротко. Сначала задайте два главных вопроса, предложите один понятный вариант и оставьте время на подпись. Спешка — не повод обходиться без вопросов.',
    ],
    say: [
      ['“What has to be ready, and by when?”', '“Here’s one option that makes your date.”'],
      ['”Vad måste vara klart, och när?”', '”Här är ett alternativ som håller ert datum.”'],
      ['«Что должно быть готово и к какому сроку?»', '«Вот вариант, с которым вы успеете».'],
    ],
    avoid: [
      '“Let me walk you through all our packages.”',
      '”Låt mig gå igenom alla våra paket.”',
      '«Давайте я расскажу обо всех наших пакетах».',
    ],
    why: [
      'In a rush, people pick what’s clear. One good option beats five you have to compare.',
      'Den som har bråttom väljer det som är tydligt. Ett bra alternativ slår fem som måste jämföras.',
      'В спешке выбирают то, что понятно. Один хороший вариант лучше пяти, которые надо сравнивать.',
    ],
  },
  {
    kind: 5,
    slug: 'your-team-is-too-busy',
    question: [
      'How do you make a deal when your own team is already too busy?',
      'Hur gör du affär när ditt eget team redan har fullt upp?',
      'Как заключить сделку, если ваша команда уже перегружена?',
    ],
    answer: [
      'Be honest about what you can deliver and when. Offer a small start now and the rest later. Don’t win the sale with a date your team can’t keep.',
      'Var ärlig med vad ni kan leverera och när. Föreslå en liten start nu och resten senare. Vinn inte affären med ett datum som ditt team inte klarar.',
      'Честно скажите, что и когда вы сможете сделать. Предложите небольшой старт сейчас, а остальное позже. Не выигрывайте сделку сроком, который команда не выдержит.',
    ],
    say: [
      [
        '“We can start with one part in March and the rest in May.”',
        '“Which part would help you most if it came first?”',
      ],
      [
        '”Vi kan börja med en del i mars och ta resten i maj.”',
        '”Vilken del skulle hjälpa er mest om den kom först?”',
      ],
      [
        '«Можем начать с одной части в марте, а остальное сделать в мае».',
        '«Какая часть поможет вам больше всего, если сделать её первой?»',
      ],
    ],
    avoid: [
      '“No problem, we’ll do it all by Friday.”',
      '”Inga problem, vi fixar allt till fredag.”',
      '«Без проблем, сделаем всё к пятнице».',
    ],
    why: [
      'A late delivery costs more trust than an honest “not yet”.',
      'En sen leverans kostar mer förtroende än ett ärligt ”inte än”.',
      'Сорванный срок бьёт по доверию сильнее, чем честное «пока нет».',
    ],
  },
  {
    kind: 0,
    slug: 'friendly-customer-no-discount',
    question: [
      'Should you give a friendly customer a discount?',
      'Ska du ge en trevlig kund rabatt?',
      'Стоит ли давать скидку дружелюбному клиенту?',
    ],
    answer: [
      'Not if nobody asked for one. A friendly customer still needs good questions and a fair price. Find out what they need, offer it at your normal price and ask for a yes.',
      'Inte om ingen har bett om det. Även en trevlig kund behöver bra frågor och ett rimligt pris. Ta reda på vad de behöver, erbjud det till ordinarie pris och be om ett ja.',
      'Нет, если о ней не просили. Приятному клиенту тоже нужны хорошие вопросы и честная цена. Узнайте, что ему нужно, предложите это по обычной цене и спросите, готов ли он подписать.',
    ],
    say: [
      [
        '“What would make this a great year for your team?”',
        '“This package fits that. Shall we go for it?”',
      ],
      [
        '”Vad skulle göra det här till ett riktigt bra år för ert team?”',
        '”Det här paketet passar bra för det. Ska vi köra?”',
      ],
      [
        '«Что сделало бы этот год отличным для вашей команды?»',
        '«Этот пакет как раз для этого. Договорились?»',
      ],
    ],
    avoid: [
      '“You’re so nice, let me knock 20% off.”',
      '”Du är så trevlig, jag drar av 20 %.”',
      '«Вы такие милые, скину вам 20 %».',
    ],
    why: [
      'They already like you. A discount nobody asked for just gives your money away.',
      'De gillar dig redan. En rabatt som ingen bett om är bara bortskänkta pengar.',
      'Вы им уже нравитесь. Скидка, о которой не просили, — просто подаренные деньги.',
    ],
  },
];
