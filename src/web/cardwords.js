// Words for the cards in cards.js. Questions, benefits and proof: name;line;push back;I hear you;play it safe
const newWords = [
  [
    [
      'What if you do nothing?;What happens if you change nothing?;We’ve managed so far.;Then we’ll have the same mess next year.;I’d have to think about that.|Om ni inte gör något?;Vad händer om ni inte ändrar något?;Det har gått bra hittills.;Då har vi samma röra nästa år.;Det måste jag fundera på.|А если ничего не менять?;Что будет, если оставить всё как есть?;До сих пор справлялись.;Через год будет та же неразбериха.;Надо подумать.',
      'Stay silent;… (Alex smiles and waits.);Are you going to say something?;Okay, I’ll tell you what really bothers us.;Quiet, aren’t we?|Var tyst;… (Alex ler och väntar.);Tänker du säga något?;Okej, jag berättar vad som stör oss på riktigt.;Tyst det blev.|Помолчать;… (Алекс улыбается и ждёт.);Вы что-нибудь скажете?;Ладно, скажу, что нас на самом деле беспокоит.;Что-то тихо стало.',
      'I’ll go first;I’ll be open with you first. Then you tell me what matters.;Nice. So what are you hiding?;Thank you. I’ll be open too.;I’ll tell you a little.|Jag börjar;Jag är öppen först. Sen berättar du vad som är viktigt.;Snyggt. Vad är det du döljer?;Tack. Då är jag också öppen.;Jag kan berätta lite.|Начну с себя;Сначала честно скажу о себе. А потом вы о главном для вас.;Красиво. А что скрываете?;Спасибо. Тогда и я начистоту.;Немного расскажу.',
      'So you’re ready to buy?;So you’re ready to buy, right?;I never said that.;We’re interested. Slow down a little.;Not so fast.|Så ni är redo att köpa?;Så ni är redo att köpa, eller hur?;Det har jag aldrig sagt.;Vi är intresserade. Men ta det lite lugnt.;Inte så fort.|Значит, берёте?;Значит, вы готовы купить, верно?;Я такого не говорила.;Нам интересно. Только не торопите.;Не так быстро.',
    ],
    [
      'Picture your Monday;Picture Monday morning, and this just works. What would you do with the time?;Mondays never just work.;Honestly? I’d finally drink my coffee hot.;Nice picture. Will it be true?|Tänk dig måndag;Tänk dig måndag morgon, och allt bara fungerar. Vad gör du med tiden?;Måndagar bara fungerar aldrig.;Ärligt? Jag skulle äntligen dricka kaffet varmt.;Fin bild. Blir det så på riktigt?|Представьте понедельник;Представьте: утро понедельника, и всё просто работает. Куда денете свободное время?;По понедельникам ничего не работает.;Честно? Наконец выпью кофе горячим.;Красиво. А так и будет?',
      'Bold promise;You’ll see the difference in the first week. I promise.;And if we don’t?;Now that’s what I like to hear!;That’s a big promise.|Modigt löfte;Ni märker skillnaden redan första veckan. Jag lovar.;Och om vi inte gör det?;Så ska det låta!;Det är ett stort löfte.|Смелое обещание;Разницу заметите уже в первую неделю. Обещаю.;А если нет?;Вот это я понимаю!;Громкое обещание.',
      'Small win first;Let’s fix one small thing first. You’ll see it work.;Small things don’t pay the bills.;I like that. Start with the worst one.;One thing. Then we’ll see.|En liten vinst först;Vi fixar en liten sak först. Då ser ni att det fungerar.;Småsaker betalar inga räkningar.;Det gillar jag. Börja med den värsta.;En sak. Sen får vi se.|Сначала малое;Давайте сначала исправим одну мелочь. Увидите, что это работает.;На мелочах далеко не уедешь.;Мне нравится. Начните с самой больной.;Одну вещь. А там посмотрим.',
      'Everyone’s buying it;Everyone in your business is buying this now.;Everyone? Give me three names.;Really? We don’t want to be last.;We’re not everyone.|Alla köper det;Alla i er bransch köper det här nu.;Alla? Säg tre namn.;Jaså? Vi vill inte bli sist.;Vi är inte alla.|Все уже берут;Сейчас это берут все в вашей отрасли.;Все? Назовите троих.;Правда? Не хотелось бы оказаться последними.;Мы — не все.',
    ],
    [
      'Bring the expert;I’ll bring the person who built it. Ask them anything.;Good. I have a long list.;That would make me feel much better.;Let’s keep it to half an hour.|Ta med experten;Jag tar med den som byggde det. Fråga vad ni vill.;Bra. Jag har en lång lista.;Då skulle jag känna mig mycket lugnare.;Vi håller det till en halvtimme.|Позвать эксперта;Приведу того, кто это создал. Спрашивайте что угодно.;Отлично. Список у меня длинный.;Мне бы стало намного спокойнее.;Давайте уложимся в полчаса.',
      'Live demo;Let me show you right now. Live. No safety net.;Go on, then. Impress me.;Oh, this will be fun!;Fine, but just the basics.|Visa live;Jag visar er nu direkt. Live. Utan skyddsnät.;Kör då. Imponera på mig.;Åh, det här blir kul!;Okej, men bara grunderna.|Показать вживую;Покажу прямо сейчас. Вживую и без подготовки.;Ну давайте, удивите.;О, это будет интересно!;Хорошо, но только основное.',
      'Show what failed;Here’s what went wrong in our test, and how we fixed it.;So it does break!;Thank you. Nobody ever shows me that.;Could it happen to us?|Visa det som gick fel;Det här gick fel i testet, och så här löste vi det.;Så det går sönder!;Tack. Det visar ingen annars.;Kan det hända oss?|Показать ошибки;Вот что пошло не так на тесте и как мы это исправили.;Значит, всё-таки ломается!;Спасибо. Обычно такое не показывают.;А у нас так может случиться?',
      'Trust me;Trust me, it works.;That’s not proof.;I’d like to. But show me something.;I need more than that.|Lita på mig;Lita på mig, det funkar.;Det är inget bevis.;Gärna. Men visa mig något.;Jag behöver mer än så.|Поверьте мне;Поверьте мне, это работает.;Это не доказательство.;Хотелось бы. Но покажите хоть что-нибудь.;Этого мало.',
    ],
    [
      'Three packages;We have small, medium and large. Medium is # a year.|Tre paket;Vi har litet, mellan och stort. Mellan kostar # om året.|Три пакета;Есть малый, средний и большой. Средний — # в год.',
      'Final offer;This is my final offer: # a year.|Sista budet;Det här är mitt sista bud: # om året.|Последнее слово;Это моё последнее предложение: # в год.',
      'If you, then I;If you help me with the terms, I can do # a year.|Om du, så jag;Om du möter mig på villkoren kan jag göra det för # om året.|Вы мне, я вам;Пойдёте навстречу по условиям — сделаю за # в год.',
      'Price goes up Friday;It’s # a year today. On Friday the price goes up.|Dyrare på fredag;I dag kostar det # om året. På fredag höjs priset.|В пятницу дороже;Сегодня это # в год. В пятницу цена вырастет.',
    ],
    [
      'Sum it up;You know what you get, you’ve seen it work, and you know the price. Shall we sign?|Summera;Ni vet vad ni får, ni har sett att det fungerar och ni vet priset. Ska vi skriva på?|Подвести итог;Вы знаете, что получите, видели, как это работает, и знаете цену. Подписываем?',
      'Small yes first;Can we agree on just the start date? The rest is easy after that.|Ett litet ja först;Kan vi bestämma bara startdatumet? Resten är enkelt sen.|Маленькое «да»;Договоримся хотя бы о дате начала? Остальное уже просто.',
      'Take your time;Here’s the contract. Read it in peace, and sign when it feels right.|Ta den tid du behöver;Här är avtalet. Läs i lugn och ro och skriv på när det känns rätt.|Не торопитесь;Вот договор. Спокойно прочитайте и подпишите, когда будете уверены.',
      'Last chance!;Last chance! Sign now or it’s gone.|Sista chansen!;Sista chansen! Skriv på nu, annars är det borta.|Последний шанс!;Последний шанс! Подписывайте сейчас, потом не будет.',
    ],
  ],
  [
    [
      'Here’s our real problem;Here’s our real problem. Can you fix this?;That’s a big one. What’s it worth to you?;Thanks for telling me. Yes, let’s fix it.;Let me check before I promise.|Vårt riktiga problem;Det här är vårt riktiga problem. Kan ni lösa det?;Det är inte litet. Vad är det värt för er?;Tack för att du berättar. Ja, det löser vi.;Jag kollar innan jag lovar.|Наша главная беда;Вот в чём наша настоящая проблема. Решите её?;Серьёзная. А сколько для вас стоит решение?;Спасибо, что сказали. Да, решим.;Проверю, прежде чем обещать.',
      'My boss is watching;My boss is watching this one. It has to go well.;Then let’s invite your boss.;I’ll make sure you look good.;Let’s take it step by step.|Chefen håller koll;Min chef håller koll på det här. Det måste gå bra.;Då bjuder vi in chefen.;Jag ser till att du får beröm.;Vi tar det steg för steg.|Начальник следит;За этим следит мой начальник. Всё должно пройти гладко.;Так давайте его и позовём.;Сделаю так, что вас похвалят.;Пойдём шаг за шагом.',
      'I’ll be honest;I’ll be honest. We like you, but one thing worries us.;Only one? Let’s hear it.;I’m glad you said it. Tell me more.;Okay. Let’s look at it calmly.|Jag ska vara ärlig;Jag ska vara ärlig. Vi gillar er, men en sak oroar oss.;Bara en? Låt höra.;Bra att du säger det. Berätta mer.;Okej. Vi tittar på det i lugn och ro.|Скажу честно;Скажу честно: вы нам нравитесь, но одно нас беспокоит.;Всего одно? Слушаю.;Хорошо, что сказали. Расскажите подробнее.;Ладно. Спокойно разберёмся.',
      'We’re in no hurry;We’re in no hurry. We can wait another year.;Then why are we here today?;No problem. What would make it worth it sooner?;Sure. Let’s stay in touch.|Vi har ingen brådska;Vi har ingen brådska. Vi kan vänta ett år till.;Varför sitter vi här i dag då?;Inga problem. Vad skulle få er att vilja börja tidigare?;Visst. Vi håller kontakten.|Нам не к спеху;Нам не к спеху. Можем подождать ещё год.;А зачем мы тогда сегодня встретились?;Ничего страшного. Ради чего стоило бы начать раньше?;Хорошо. Будем на связи.',
    ],
    [
      'Any hidden fees?;Is that the whole price, or are there hidden fees?;Everything is on page one.;That’s the whole price. No surprises.;I’ll write you a full list.|Några dolda avgifter?;Är det hela priset, eller finns det dolda avgifter?;Allt står på första sidan.;Det är hela priset. Inga överraskningar.;Jag skriver en komplett lista.|А скрытые платежи?;Это вся цена или есть скрытые платежи?;Всё на первой странице.;Это вся цена. Без сюрпризов.;Составлю вам полный список.',
      'Prove me wrong;I don’t think this pays off. Prove me wrong.;Challenge accepted.;Fair enough. Let’s count together.;Let me check the numbers first.|Bevisa att jag har fel;Jag tror inte att det lönar sig. Bevisa att jag har fel.;Utmaningen är antagen.;Rimligt. Vi räknar ihop.;Jag kollar siffrorna först.|Переубедите меня;По-моему, это не окупится. Переубедите меня.;Вызов принят.;Справедливо. Посчитаем вместе.;Сначала проверю цифры.',
      'Split the bill;Could we split the starting cost?;Then we split the savings too!;Sounds fair. Let’s share it.;Maybe a part of it.|Dela på notan;Kan vi dela på startkostnaden?;Då delar vi på vinsten också!;Låter rättvist. Vi delar.;Kanske en del av den.|Счёт пополам;Поделим расходы на запуск?;Тогда и экономию пополам!;Справедливо. Давайте поделим.;Может быть, часть.',
      'We have no budget;We have no budget for this.;Then who paid for the last one?;I hear you. What would free up some money?;Let’s look at a smaller start.|Vi har ingen budget;Vi har ingen budget för det här.;Vem betalade det förra då?;Jag förstår. Vad skulle kunna frigöra pengar?;Vi tittar på en mindre start.|У нас нет бюджета;У нас на это нет бюджета.;А кто платил за прошлое решение?;Понимаю. За счёт чего можно найти деньги?;Давайте начнём с меньшего.',
    ],
    [
      'Put it in writing;Sounds good. Can I have that in writing?;My word is good, but sure.;Of course. You’ll have it today.;I’ll check the wording first.|Skriv ner det;Låter bra. Kan jag få det skriftligt?;Mitt ord gäller, men visst.;Självklart. Du får det i dag.;Jag kollar formuleringen först.|Дайте письменно;Звучит хорошо. Можно это в письменном виде?;Моё слово крепкое, но хорошо.;Конечно. Сегодня же пришлю.;Сначала проверю формулировки.',
      'Surprise test;Let’s test it right now, with my messiest example.;That’s not fair, but fine.;Bring it on. Let’s see together.;Can we start with an easy one?|Överraskningstest;Vi testar nu direkt, med mitt stökigaste exempel.;Inte rättvist, men okej.;Kör! Vi ser ihop.;Kan vi börja med ett enkelt?|Внезапная проверка;Проверим прямо сейчас, на самом запутанном примере.;Нечестно, но ладно.;Давайте! Посмотрим вместе.;Может, начнём с простого?',
      'Let my team try;Let my team play with it for a day.;Only if they tell me what they think.;Great idea. I’ll help them start.;Two people first, then the rest.|Låt mitt team prova;Låt mitt team leka med det en dag.;Bara om de säger vad de tycker.;Bra idé. Jag hjälper dem i gång.;Två personer först, sen resten.|Пусть попробует команда;Дайте моей команде денёк с этим поиграть.;Только пусть скажут, что думают.;Отличная идея. Помогу им начать.;Сначала двое, потом остальные.',
      'Show me a bad review;Everyone shows the good ones. Show me your worst review.;Only if you show me yours.;Sure. Here’s what we learned from it.;I’ll have to look for one.|Visa ett dåligt omdöme;Alla visar de bra. Visa ert sämsta omdöme.;Bara om du visar ert.;Visst. Det här lärde vi oss av det.;Jag får leta upp ett.|Покажите плохой отзыв;Хорошие показывают все. Покажите самый плохой.;Только если и вы покажете свой.;Конечно. Вот чему он нас научил.;Придётся поискать.',
    ],
    [
      'Meet in the middle;Let’s meet in the middle: # a year.|Mötas på mitten;Vi möts på mitten: # om året.|Встретимся посередине;Давайте встретимся посередине: # в год.',
      'Take it or leave it;# a year. Take it or leave it.|Ta det eller låt bli;# om året. Ta det eller låt bli.|Да или нет;# в год. Да или нет.',
      'Bigger order, better price;If we order more, can we get # a year?|Mer för pengarna;Om vi beställer mer, kan vi få det för # om året?|Больше заказ — лучше цена;Закажем больше — отдадите за # в год?',
      'A rival offered less;Someone else offered us # a year.|En annan är billigare;En annan har erbjudit oss # om året.|Другие дают дешевле;Нам уже предложили за # в год.',
    ],
    [
      'Start Monday;If we sign today, can you start on Monday?|Börja på måndag;Om vi skriver på i dag, kan ni börja på måndag?|Начать в понедельник;Если подпишем сегодня, начнёте в понедельник?',
      'Let’s shake on it;Shall we shake on it right now?|Vi tar i hand;Ska vi ta i hand på det nu direkt?|По рукам прямо сейчас;Ударим по рукам прямо сейчас?',
      'Sleep on it;It looks right. I’ll sleep on it and sign if it still feels good.|Sova på saken;Det ser rätt ut. Jag sover på saken och skriver på om det fortfarande känns bra.|Утро вечера мудренее;Всё выглядит верно. Переспим с этой мыслью, и если не передумаем, подпишем.',
      'One more thing…;We’ll sign. Oh, just one more thing, for free?|En sak till …;Vi skriver på. Åh, bara en sak till, gratis?|И ещё кое-что…;Подпишем. Ах да, ещё одна мелочь, бесплатно?',
    ],
  ],
];
// Luck cards 52 to 55: name;line;push back;I hear you;play it safe. Cards 50 and 51 already have words.
const luckWords = [
  [
    'Spin the wheel;Let’s do something fun and see where it lands.;Is this a game to you?;Ha! Why not?;Careful, please.|Snurra hjulet;Nu gör vi något kul och ser var det landar.;Är det här en lek för dig?;Ha! Varför inte?;Försiktigt, tack.|Крутануть колесо;Давайте рискнём и посмотрим, что выпадет.;Для вас это игра?;Ха! Почему бы и нет?;Только осторожно.',
    'My lucky day;Can I ask one cheeky question?;You can ask.;Go on, I like cheeky.;It depends on the question.|Min turdag;Får jag ställa en lite fräck fråga?;Fråga kan du alltid.;Kör, jag gillar fräcka frågor.;Det beror på frågan.|Мой счастливый день;Можно один дерзкий вопрос?;Спросить можно.;Давайте, люблю дерзкие.;Смотря какой.',
    'Make a wish;I hope a happy customer calls right now.;That would be handy.;Let’s wait a minute, then.;I won’t hold my breath.|Önska dig något;Tänk om en nöjd kund ringde just nu.;Det vore ju praktiskt.;Då väntar vi en minut.;Jag räknar inte med det.|Загадать желание;Вот бы сейчас позвонил довольный клиент.;Было бы кстати.;Давайте подождём минутку.;Я бы не рассчитывала.',
    'Roll the dice;I’ll say something nobody dares to say.;This should be good.;Please do. I like brave people.;Think twice first.|Kasta tärning;Jag säger det som ingen annan vågar säga.;Det här blir intressant.;Gör det. Jag gillar modiga människor.;Tänk efter en gång till.|Бросить кости;Скажу то, что никто не решается сказать.;Это будет интересно.;Скажите. Люблю смелых.;Сначала подумайте дважды.',
  ],
  [
    'Toss a coin;Heads we go on, tails we go home?;I don’t leave deals to luck.;Ha! Toss it.;Let’s keep talking instead.|Singla slant;Krona så fortsätter vi, klave så går vi hem?;Jag lämnar inte affärer åt slumpen.;Ha! Singla.;Vi pratar hellre vidare.|Подбросить монетку;Орёл — продолжаем, решка — по домам?;Я не доверяю сделки случаю.;Ха! Бросайте.;Давайте лучше поговорим.',
    'Black cat;I have a funny feeling about this.;Feelings aren’t numbers.;Tell me about it.;Then let’s slow down.|Svart katt;Jag har en konstig känsla om det här.;Känslor är inga siffror.;Berätta om den.;Då saktar vi ner.|Чёрная кошка;Есть у меня странное предчувствие.;Предчувствие — не цифры.;Расскажите о нём.;Тогда не будем спешить.',
    'Knock on wood;Nothing has gone wrong so far. Knock on wood!;Why would it?;Ha! Let’s keep it that way.;Let’s double-check anyway.|Ta i trä;Inget har gått fel än. Ta i trä!;Varför skulle det?;Ha! Så ska det förbli.;Vi dubbelkollar ändå.|Постучать по дереву;Пока всё идёт хорошо. Постучим по дереву!;А что может случиться?;Ха! Пусть так и будет.;Всё же перепроверим.',
    'Open the box;I have a surprise for you.;I don’t like surprises.;Ooh, what is it?;Is it a good one?|Öppna lådan;Jag har en överraskning till dig.;Jag gillar inte överraskningar.;Åh, vad är det?;Är det en bra en?|Открыть коробку;У меня для вас сюрприз.;Не люблю сюрпризы.;О, какой?;А он хороший?',
  ],
];
// What the luck card turned into: good;bad
const luckEnds = [
  [
    'The boss loves the idea!;The boss asks a scary question.|Chefen älskar idén!;Chefen ställer en läskig fråga.|Начальник в восторге!;Начальник задал страшный вопрос.',
    'It was easy to fix. What a relief!;Fixing it means extra work for Alex.|Det var lätt att lösa. Vilken lättnad!;Det blir extrajobb för Alex.|Всё решилось легко. Какое облегчение!;Теперь у Алекса лишняя работа.',
    'Everybody laughs and relaxes.;The fire alarm goes off.|Alla skrattar och slappnar av.;Brandlarmet går.|Все смеются и расслабляются.;Сработала пожарная тревога.',
    'Maya laughs and tells you everything.;Oops. You said too much.|Maya skrattar och berättar allt.;Hoppsan. Du sa för mycket.|Майя смеётся и всё рассказывает.;Ой. Вы сболтнули лишнего.',
    'A happy customer really calls!;The phone rings. It’s an angry customer.|En nöjd kund ringer på riktigt!;Telefonen ringer. Det är en arg kund.|Позвонил довольный клиент!;Телефон звонит. Это недовольный клиент.',
    'Maya loves your honesty!;Ouch. That came out wrong.|Maya älskar din ärlighet!;Aj. Det där lät fel.|Майя в восторге от вашей честности!;Ой. Прозвучало не очень.',
  ],
  [
    'It works even better than you hoped!;The test takes Alex all night.|Det fungerar ännu bättre än du hoppades!;Testet tar hela natten för Alex.|Работает даже лучше, чем вы надеялись!;Алекс возится с проверкой всю ночь.',
    'The date suits everyone.;Nobody can agree on a date.|Datumet passar alla.;Ingen kan enas om ett datum.|Дата подошла всем.;О дате так и не договорились.',
    'Heads! You both laugh.;Tails. Your boss saw that.|Krona! Ni skrattar båda.;Klave. Chefen såg det där.|Орёл! Вы оба смеётесь.;Решка. И это видел начальник.',
    'The cat purrs. All is well.;The cat hisses. Alex looks hurt.|Katten spinner. Allt är bra.;Katten fräser. Alex ser sårad ut.|Кошка мурлычет. Всё хорошо.;Кошка шипит. Алекс обиделся.',
    'Your luck holds, and Alex tells you a secret.;You jinxed it. And you said too much.|Turen håller i sig, och Alex avslöjar en hemlighet.;Där försvann turen. Och du sa för mycket.|Удача с вами: Алекс проговорился.;Сглазили. И сами сболтнули лишнего.',
    'It’s cake! Everyone loves cake.;It’s last year’s unpaid bill.|Det är tårta! Alla älskar tårta.;Det är förra årets obetalda räkning.|Это торт! Торты любят все.;Это прошлогодний неоплаченный счёт.',
  ],
];
const momentName = (k) =>
  t(
    {
      open: 'as your first move|som ditt första drag|первым ходом',
      need: 'after a question or a need|efter en fråga eller ett behov|после вопроса о нуждах',
      value: 'after talk of savings|efter prat om nyttan|после разговора о выгоде',
      test: 'after proof or a check|efter bevis eller en kontroll|после фактов или проверки',
      price: 'right after a price|direkt efter ett pris|сразу после цены',
      asked: 'if you asked first|om du har frågat först|если вы уже спрашивали',
      valued: 'once the benefit is clear|när nyttan är tydlig|когда выгода уже ясна',
      proven: 'once there is proof|när det finns bevis|когда уже есть факты',
      unproven: 'as the first proof|som första bevis|как первое доказательство',
      noprice: 'before any price|innan något pris nämnts|пока цену не называли',
      firstprice: 'as your first price|som ditt första pris|как ваша первая цена',
      both: 'when both have named a price|när båda har nämnt ett pris|когда оба назвали цену',
      worried: 'when they’re worried|när motparten är orolig|когда собеседник тревожится',
      nervous: 'when you’re worried|när du är orolig|когда вам тревожно',
      calm: 'when both are calm|när båda är lugna|когда оба спокойны',
      early: 'early in the talk|tidigt i samtalet|в начале разговора',
      late: 'later in the talk|senare i samtalet|ближе к концу',
      ready: 'after proof and price|efter bevis och pris|после фактов и цены',
      high: 'near full price|nära fullt pris|почти за полную цену',
    }[k],
  );
