// The film page: a short story about a lost deal, shown from YouTube.
// scripts/subtitles.ts turns the same lines into subtitle files for YouTube.
import type { Localized } from './content';

/** The part after "watch?v=" in the film's YouTube address. */
export const YOUTUBE_ID = 'pe1U9ExvnZc';

export const FILM_DATE = '2026-12-25';
export const FILM_LENGTH = 'PT2M51S';

export const filmText = {
  title: ['The Question I Never Asked', 'Frågan jag aldrig ställde', 'Вопрос, который я не задал'],
  description: [
    'A three-minute film about a lost $50,000 deal, and the one question that could have saved it. Watch it, then play the talk yourself.',
    'En film på tre minuter om en förlorad affär på 50 000 dollar, och frågan som kunde ha räddat den. Titta, och spela sedan samtalet själv.',
    'Трёхминутный фильм о сорванной сделке на 50 000 долларов и об одном вопросе, который мог её спасти. Посмотрите, а потом сыграйте сами.',
  ],
  link: [
    'Watch the film: The Question I Never Asked (3 min)',
    'Se filmen: Frågan jag aldrig ställde (3 min)',
    'Смотреть фильм «Вопрос, который я не задал» (3 мин)',
  ],
  watch: ['Watch the film', 'Se filmen', 'Смотреть фильм'],
  coverAlt: [
    'A man looks at his phone at sunset, next to the words The Question I Never Asked',
    'En man tittar på sin telefon i solnedgången, bredvid orden The Question I Never Asked',
    'Мужчина смотрит на телефон на закате, рядом слова The Question I Never Asked',
  ],
  note: [
    'The film plays from YouTube. Nothing is loaded from there until you press play.',
    'Filmen spelas från YouTube. Inget laddas därifrån förrän du trycker på play.',
    'Фильм идёт с YouTube. Пока вы не нажмёте на воспроизведение, оттуда ничего не загружается.',
  ],
  play: ['Now try it yourself', 'Prova själv nu', 'Теперь попробуйте сами'],
  story: ['The story in words', 'Berättelsen i text', 'История в тексте'],
  madeUp: [
    'The story and the people in it are made up.',
    'Berättelsen och personerna i den är påhittade.',
    'История и её герои вымышлены.',
  ],
} as const satisfies Record<string, Localized>;

export interface FilmLine {
  /** Seconds from the start of the film. */
  from: number;
  to: number;
  text: Localized;
  isMaya?: true;
  startsParagraph?: true;
}

