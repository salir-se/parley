// The three short films. Their words are also the subtitles on YouTube: see scripts/subtitles.ts.
import type { Film } from './films';

export const whatWouldYouSay: Film = {
  key: 'what-would-you-say',
  youtubeId: 'UE7t-5i8RyU',
  date: '2026-12-26',
  seconds: 98,
  talks: ['the-endless-trial'],
  title: ['What Would You Say?', 'Vad skulle du svara?', 'Что бы вы ответили?'],
  description: [
    'Your customer has had two free trials and asks for a third. Pause the film, choose your answer, and see if you still like it at the end.',
    'Kunden har testat gratis två gånger och vill ha en månad till. Pausa filmen, välj ditt svar och se om du står fast vid det på slutet.',
    'Клиентка дважды пробовала продукт бесплатно и просит ещё месяц. Поставьте на паузу, выберите ответ и проверьте, не передумаете ли в конце.',
  ],
  coverAlt: [
    'A smiling man on the phone, next to the words What would you say?',
    'En leende man i telefon, bredvid orden What would you say?',
    'Улыбающийся мужчина говорит по телефону, рядом слова What would you say?',
  ],
  lines: [
    {
      from: 0.4,
      to: 2.08,
      startsParagraph: true,
      text: ['Let me ask you something.', 'Får jag fråga dig en sak?', 'Можно вопрос?'],
    },
    {
      from: 2.12,
      to: 4.18,
      text: [
        'Imagine you’re selling a product.',
        'Tänk dig att du säljer en produkt.',
        'Представьте: вы продаёте продукт.',
      ],
    },
    {
      from: 4.22,
      to: 8.15,
      text: [
        'Your customer has already tried it for free. Twice.',
        'Din kund har redan testat den gratis. Två gånger.',
        'Клиентка уже пробовала его бесплатно. Дважды.',
      ],
    },
    {
      from: 8.19,
      to: 10.54,
      startsParagraph: true,
      text: [
        'And today, she sends you a message.',
        'Och i dag får du ett meddelande.',
        'И сегодня она вам пишет.',
      ],
    },
    {
      from: 10.58,
      to: 12.48,
      isQuote: true,
      text: [
        '“We really like your product.”',
        '”Vi gillar verkligen er produkt.”',
        '«Нам очень нравится ваш продукт».',
      ],
    },
    {
      from: 12.52,
      to: 14.9,
      isQuote: true,
      text: [
        '“Could we have another month to try it?”',
        '”Kan vi få testa en månad till?”',
        '«Можно попробовать ещё месяц?»',
      ],
    },
    {
      from: 14.94,
      to: 16.18,
      startsParagraph: true,
      text: ['What would you say?', 'Vad skulle du svara?', 'Что вы ответите?'],
    },
    {
      from: 16.22,
      to: 17.87,
      text: [
        'Would you give her another month?',
        'Skulle du ge henne en månad till?',
        'Дадите ей ещё месяц?',
      ],
    },
    {
      from: 17.91,
      to: 19.16,
      text: ['Offer a discount?', 'Erbjuda rabatt?', 'Предложите скидку?'],
    },
    {
      from: 19.2,
      to: 22.59,
      text: [
        'Or politely explain that the free trial is over?',
        'Eller vänligt förklara att gratisperioden är slut?',
        'Или вежливо скажете, что бесплатный период закончился?',
      ],
    },
    {
      from: 22.63,
      to: 23.84,
      text: ['Take a second.', 'Ta en stund och fundera.', 'Подумайте немного.'],
    },
    {
      from: 26.3,
      to: 27.63,
      startsParagraph: true,
      text: ['Have you decided?', 'Har du bestämt dig?', 'Решили?'],
    },
    {
      from: 27.67,
      to: 30.09,
      text: [
        'Good. Let’s see what happens.',
        'Bra. Då ser vi vad som händer.',
        'Отлично. Посмотрим, что будет.',
      ],
    },
    {
      from: 30.13,
      to: 33.89,
      startsParagraph: true,
      text: [
        'Welcome to Parley, a game about negotiation.',
        'Välkommen till Parley, ett spel om förhandling.',
        'Это Parley, игра о переговорах.',
      ],
    },
    {
      from: 33.93,
      to: 36.35,
      text: [
        'Every conversation is a little puzzle.',
        'Varje samtal är ett litet pussel.',
        'Каждый разговор — маленькая головоломка.',
      ],
    },
    {
      from: 36.39,
      to: 39.43,
      text: [
        'You have a situation, a person on the other side,',
        'Du har en situation, någon på andra sidan bordet',
        'Есть ситуация, есть собеседник',
      ],
    },
    {
      from: 39.47,
      to: 43.44,
      text: [
        'and a handful of cards representing different ways to respond.',
        'och en hand med kort: olika sätt att svara.',
        'и карты на руках: разные способы ответить.',
      ],
    },
    {
      from: 43.48,
      to: 45.54,
      startsParagraph: true,
      text: [
        'Let’s try offering a discount.',
        'Vi provar att erbjuda rabatt.',
        'Попробуем предложить скидку.',
      ],
    },
    {
      from: 45.58,
      to: 47.24,
      text: ['Sounds reasonable, right?', 'Låter väl rimligt?', 'Вроде разумно, да?'],
    },
    {
      from: 47.28,
      to: 49.03,
      text: [
        'But here’s something interesting.',
        'Men nu blir det intressant.',
        'Но вот что интересно.',
      ],
    },
    {
      from: 49.07,
      to: 51.44,
      text: [
        'Maya never mentioned the price.',
        'Maya sa aldrig något om priset.',
        'О цене Майя не говорила ни слова.',
      ],
    },
    {
      from: 51.48,
      to: 53.73,
      startsParagraph: true,
      text: ['So let’s use the What If feature', 'Så vi öppnar Tänk om?', 'Откроем «А что, если?»'],
    },
    {
      from: 53.77,
      to: 56.15,
      text: [
        'and explore another possibility.',
        'och provar en annan väg.',
        'и попробуем другой путь.',
      ],
    },
    {
      from: 56.19,
      to: 59.6,
      text: [
        'What would you like to accomplish during that extra month?',
        'Vad vill ni hinna med under den extra månaden?',
        'Что вы хотите успеть за этот месяц?',
      ],
    },
    {
      from: 59.64,
      to: 62.73,
      isQuote: true,
      text: [
        '“Well, my manager hasn’t had a chance to try it yet.”',
        '”Min chef har inte hunnit testa än.”',
        '«Моя начальница ещё не успела попробовать».',
      ],
    },
    {
      from: 62.77,
      to: 65.64,
      isQuote: true,
      text: [
        '“And she’s the one who approves the purchase.”',
        '”Och det är hon som godkänner köpet.”',
        '«А покупку одобряет она».',
      ],
    },
    {
      from: 65.68,
      to: 69.2,
      startsParagraph: true,
      text: [
        'Ah. Now we know something we didn’t know before.',
        'Aha. Nu vet vi något vi inte visste förut.',
        'Ага. Теперь мы знаем то, чего не знали раньше.',
      ],
    },
    {
      from: 69.24,
      to: 71.32,
      text: [
        'Would you still offer that discount?',
        'Skulle du fortfarande ge rabatt?',
        'Всё ещё хотите дать скидку?',
      ],
    },
    {
      from: 71.36,
      to: 74.3,
      text: [
        'Or would you invite her manager to a demonstration?',
        'Eller skulle du bjuda in chefen till en demo?',
        'Или лучше позвать начальницу на демонстрацию?',
      ],
    },
    {
      from: 74.34,
      to: 77.25,
      startsParagraph: true,
      text: [
        'That’s what makes negotiation fascinating.',
        'Det är det som gör förhandling så spännande.',
        'Этим переговоры и увлекают.',
      ],
    },
    {
      from: 77.29,
      to: 79.5,
      text: [
        'The more you discover about the other person,',
        'Ju mer du får veta om den andra,',
        'Чем больше вы узнаёте о собеседнике,',
      ],
    },
    {
      from: 79.54,
      to: 82.12,
      text: [
        'the more your own strategy changes.',
        'desto mer ändras din egen plan.',
        'тем сильнее меняется ваш план.',
      ],
    },
    {
      from: 82.16,
      to: 84.55,
      startsParagraph: true,
      text: [
        'And in Parley, you’re free to experiment,',
        'Och i Parley får du testa fritt,',
        'А в Parley можно пробовать,',
      ],
    },
    {
      from: 84.59,
      to: 87,
      text: [
        'make mistakes, and try again.',
        'göra fel och försöka igen.',
        'ошибаться и начинать заново.',
      ],
    },
    {
      from: 87.04,
      to: 89.5,
      startsParagraph: true,
      text: [
        'So let’s go back to your original answer.',
        'Så tänk tillbaka på ditt första svar.',
        'Вспомните свой первый ответ.',
      ],
    },
    {
      from: 89.54,
      to: 91.74,
      text: [
        'Would you play the same card now?',
        'Skulle du spela samma kort nu?',
        'Сыграли бы вы ту же карту сейчас?',
      ],
    },
    { from: 91.78, to: 92.7, startsParagraph: true, text: ['Parley.', 'Parley.', 'Parley.'] },
    {
      from: 92.74,
      to: 97.36,
      text: [
        'Play for free at parley.salir.one.',
        'Spela gratis på parley.salir.one.',
        'Играйте бесплатно на parley.salir.one.',
      ],
    },
  ],
};