const fxWords = (i, x) =>
  [
    ['trust', trustOf(1 - i)],
    ['mine', riskName(i)],
    ['other', riskName(1 - i)],
  ]
    .filter(([k]) => x[k])
    .map(([k, n]) => n + ' ' + plus(x[k]))
    .concat(
      x.clues ? t('two clues|två ledtrådar|две подсказки') : [],
      x.proof ? t('counts as proof|räknas som bevis|считается фактом') : [],
      x.give ? t('they get a clue about you|motparten får en ledtråd|о вас узнают лишнее') : [],
    )
    .join(', ');
// The rule line is made from the numbers in cards.js, so it can never say something else.
function cardRule(s, i, id) {
  const x = ruleOf(i, id);
  const out = [];
  if (!s.cards || !x) {
    return '';
  }
  if (x.luck) {
    const c = luckChance(s, i, id);
    out.push(
      '<span class="odds"><b class="improve">☀ ' +
        c +
        '%</b> ' +
        fxWords(i, x.luck[1]) +
        '</span><span class="odds"><b class="worsen">☁ ' +
        (100 - c) +
        '%</b> ' +
        fxWords(i, x.luck[2]) +
        '</span>',
    );
  }
  if (x.when) {
    out.push(t('Best|Bäst|Лучше всего') + ' ' + momentName(x.when) + '.');
  }
  if (x.later) {
    out.push(
      '<b class="worsen">' +
        t('Next turn|Nästa drag|Следующий ход') +
        ': ' +
        fxWords(i, x.later) +
        '.</b>',
    );
  }
  if (isTrick(i, id)) {
    out.push(
      t(
        'A trick: −' +
          TRICK_COST +
          ' points if you sign.|Ett trick: −' +
          TRICK_COST +
          ' poäng om ni skriver på.|Уловка: −' +
          TRICK_COST +
          ' очков при подписании.',
      ),
    );
  }
  if (x.weak) {
    out.push(t('Doesn’t count as proof.|Räknas inte som bevis.|Не считается фактом.'));
  }
  if (x.give) {
    out.push(
      t(
        'They learn something about you.|Motparten får veta något om dig.|О вас тоже кое-что узнают.',
      ),
    );
  }
  if (x.peek) {
    out.push(
      t('Shows you one of their cards.|Visar ett av motpartens kort.|Покажет одну из чужих карт.'),
    );
  }
  if (x.clue != null) {
    out.push(t('Looks for|Letar efter|Ищет') + ': ' + clueName(i, x.clue) + '.');
  }
  if (!out.length) {
    out.push(t('Works at any time.|Funkar när som helst.|Работает в любой момент.'));
  }
  return '<div class="cardRule">' + out.join(' ') + '</div>';
}
const clueName = (i, n) =>
  list(
    (i ? 'their lowest price' : 'their top price') +
      ';their wish;how much risk they can take;their bonus date|' +
      (i ? 'lägsta priset' : 'högsta priset') +
      ';önskemålet;hur mycket risk de tål;bonusdatumet|' +
      (i ? 'нижнюю цену' : 'верхнюю цену') +
      ';желание;предел риска;срок бонуса',
  )[n];
const luckLine = (i, id, won) =>
  id >= 50 && id < 56
    ? t(luckEnds[i][id - 50]).split(';')[won ? 0 : 1]
    : won
      ? t('It worked!|Det funkade!|Сработало!')
      : t('Bad luck this time.|Otur den här gången.|На этот раз не повезло.');
// The spoken rows join the other card lines, without the name in front.
for (const i of [0, 1]) {
  const row = (x) =>
    x
      .split('|')
      .map((q) => q.split(';').slice(1).join(';'))
      .join('|');
  for (const j of [0, 1, 2]) {
    newWords[i][j].forEach((x, n) => {
      exchanges[i][10 * j + 6 + n] = row(x);
    });
  }
  luckWords[i].forEach((x, n) => {
    exchanges[i][52 + n] = row(x);
  });
}