export const filmLines: readonly FilmLine[] = [
  {
    from: 1,
    to: 5.14,
    startsParagraph: true,
    text: [
      'I remember the day I lost a deal worth fifty thousand dollars.',
      'Jag minns dagen då jag förlorade en affär på femtio tusen dollar.',
      'Я помню день, когда упустил сделку на пятьдесят тысяч долларов.',
    ],
  },
  {
    from: 5.91,
    to: 8.52,
    text: [
      'The funny thing is, I thought I was winning.',
      'Det lustiga är att jag trodde att jag höll på att vinna.',
      'Самое смешное, что я был уверен в победе.',
    ],
  },
  {
    from: 8.96,
    to: 12.53,
    text: [
      'I’d spent three months talking to a customer named Maya.',
      'I tre månader hade jag pratat med en kund som hette Maya.',
      'Три месяца я вёл переговоры с клиенткой по имени Майя.',
    ],
  },
  {
    from: 12.55,
    to: 16.32,
    text: [
      'She loved our product. Her team had tested it twice.',
      'Hon älskade vår produkt. Hennes team hade testat den två gånger.',
      'Ей очень нравился наш продукт. Её команда дважды его испытала.',
    ],
  },
  {
    from: 16.34,
    to: 19.3,
    text: [
      'Everything seemed to be moving in the right direction.',
      'Allt verkade gå åt rätt håll.',
      'Казалось, всё идёт как надо.',
    ],
  },
  {
    from: 19.7,
    to: 22.53,
    startsParagraph: true,
    text: [
      'Then, one Friday afternoon, she called.',
      'Så en fredagseftermiddag ringde hon.',
      'И вот в пятницу, ближе к вечеру, она позвонила.',
    ],
  },
  {
    from: 22.81,
    to: 25.72,
    isMaya: true,
    text: [
      'Could we extend the free trial for another month?',
      'Skulle vi kunna få testa gratis en månad till?',
      'Можно продлить бесплатный период ещё на месяц?',
    ],
  },
  {
    from: 26.11,
    to: 30.14,
    text: [
      'I wanted to close the deal. So I offered her something better.',
      'Jag ville få affären i hamn. Så jag erbjöd henne något bättre.',
      'Мне хотелось закрыть сделку. И я предложил кое-что получше.',
    ],
  },
  {
    from: 30.64,
    to: 34.28,
    text: [
      'A twenty percent discount if she signed before the end of the month.',
      'Tjugo procents rabatt om hon skrev på före månadens slut.',
      'Скидку двадцать процентов, если она подпишет до конца месяца.',
    ],
  },
  {
    from: 34.85,
    to: 38.52,
    text: [
      'She thanked me. And I never heard from her again.',
      'Hon tackade. Och sedan hörde jag aldrig av henne igen.',
      'Она поблагодарила. И больше я о ней не слышал.',
    ],
  },
  {
    from: 40.16,
    to: 43.67,
    startsParagraph: true,
    text: [
      'For weeks, I kept replaying that conversation in my head.',
      'I flera veckor spelade jag upp samtalet i huvudet.',
      'Неделями я прокручивал этот разговор в голове.',
    ],
  },
  {
    from: 44.27,
    to: 46.19,
    text: [
      'What if I’d said something different?',
      'Tänk om jag hade sagt något annat?',
      'А что, если бы я ответил иначе?',
    ],
  },
  {
    from: 47.31,
    to: 49.87,
    text: [
      'That’s the question that inspired Parley.',
      'Det var den frågan som gav oss idén till Parley.',
      'Из этого вопроса и родилась игра Parley.',
    ],
  },
  {
    from: 50.05,
    to: 57.17,
    text: [
      'A game where you can experience difficult business conversations and explore how different decisions might change their outcome.',
      'Ett spel där du provar svåra affärssamtal och ser hur olika val kan ge olika slut.',
      'В ней можно пройти через трудные деловые разговоры и увидеть, как разные решения меняют итог.',
    ],
  },
  {
    from: 58.01,
    to: 63.33,
    startsParagraph: true,
    text: [
      'So, let’s go back to that Friday afternoon. Maya is asking for another month.',
      'Så vi går tillbaka till den där fredagen. Maya ber om en månad till.',
      'Итак, вернёмся в ту пятницу. Майя просит ещё месяц.',
    ],
  },
  {
    from: 63.72,
    to: 69.29,
    text: [
      'This time, I have a hand of cards. Each represents a different negotiation strategy.',
      'Den här gången har jag kort på handen. Varje kort är ett eget sätt att förhandla.',
      'На этот раз у меня в руке карты. Каждая — свой способ вести переговоры.',
    ],
  },
  {
    from: 69.59,
    to: 75.92,
    text: [
      'I could offer a discount. Explain the benefits. Challenge her assumptions. Or ask a question.',
      'Jag kan ge rabatt. Visa nyttan. Ifrågasätta det hon tar för givet. Eller ställa en fråga.',
      'Можно дать скидку. Рассказать о пользе. Поспорить. Или задать вопрос.',
    ],
  },
  {
    from: 76.32,
    to: 81.1,
    text: [
      'And before I make my move, I can explore the possibilities using What If?',
      'Och innan jag bestämmer mig kan jag testa mina val i Tänk om?',
      'А перед ходом можно проверить варианты в «А что, если?».',
    ],
  },
  {
    from: 81.4,
    to: 85.1,
    text: [
      'I try the discount. Then I try a different approach.',
      'Jag testar rabatten. Sedan testar jag något annat.',
      'Пробую скидку. Потом пробую по-другому.',
    ],
  },
  {
    from: 85.47,
    to: 90.74,
    startsParagraph: true,
    text: [
      '“Maya, what would you need to see during that extra month to feel comfortable moving forward?”',
      '”Maya, vad skulle du behöva se under den extra månaden för att känna dig trygg med att gå vidare?”',
      '«Майя, что вам нужно увидеть за этот месяц, чтобы спокойно двигаться дальше?»',
    ],
  },
  { from: 91.22, to: 92.35, text: ['She hesitates.', 'Hon tvekar.', 'Она медлит.'] },
  {
    from: 93.11,
    to: 99.81,
    isMaya: true,
    text: [
      'Well, honestly… my manager still hasn’t tried it. And she’s the one who has to approve the purchase.',
      'Ärligt talat … min chef har inte testat den än. Och det är hon som måste godkänna köpet.',
      'Если честно… моя начальница его ещё не пробовала. А покупку одобряет она.',
    ],
  },
  {
    from: 100.51,
    to: 102.73,
    startsParagraph: true,
    text: [
      'Suddenly, everything makes sense.',
      'Plötsligt faller allt på plats.',
      'И сразу всё становится ясно.',
    ],
  },
  {
    from: 103.03,
    to: 107.02,
    text: [
      'I’d been negotiating the price with someone who couldn’t make the decision.',
      'Jag hade förhandlat om priset med någon som inte kunde fatta beslutet.',
      'Я торговался о цене с человеком, который ничего не решал.',
    ],
  },
  {
    from: 107.81,
    to: 112.77,
    text: [
      '“So, Maya… what if we arranged a demonstration for your manager next Tuesday?”',
      '”Så, Maya … vad sägs om att vi visar den för din chef nästa tisdag?”',
      '«Майя, а давайте во вторник покажем всё вашей начальнице?»',
    ],
  },
  {
    from: 113.31,
    to: 115.69,
    isMaya: true,
    text: [
      'Actually, that would be perfect.',
      'Det vore faktiskt perfekt.',
      'Слушайте, это было бы идеально.',
    ],
  },
  {
    from: 116.23,
    to: 119.4,
    text: [
      'And just like that, the conversation has a future.',
      'Och så enkelt fick samtalet en fortsättning.',
      'Вот так просто у разговора появилось будущее.',
    ],
  },
  {
    from: 120.3,
    to: 127.21,
    startsParagraph: true,
    text: [
      'We spend years learning how to negotiate. Most of those lessons come from conversations we wish we could have again.',
      'Det tar år att lära sig förhandla. Mest lär vi oss av samtal som vi önskar att vi kunde göra om.',
      'Вести переговоры мы учимся годами. И чаще всего на разговорах, которые хотелось бы переиграть.',
    ],
  },
  {
    from: 127.8,
    to: 130.31,
    text: [
      'Some of them are incredibly expensive.',
      'Några av dem blir otroligt dyra.',
      'Некоторые обходятся очень дорого.',
    ],
  },
  {
    from: 131.09,
    to: 137.01,
    text: [
      'Parley gives you a place to practice. Make mistakes. Experiment with different strategies.',
      'I Parley får du öva. Göra fel. Prova olika sätt.',
      'Parley — место, где можно тренироваться. Ошибаться. Пробовать разные подходы.',
    ],
  },
  {
    from: 137.03,
    to: 144.6,
    text: [
      'Discover the consequences of your decisions. Develop the intuition to recognize opportunities you might otherwise miss.',
      'Se vad dina val leder till. Och få känsla för chanser som du annars hade missat.',
      'Видеть, к чему ведут ваши решения. И научиться замечать шансы, которые легко упустить.',
    ],
  },
  {
    from: 145.43,
    to: 151.45,
    startsParagraph: true,
    text: [
      'Because somewhere, in your next conversation, there might be a question worth fifty thousand dollars.',
      'För någonstans i ditt nästa samtal kan det finnas en fråga som är värd femtio tusen dollar.',
      'Ведь где-то в вашем следующем разговоре может скрываться вопрос на пятьдесят тысяч долларов.',
    ],
  },
  {
    from: 152.59,
    to: 154.2,
    text: [
      'Will you know when to ask it?',
      'Kommer du att veta när du ska ställa den?',
      'Поймёте ли вы, когда его задать?',
    ],
  },
  {
    from: 155.26,
    to: 158.6,
    text: [
      'Parley. Play the conversation before it matters.',
      'Parley. Spela samtalet innan det gäller.',
      'Parley. Сыграйте разговор, пока он не стал настоящим.',
    ],
  },
  {
    from: 158.93,
    to: 162.06,
    text: [
      'Play for free at parley.salir.one.',
      'Spela gratis på parley.salir.one.',
      'Играйте бесплатно на parley.salir.one.',
    ],
  },
  {
    from: 162.78,
    to: 167.71,
    text: [
      'Created by the team behind Salir. AI-powered sales automation.',
      'Skapat av teamet bakom Salir. AI-automation för försäljning.',
      'Игру создала команда Salir. ИИ-автоматизация продаж.',
    ],
  },
];