export const littleGame: Film = {
  key: 'little-game',
  youtubeId: 'eElgMXB3nrk',
  date: '2026-12-26',
  seconds: 69,
  talks: [],
  title: ['Let’s Play a Little Game', 'Vi leker en liten lek', 'Сыграем в маленькую игру'],
  description: [
    'Think you’re good at negotiating? Maya wants yet another free trial. Pick a card before the film does.',
    'Tror du att du är bra på att förhandla? Maya vill testa gratis en gång till. Välj ett kort innan filmen gör det.',
    'Думаете, вы сильны в переговорах? Майя снова хочет попробовать бесплатно. Выберите карту раньше, чем это сделает фильм.',
  ],
  coverAlt: [
    'Five Parley cards under the words Think you can negotiate?',
    'Fem Parley-kort under orden Think you can negotiate?',
    'Пять карт Parley под словами Think you can negotiate?',
  ],
  lines: [
    {
      from: 0.4,
      to: 2.11,
      startsParagraph: true,
      text: [
        'Think you’re good at negotiating?',
        'Tror du att du är bra på att förhandla?',
        'Думаете, вы сильны в переговорах?',
      ],
    },
    {
      from: 2.15,
      to: 3.27,
      text: ['Let’s find out.', 'Det ska vi ta reda på.', 'Сейчас проверим.'],
    },
    {
      from: 3.31,
      to: 4.67,
      startsParagraph: true,
      text: ['You’re selling software.', 'Du säljer ett program.', 'Вы продаёте программу.'],
    },
    { from: 4.71, to: 5.81, text: ['Maya likes it.', 'Maya gillar det.', 'Майе она нравится.'] },
    {
      from: 5.85,
      to: 7.68,
      text: [
        'She’s already had two free trials.',
        'Hon har redan fått testa gratis två gånger.',
        'Бесплатно она её пробовала уже дважды.',
      ],
    },
    { from: 7.72, to: 8.96, text: ['And guess what?', 'Och gissa vad?', 'И знаете что?'] },
    {
      from: 9,
      to: 10.42,
      isQuote: true,
      text: ['“Can I have another one?”', '”Kan jag få en gång till?”', '«А можно ещё разок?»'],
    },
    {
      from: 10.46,
      to: 11.88,
      startsParagraph: true,
      text: ['Of course she can.', 'Klart hon kan.', 'Конечно, можно.'],
    },
    {
      from: 11.92,
      to: 13.88,
      text: [
        'At this rate, she’ll still be evaluating',
        'I den här takten håller hon fortfarande på',
        'Такими темпами она будет её пробовать,',
      ],
    },
    {
      from: 13.92,
      to: 15.69,
      text: [
        'your software when you retire.',
        'och testar när du går i pension.',
        'пока вы не выйдете на пенсию.',
      ],
    },
    {
      from: 15.73,
      to: 17.18,
      startsParagraph: true,
      text: ['So, what’s your move?', 'Så, vad gör du?', 'Итак, ваш ход?'],
    },
    {
      from: 17.22,
      to: 18.31,
      text: ['Give her more time?', 'Ger henne mer tid?', 'Дать ей ещё времени?'],
    },
    {
      from: 18.35,
      to: 19.49,
      text: ['Offer a discount?', 'Erbjuder rabatt?', 'Предложить скидку?'],
    },
    {
      from: 19.53,
      to: 20.79,
      text: ['Put some pressure on her?', 'Pressar henne lite?', 'Немного надавить?'],
    },
    {
      from: 20.83,
      to: 22.69,
      text: ['Or ask a question?', 'Eller ställer en fråga?', 'Или задать вопрос?'],
    },
    {
      from: 22.73,
      to: 24.05,
      startsParagraph: true,
      text: ['Welcome to Parley.', 'Välkommen till Parley.', 'Это Parley.'],
    },
    {
      from: 24.09,
      to: 26.47,
      text: [
        'You get a negotiation scenario, a hand of cards,',
        'Du får en situation, en hand med kort',
        'У вас есть ситуация, карты на руках',
      ],
    },
    {
      from: 26.51,
      to: 30.22,
      text: [
        'and a customer with her own reasons for doing what she does.',
        'och en kund som har sina egna skäl.',
        'и клиентка, у которой на всё свои причины.',
      ],
    },
    {
      from: 30.26,
      to: 31.51,
      startsParagraph: true,
      text: ['Choose your strategy.', 'Välj din taktik.', 'Выберите тактику.'],
    },
    { from: 31.55, to: 32.52, text: ['Play your cards.', 'Spela dina kort.', 'Играйте карты.'] },
    {
      from: 32.56,
      to: 34.01,
      text: ['See how she responds.', 'Se hur hon svarar.', 'Смотрите, что она ответит.'],
    },
    {
      from: 34.05,
      to: 36.69,
      startsParagraph: true,
      text: [
        'And if you’re wondering whether another move might work better,',
        'Och om du undrar om ett annat drag vore bättre',
        'А если интересно, не лучше ли другой ход,',
      ],
    },
    {
      from: 36.73,
      to: 38.98,
      text: [
        'there’s a little feature called What If.',
        'finns det något som heter Tänk om?',
        'загляните в «А что, если?»',
      ],
    },
    { from: 39.02, to: 40.01, text: ['Let’s try it.', 'Vi provar.', 'Попробуем.'] },
    { from: 40.05, to: 41.14, startsParagraph: true, text: ['A discount?', 'Rabatt?', 'Скидка?'] },
    { from: 41.18, to: 42.19, text: ['Interesting.', 'Intressant.', 'Любопытно.'] },
    {
      from: 42.23,
      to: 44.49,
      text: [
        'A question about what she actually needs?',
        'En fråga om vad hon egentligen behöver?',
        'Вопрос о том, что ей на самом деле нужно?',
      ],
    },
    { from: 44.53, to: 45.84, text: ['Even better.', 'Ännu bättre.', 'Ещё лучше.'] },
    {
      from: 45.88,
      to: 49.48,
      isQuote: true,
      text: [
        '“My manager needs to try it before she can approve the purchase.”',
        '”Min chef måste testa innan hon kan godkänna köpet.”',
        '«Начальница должна попробовать сама, иначе не одобрит покупку».',
      ],
    },
    { from: 49.52, to: 50.2, startsParagraph: true, text: ['Oh.', 'Oj.', 'Ой.'] },
    {
      from: 50.24,
      to: 53.51,
      text: [
        'So we’ve been discussing discounts with the wrong person.',
        'Så vi har pratat rabatt med fel person.',
        'Выходит, мы обсуждали скидку не с тем человеком.',
      ],
    },
    {
      from: 53.55,
      to: 54.92,
      text: [
        'Good thing we’re playing a game.',
        'Tur att det bara är ett spel.',
        'Хорошо, что это игра.',
      ],
    },
    {
      from: 54.96,
      to: 57.18,
      startsParagraph: true,
      text: [
        'Now you’ve got new information, new possibilities,',
        'Nu vet du mer, har nya möjligheter',
        'Теперь вы знаете больше, у вас новые возможности',
      ],
    },
    {
      from: 57.22,
      to: 59.69,
      text: [
        'and another decision to make.',
        'och ett nytt beslut att fatta.',
        'и новое решение впереди.',
      ],
    },
    { from: 59.73, to: 60.71, text: ['Your turn.', 'Din tur.', 'Ваш ход.'] },
    { from: 60.75, to: 61.49, startsParagraph: true, text: ['Parley.', 'Parley.', 'Parley.'] },
    {
      from: 61.53,
      to: 63.27,
      text: [
        'Let’s see how good you really are.',
        'Nu ser vi hur bra du är på riktigt.',
        'Посмотрим, на что вы способны.',
      ],
    },
    {
      from: 63.31,
      to: 68.36,
      text: [
        'Play for free at parley.salir.one.',
        'Spela gratis på parley.salir.one.',
        'Играйте бесплатно на parley.salir.one.',
      ],
    },
  ],
};

export const tooExpensive: Film = {
  key: 'too-expensive',
  youtubeId: '05lWscTM82Y',
  date: '2026-12-26',
  seconds: 64,
  talks: ['customer-asks-for-a-discount', 'competitor-is-cheaper'],
  title: ['Too Expensive', 'För dyrt', 'Слишком дорого'],
  description: [
    'Three clients say “That’s too expensive”, and each means something else. One question tells you which.',
    'Tre kunder säger ”Det är för dyrt”, och alla menar olika saker. En enda fråga avslöjar vad.',
    'Три клиента говорят «Это слишком дорого», и каждый имеет в виду своё. Один вопрос всё проясняет.',
  ],
  coverAlt: [
    'A golden key in a padlock, next to the words Too expensive compared to what?',
    'En gyllene nyckel i ett hänglås, bredvid orden Too expensive compared to what?',
    'Золотой ключ в замке, рядом слова Too expensive compared to what?',
  ],
  lines: [
    {
      from: 0.4,
      to: 3.3,
      startsParagraph: true,
      text: [
        'Three clients. Three different problems.',
        'Tre kunder. Tre olika problem.',
        'Три клиента. Три разные проблемы.',
      ],
    },
    {
      from: 3.34,
      to: 6.22,
      text: [
        'And every single one says the same thing.',
        'Och alla säger exakt samma sak.',
        'И все говорят одно и то же.',
      ],
    },
    {
      from: 6.26,
      to: 8.27,
      isQuote: true,
      text: ['“That’s too expensive.”', '”Det är för dyrt.”', '«Это слишком дорого».'],
    },
    {
      from: 8.31,
      to: 9.87,
      startsParagraph: true,
      text: [
        'You hear that on a call.',
        'Det får du höra i ett samtal.',
        'Вы слышите это на созвоне.',
      ],
    },
    {
      from: 9.91,
      to: 12.06,
      text: [
        'How much would you knock off your fee?',
        'Hur mycket skulle du sänka priset?',
        'Сколько вы готовы скинуть?',
      ],
    },
    {
      from: 12.1,
      to: 14.2,
      text: [
        'Before you give away a single dollar,',
        'Innan du ger bort en enda krona,',
        'Прежде чем уступить хоть рубль,',
      ],
    },
    {
      from: 14.24,
      to: 15.9,
      text: ['ask one question.', 'ställ en fråga.', 'задайте один вопрос.'],
    },
    {
      from: 15.94,
      to: 18.26,
      text: [
        'Too expensive compared to what?',
        'För dyrt jämfört med vad?',
        'Дорого по сравнению с чем?',
      ],
    },
    {
      from: 18.3,
      to: 20.11,
      startsParagraph: true,
      text: ['Listen to what comes back.', 'Lyssna på svaret.', 'Послушайте, что вам ответят.'],
    },
    {
      from: 20.15,
      to: 21.7,
      text: ['The first client says,', 'Den första kunden säger:', 'Первый клиент говорит:'],
    },
    {
      from: 21.74,
      to: 24.2,
      isQuote: true,
      text: [
        '“Another consultant quoted half that.”',
        '”En annan konsult tar hälften.”',
        '«Другой консультант берёт вдвое меньше».',
      ],
    },
    {
      from: 24.24,
      to: 26.64,
      text: [
        'Now you can compare what’s included.',
        'Då kan ni jämföra vad som ingår.',
        'Теперь можно сравнить, что входит в цену.',
      ],
    },
    {
      from: 26.68,
      to: 28.13,
      startsParagraph: true,
      text: ['The second says,', 'Den andra säger:', 'Второй говорит:'],
    },
    {
      from: 28.17,
      to: 30.99,
      isQuote: true,
      text: [
        '“We’ve only got enough budget for the first phase.”',
        '”Vår budget räcker bara till första etappen.”',
        '«Бюджета хватит только на первый этап».',
      ],
    },
    {
      from: 31.03,
      to: 33.63,
      text: [
        'So you could split the work into stages.',
        'Då kan du dela upp jobbet i etapper.',
        'Значит, работу можно разбить на этапы.',
      ],
    },
    {
      from: 33.67,
      to: 34.84,
      startsParagraph: true,
      text: ['And the third?', 'Och den tredje?', 'А третий?'],
    },
    {
      from: 34.88,
      to: 37.4,
      isQuote: true,
      text: [
        '“I can’t justify this to my boss.”',
        '”Jag kan inte motivera det här för min chef.”',
        '«Я не смогу объяснить это начальству».',
      ],
    },
    {
      from: 37.44,
      to: 40.1,
      text: [
        'A discount wouldn’t help her explain the value.',
        'En rabatt hjälper henne inte att förklara värdet.',
        'Скидка не поможет объяснить, за что платить.',
      ],
    },
    {
      from: 40.14,
      to: 41.89,
      startsParagraph: true,
      text: [
        'A short demo might.',
        'En kort demo kanske gör det.',
        'А короткая демонстрация — может.',
      ],
    },
    {
      from: 41.93,
      to: 43.97,
      text: [
        'That’s the move worth practicing.',
        'Det är det draget som är värt att öva på.',
        'Вот этот ход и стоит отработать.',
      ],
    },
    {
      from: 44.01,
      to: 47.57,
      text: [
        'Find out what the objection means before you answer it.',
        'Ta reda på vad invändningen betyder innan du svarar.',
        'Сначала поймите, что стоит за возражением, потом отвечайте.',
      ],
    },
    {
      from: 47.61,
      to: 51.73,
      startsParagraph: true,
      text: [
        'In Parley, each card is a line you can try in a negotiation.',
        'I Parley är varje kort något du kan säga i en förhandling.',
        'В Parley каждая карта — это фраза для переговоров.',
      ],
    },
    {
      from: 51.77,
      to: 54.42,
      text: [
        'Play a question, see how the buyer responds,',
        'Spela en fråga, se hur köparen svarar',
        'Задайте вопрос, посмотрите, что ответит покупатель,',
      ],
    },
    {
      from: 54.46,
      to: 56.5,
      text: [
        'then choose your next move.',
        'och välj ditt nästa drag.',
        'и выберите следующий ход.',
      ],
    },
    {
      from: 56.54,
      to: 60.17,
      startsParagraph: true,
      text: [
        'Practice for free at parley.salir.one.',
        'Öva gratis på parley.salir.one.',
        'Тренируйтесь бесплатно на parley.salir.one.',
      ],
    },
    { from: 60.21, to: 63.36, text: ['Created by Salir.', 'Skapat av Salir.', 'Создано в Salir.'] },
  ],
};
