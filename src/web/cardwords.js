// The words on every card, by side (seller, buyer) and card number. The numbers and effects of
// the same cards are in src/engine/card-rules.ts.
//   line       what the player says. # stands for the price
//   replies    what the other player can answer: push back, I hear you, play it safe.
//              Price and Sign cards share their replies, in dialogue.js
//   good, bad  how a luck card turned out
// Lines and replies must fit together, also in replays.
const cardWords = [
  {
    // Ask
    0: {
      name: 'What would it take?|Vad krävs?|Что убедит?',
      line: 'What would convince your team?|Vad skulle övertyga ditt team?|Что убедит вашу команду?',
      replies: [
        'Show us it works outside the test.|Visa att det fungerar utanför testet.|Покажите, что это работает и вне теста.',
        'We need to see the same result twice.|Vi vill se samma resultat två gånger.|Нам нужно повторить результат.',
        'One good test won’t convince everyone.|Ett bra test räcker inte för alla.|Одного теста мало.',
      ],
    },
    1: {
      name: 'Where does it hurt?|Var skaver det?|Где болит?',
      line: 'Where does it go wrong today?|Var går det fel i dag?|Где сейчас возникают проблемы?',
      replies: [
        'You saw our numbers. Can you beat them?|Ni har sett siffrorna. Kan ni slå dem?|Вы видели наши цифры. Сможете лучше?',
        'We keep fixing the same mistakes.|Vi tappar tid på samma fel.|Каждый раз теряем время на одних и тех же ошибках.',
        'I’d rather show you one real example.|Jag visar hellre ett riktigt exempel.|Лучше покажу на примере.',
      ],
    },
    2: {
      name: 'How much can you spend?|Hur mycket kan ni lägga?|Какой у вас бюджет?',
      line: 'How much can you spend?|Hur mycket kan ni lägga?|На какую сумму вы рассчитываете?',
      replies: [
        'What’s the best price you can give us?|Vilket är ert bästa pris?|А какую скидку вы готовы дать?',
        'We have a limit, but I need to check it.|Vi har en gräns. Jag måste kolla den.|У нас есть лимит, я уточню сумму.',
        'I’m keeping that number to myself for now.|Den siffran behåller jag för mig själv än så länge.|Пока не готова назвать сумму.',
      ],
    },
    3: {
      name: 'Who says yes?|Vem säger ja?|Кто решает?',
      line: 'Who else needs to say yes?|Vem mer behöver säga ja?|Кто ещё должен дать добро?',
      replies: [
        'Our director will want proof.|Vår chef vill se bevis.|Директор захочет увидеть доказательства.',
        'The team that pays the bills.|De som betalar fakturorna.|Наш финансовый отдел.',
        'I need to ask the team first.|Jag måste fråga teamet först.|Сначала надо спросить команду.',
      ],
    },
    4: {
      name: 'Discount first|Rabatt direkt|Сразу скидка',
      line: 'Would a lower price help?|Skulle ett lägre pris hjälpa?|Скидка поможет?',
      replies: [
        'Yes. How far can you go?|Ja. Hur lågt kan ni gå?|Да. Сколько готовы уступить?',
        'It would, if the results hold up.|Ja, om resultaten håller.|Да, если результат повторится.',
        'The price isn’t my only worry.|En rabatt löser inte allt.|Одна скидка дело не спасёт.',
      ],
    },
    5: {
      name: 'What if we’re late?|Om vi blir sena?|А если опоздаем?',
      line: 'What happens if we start late?|Vad händer om vi börjar sent?|Что будет, если мы опоздаем?',
      replies: [
        'We’ll have to look elsewhere.|Då får vi leta vidare.|Придётся искать другого поставщика.',
        'We’ll have to keep the old setup longer.|Då får vi behålla det gamla längre.|Ещё какое-то время будем работать по-старому.',
        'We can’t risk a gap between the two.|Vi kan inte stå utan en lösning.|Нельзя остаться без замены.',
      ],
    },
    6: {
      name: 'What if you do nothing?|Om ni inte gör något?|А если ничего не менять?',
      line: 'What happens if you change nothing?|Vad händer om ni inte ändrar något?|Что будет, если оставить всё как есть?',
      replies: [
        'We’ve managed so far.|Det har gått bra hittills.|До сих пор справлялись.',
        'Then we’ll have the same mess next year.|Då har vi samma röra nästa år.|Через год будет та же неразбериха.',
        'I’d have to think about that.|Det måste jag fundera på.|Надо подумать.',
      ],
    },
    7: {
      name: 'Stay silent|Var tyst|Помолчать',
      line: '… (Alex smiles and waits.)|… (Alex ler och väntar.)|… (Алекс улыбается и ждёт.)',
      replies: [
        'Are you going to say something?|Tänker du säga något?|Вы что-нибудь скажете?',
        'Okay, I’ll tell you what really bothers us.|Okej, jag berättar vad som stör oss på riktigt.|Ладно, скажу, что нас на самом деле беспокоит.',
        'Quiet, aren’t we?|Tyst det blev.|Что-то тихо стало.',
      ],
    },
    8: {
      name: 'I’ll go first|Jag börjar|Начну с себя',
      line: 'I’ll be open with you first. Then you tell me what matters.|Jag är öppen först. Sen berättar du vad som är viktigt.|Сначала честно скажу о себе. А потом вы о главном для вас.',
      replies: [
        'Nice. So what are you hiding?|Snyggt. Vad är det du döljer?|Красиво. А что скрываете?',
        'Thank you. I’ll be open too.|Tack. Då är jag också öppen.|Спасибо. Тогда и я начистоту.',
        'I’ll tell you a little.|Jag kan berätta lite.|Немного расскажу.',
      ],
    },
    9: {
      name: 'So you’re ready to buy?|Så ni är redo att köpa?|Значит, берёте?',
      line: 'So you’re ready to buy, right?|Så ni är redo att köpa, eller hur?|Значит, вы готовы купить, верно?',
      replies: [
        'I never said that.|Det har jag aldrig sagt.|Я такого не говорила.',
        'We’re interested. Slow down a little.|Vi är intresserade. Men ta det lite lugnt.|Нам интересно. Только не торопите.',
        'Not so fast.|Inte så fort.|Не так быстро.',
      ],
    },
    // Benefit
    10: {
      name: 'What you’d win|Det här vinner ni|Что вы выиграете',
      line: savingsLine,
      replies: [
        'Show me how you got that number.|Visa hur du räknade.|Покажите, откуда эта цифра.',
        'That sounds promising.|Det låter lovande.|Звучит неплохо.',
        'That’s still a guess.|Det är ännu en gissning.|Пока это только прогноз.',
      ],
    },
    11: {
      name: 'The cost of waiting|Vad väntan kostar|Цена ожидания',
      line: 'What would it cost to wait three months?|Vad kostar det att vänta tre månader?|А если подождать три месяца, сколько потеряете?',
      replies: [
        'Rushing could cost us more.|Det kan bli dyrare att stressa.|Спешка может обойтись дороже.',
        'We’d lose three months of savings.|Vi missar tre månaders besparingar.|Не сэкономим за эти три месяца.',
        'We haven’t worked that out yet.|Det har vi inte räknat på än.|Пока не считали.',
      ],
    },
    12: {
      name: 'Worth it?|Är det värt det?|Стоит того?',
      line: 'If it pays for itself this year, is the price fair?|Är priset rimligt om det lönar sig i år?|Если за год всё окупится, цена подойдёт?',
      replies: [
        'Only if that includes every cost.|Bara om alla kostnader räknas med.|Только если вы учли все расходы.',
        'Yes, if you can prove it.|Ja, om ni kan visa det.|Да, если докажете.',
        'We still have a spending limit.|Vi har ändå ett tak.|У нас всё равно есть лимит.',
      ],
    },
    13: {
      name: 'Count the hours|Räkna timmar|Посчитать часы',
      line: 'How many hours could your team save?|Hur många timmar kan ni spara?|Сколько часов вы сэкономите?',
      replies: [
        'How many did your test save?|Hur många sparade ni i testet?|А сколько сэкономили на тесте?',
        'We could time one job and see.|Vi kan ta tid på ett jobb.|Давайте замерим на одной задаче.',
        'I don’t want to guess.|Jag vill inte gissa.|Не хочу гадать.',
      ],
    },
    14: {
      name: 'Count every cost|Räkna med allt|Учесть все расходы',
      line: 'Let’s take the setup cost out of the savings.|Vi drar av startkostnaden.|Вычтем из экономии расходы на запуск.',
      replies: [
        'Count training too.|Räkna med utbildning också.|И обучение тоже.',
        'Good, that’s what we’d really save.|Bra, då ser vi vad vi sparar.|Так увидим реальную экономию.',
        'We need the setup bill first.|Vi behöver veta vad starten kostar först.|Сначала нужна смета.',
      ],
    },
    15: {
      name: 'Your key number|Din viktigaste siffra|Ваша главная цифра',
      line: 'Which number matters most to you?|Vilken siffra betyder mest?|Какая цифра для вас главная?',
      replies: [
        'The money left after all fees.|Pengarna som blir kvar efter alla avgifter.|Сколько останется после всех выплат.',
        goalLine,
        'One number won’t tell us enough.|En siffra räcker inte.|Одной цифры мало.',
      ],
    },
    16: {
      name: 'Picture your Monday|Tänk dig måndag|Представьте понедельник',
      line: 'Picture Monday morning, and this just works. What would you do with the time?|Tänk dig måndag morgon, och allt bara fungerar. Vad gör du med tiden?|Представьте: утро понедельника, и всё просто работает. Куда денете свободное время?',
      replies: [
        'Mondays never just work.|Måndagar bara fungerar aldrig.|По понедельникам ничего не работает.',
        'Honestly? I’d finally drink my coffee hot.|Ärligt? Jag skulle äntligen dricka kaffet varmt.|Честно? Наконец выпью кофе горячим.',
        'Nice picture. Will it be true?|Fin bild. Blir det så på riktigt?|Красиво. А так и будет?',
      ],
    },
    17: {
      name: 'Bold promise|Modigt löfte|Смелое обещание',
      line: 'You’ll see the difference in the first week. I promise.|Ni märker skillnaden redan första veckan. Jag lovar.|Разницу заметите уже в первую неделю. Обещаю.',
      replies: [
        'And if we don’t?|Och om vi inte gör det?|А если нет?',
        'Now that’s what I like to hear!|Så ska det låta!|Вот это я понимаю!',
        'That’s a big promise.|Det är ett stort löfte.|Громкое обещание.',
      ],
    },
    18: {
      name: 'Small win first|En liten vinst först|Сначала малое',
      line: 'Let’s fix one small thing first. You’ll see it work.|Vi fixar en liten sak först. Då ser ni att det fungerar.|Давайте сначала исправим одну мелочь. Увидите, что это работает.',
      replies: [
        'Small things don’t pay the bills.|Småsaker betalar inga räkningar.|На мелочах далеко не уедешь.',
        'I like that. Start with the worst one.|Det gillar jag. Börja med den värsta.|Мне нравится. Начните с самой больной.',
        'One thing. Then we’ll see.|En sak. Sen får vi se.|Одну вещь. А там посмотрим.',
      ],
    },
    19: {
      name: 'Everyone’s buying it|Alla köper det|Все уже берут',
      line: 'Everyone in your business is buying this now.|Alla i er bransch köper det här nu.|Сейчас это берут все в вашей отрасли.',
      replies: [
        'Everyone? Give me three names.|Alla? Säg tre namn.|Все? Назовите троих.',
        'Really? We don’t want to be last.|Jaså? Vi vill inte bli sist.|Правда? Не хотелось бы оказаться последними.',
        'We’re not everyone.|Vi är inte alla.|Мы — не все.',
      ],
    },
    // Proof
    20: {
      name: 'Show the result|Visa resultatet|Показать результат',
      line: proofLine,
      replies: [
        'Can we repeat that with our team?|Kan vi upprepa det med vårt team?|А наша команда сможет это повторить?',
        'That’s the kind of proof we need.|Sådana bevis behöver vi.|Вот такие доказательства нам нужны.',
        'One test might be lucky.|Ett test kan vara en lyckträff.|Может, просто повезло.',
      ],
    },
    21: {
      name: 'You pick the test|Ni väljer testet|Тест выбираете вы',
      line: 'Pick a target. Can we try it on your own numbers?|Välj ett mål. Ska vi testa med era siffror?|Выберите цель. Проверим на ваших данных?',
      replies: [
        'Use our toughest week.|Ta vår tuffaste vecka.|Возьмите нашу самую сложную неделю.',
        'Yes, let’s pick a test together.|Ja, vi väljer ett test ihop.|Да, давайте составим тест вместе.',
        'Only with names removed.|Bara utan namn.|Только без личных данных.',
      ],
    },
    22: {
      name: 'Check your records|Kolla era siffror|Сверить записи',
      line: 'Can we check the test against your records?|Vi jämför testet med era siffror.|Сверим результаты с вашими записями.',
      replies: [
        'Include the days it went wrong.|Ta med dåliga dagar också.|Возьмём и неудачные дни.',
        'Yes, we’ll bring our numbers.|Ja, vi tar med siffrorna.|Да, принесём наши цифры.',
        'Let’s check a small sample first.|Vi börjar med ett litet urval.|Начнём с небольшой выборки.',
      ],
    },
    23: {
      name: 'Show the test|Visa testet|Показать тест',
      line: 'I can show you exactly what we tested.|Jag kan visa precis vad vi testade.|Покажу, что именно мы проверяли.',
      replies: [
        'Show me what failed too.|Visa felen också.|И ошибки тоже покажите.',
        'I’d like to see that.|Det vill jag gärna se.|Хочу посмотреть.',
        'Leave out any customer names.|Ta bort alla kundnamn.|Только уберите имена клиентов.',
      ],
    },
    24: {
      name: 'Ask a customer|Fråga en kund|Спросить клиента',
      line: 'Want to talk to a team that already switched?|Vill du prata med ett team som redan bytt?|Хотите поговорить с теми, кто уже перешёл?',
      replies: [
        'Pick one that had a rocky start.|Ta ett som hade en tuff start.|Выберите тех, у кого были трудности.',
        'Yes, let’s set up a call.|Ja, vi bokar ett samtal.|Да, давайте созвонимся.',
        'Only if their work is like ours.|Bara om de jobbar som vi.|Только если они работают как мы.',
      ],
    },
    25: {
      name: 'Try it live|Testa direkt|Проверить сейчас',
      line: 'Give me a tricky example. Let’s try it right now.|Ge mig ett svårt exempel så testar vi nu.|Дайте сложный пример. Проверим прямо сейчас.',
      replies: [
        'Try our worst day.|Ta vår värsta dag.|Возьмём наш худший день.',
        'Sure, let’s watch it together.|Ja, vi tittar ihop.|Давайте посмотрим вместе.',
        'Let’s use made-up names first.|Vi börjar med påhittade namn.|Сначала заменим имена.',
      ],
    },
    26: {
      name: 'Bring the expert|Ta med experten|Позвать эксперта',
      line: 'I’ll bring the person who built it. Ask them anything.|Jag tar med den som byggde det. Fråga vad ni vill.|Приведу того, кто это создал. Спрашивайте что угодно.',
      replies: [
        'Good. I have a long list.|Bra. Jag har en lång lista.|Отлично. Список у меня длинный.',
        'That would make me feel much better.|Då skulle jag känna mig mycket lugnare.|Мне бы стало намного спокойнее.',
        'Let’s keep it to half an hour.|Vi håller det till en halvtimme.|Давайте уложимся в полчаса.',
      ],
    },
    27: {
      name: 'Live demo|Visa live|Показать вживую',
      line: 'Let me show you right now. Live. No safety net.|Jag visar er nu direkt. Live. Utan skyddsnät.|Покажу прямо сейчас. Вживую и без подготовки.',
      replies: [
        'Go on, then. Impress me.|Kör då. Imponera på mig.|Ну давайте, удивите.',
        'Oh, this will be fun!|Åh, det här blir kul!|О, это будет интересно!',
        'Fine, but just the basics.|Okej, men bara grunderna.|Хорошо, но только основное.',
      ],
    },
    28: {
      name: 'Show what failed|Visa det som gick fel|Показать ошибки',
      line: 'Here’s what went wrong in our test, and how we fixed it.|Det här gick fel i testet, och så här löste vi det.|Вот что пошло не так на тесте и как мы это исправили.',
      replies: [
        'So it does break!|Så det går sönder!|Значит, всё-таки ломается!',
        'Thank you. Nobody ever shows me that.|Tack. Det visar ingen annars.|Спасибо. Обычно такое не показывают.',
        'Could it happen to us?|Kan det hända oss?|А у нас так может случиться?',
      ],
    },
    29: {
      name: 'Trust me|Lita på mig|Поверьте мне',
      line: 'Trust me, it works.|Lita på mig, det funkar.|Поверьте мне, это работает.',
      replies: [
        'That’s not proof.|Det är inget bevis.|Это не доказательство.',
        'I’d like to. But show me something.|Gärna. Men visa mig något.|Хотелось бы. Но покажите хоть что-нибудь.',
        'I need more than that.|Jag behöver mer än så.|Этого мало.',
      ],
    },
    // Price
    30: {
      name: 'How about this?|Vad sägs om det här?|Как насчёт такого?',
      line: 'How about # a year?|Vad sägs om # om året?|Как насчёт # в год?',
    },
    31: {
      name: 'I can offer|Jag kan erbjuda|Могу предложить',
      line: 'I can offer # a year.|Jag kan erbjuda # om året.|Могу предложить # в год.',
    },
    32: {
      name: 'My best price|Mitt bästa pris|Моя лучшая цена',
      line: 'My best price is # a year.|Mitt bästa pris är # om året.|Моя лучшая цена — # в год.',
    },
    33: {
      name: 'Trial counts|Testet räknas av|Зачесть тест',
      line: 'I’ll count the trial toward # a year.|Jag räknar in testet i priset på # om året.|Зачту стоимость теста в счёт # в год.',
    },
    34: {
      name: 'Same job, new price|Samma jobb, nytt pris|Та же работа, новая цена',
      line: 'For the same work, I can do # a year.|För samma jobb kan jag ta # om året.|За тот же объём могу предложить # в год.',
    },
    35: {
      name: 'Share the work|Dela på jobbet|Разделить работу',
      line: 'If we share the work, how about # a year?|Om vi delar på jobbet, vad sägs om # om året?|Если разделим работу, как насчёт # в год?',
    },
    36: {
      name: 'Three packages|Tre paket|Три пакета',
      line: 'We have small, medium and large. Medium is # a year.|Vi har litet, mellan och stort. Mellan kostar # om året.|Есть малый, средний и большой. Средний — # в год.',
    },
    37: {
      name: 'Final offer|Sista budet|Последнее слово',
      line: 'This is my final offer: # a year.|Det här är mitt sista bud: # om året.|Это моё последнее предложение: # в год.',
    },
    38: {
      name: 'If you, then I|Om du, så jag|Вы мне, я вам',
      line: 'If you help me with the terms, I can do # a year.|Om du möter mig på villkoren kan jag göra det för # om året.|Пойдёте навстречу по условиям — сделаю за # в год.',
    },
    39: {
      name: 'Price goes up Friday|Dyrare på fredag|В пятницу дороже',
      line: 'It’s # a year today. On Friday the price goes up.|I dag kostar det # om året. På fredag höjs priset.|Сегодня это # в год. В пятницу цена вырастет.',
    },
    // Sign
    40: {
      name: 'Sign at this price|Skriv på för det priset|Подписать по этой цене',
      line: 'Can we sign for # a year?|Kan vi skriva på för # per år?|Подпишем за # в год?',
    },
    41: {
      name: 'Anything left?|Återstår något?|Что-то осталось?',
      line: 'Anything left to fix before we sign?|Återstår något före underskriften?|Что ещё нужно решить до подписания?',
    },
    42: {
      name: 'Sign today?|Skriva på i dag?|Подпишем сегодня?',
      line: 'Can we sign today?|Kan vi skriva på i dag?|Подпишем сегодня?',
    },
    43: {
      name: 'Shall we go?|Ska vi köra?|По рукам?',
      line: 'Shall we go for it?|Ska vi köra?|Ну что, по рукам?',
    },
    44: {
      name: 'Set the date|Boka starten|Выбрать дату',
      line: 'Shall we sign and set a start date?|Ska vi skriva på och boka starten?|Подпишем и выберем дату запуска?',
    },
    45: {
      name: 'Last check|Sista kollen|Последняя проверка',
      line: 'Is this the deal we’re signing?|Är det här avtalet vi skriver på?|Это окончательный вариант договора?',
    },
    46: {
      name: 'Sum it up|Summera|Подвести итог',
      line: 'You know what you get, you’ve seen it work, and you know the price. Shall we sign?|Ni vet vad ni får, ni har sett att det fungerar och ni vet priset. Ska vi skriva på?|Вы знаете, что получите, видели, как это работает, и знаете цену. Подписываем?',
    },
    47: {
      name: 'Small yes first|Ett litet ja först|Маленькое «да»',
      line: 'Can we agree on just the start date? The rest is easy after that.|Kan vi bestämma bara startdatumet? Resten är enkelt sen.|Договоримся хотя бы о дате начала? Остальное уже просто.',
    },
    48: {
      name: 'Take your time|Ta den tid du behöver|Не торопитесь',
      line: 'Here’s the contract. Read it in peace, and sign when it feels right.|Här är avtalet. Läs i lugn och ro och skriv på när det känns rätt.|Вот договор. Спокойно прочитайте и подпишите, когда будете уверены.',
    },
    49: {
      name: 'Last chance!|Sista chansen!|Последний шанс!',
      line: 'Last chance! Sign now or it’s gone.|Sista chansen! Skriv på nu, annars är det borta.|Последний шанс! Подписывайте сейчас, потом не будет.',
    },
    // Luck cards
    50: {
      name: 'Call the boss|Ring chefen|Позвать начальника',
      line: 'I can get my boss to help us fix this.|Jag kan be min chef hjälpa oss.|Могу попросить помощи у своего начальника.',
      replies: [
        'Will your boss put that in writing?|Kan chefen lova det skriftligt?|Он готов дать гарантию письменно?',
        'Good, let’s get them on the call.|Bra, vi ringer ihop.|Хорошо, давайте созвонимся.',
        'We’ll need a backup too.|Vi behöver en reservplan också.|Нам нужен и запасной план.',
      ],
      good: 'The boss loves the idea!|Chefen älskar idén!|Начальник в восторге!',
      bad: 'The boss asks a scary question.|Chefen ställer en läskig fråga.|Начальник задал страшный вопрос.',
    },
    51: {
      name: 'Biggest worry first|Största oron först|Сначала главное',
      line: 'Let’s check your biggest worry first.|Vi börjar med det som oroar dig mest.|Начнём с того, что вас больше всего волнует.',
      replies: [
        'Prove the price is worth it.|Visa att det är värt priset.|Докажите, что это стоит своих денег.',
        'I’m worried about the first week.|Jag oroar mig för första veckan.|Меня беспокоит первая неделя.',
        'I don’t want to rush the switch.|Jag vill inte stressa fram bytet.|Не хочу торопиться с переходом.',
      ],
      good: 'It was easy to fix. What a relief!|Det var lätt att lösa. Vilken lättnad!|Всё решилось легко. Какое облегчение!',
      bad: 'Fixing it means extra work for Alex.|Det blir extrajobb för Alex.|Теперь у Алекса лишняя работа.',
    },
    52: {
      name: 'Spin the wheel|Snurra hjulet|Крутануть колесо',
      line: 'Let’s do something fun and see where it lands.|Nu gör vi något kul och ser var det landar.|Давайте рискнём и посмотрим, что выпадет.',
      replies: [
        'Is this a game to you?|Är det här en lek för dig?|Для вас это игра?',
        'Ha! Why not?|Ha! Varför inte?|Ха! Почему бы и нет?',
        'Careful, please.|Försiktigt, tack.|Только осторожно.',
      ],
      good: 'Everybody laughs and relaxes.|Alla skrattar och slappnar av.|Все смеются и расслабляются.',
      bad: 'The fire alarm goes off.|Brandlarmet går.|Сработала пожарная тревога.',
    },
    53: {
      name: 'My lucky day|Min turdag|Мой счастливый день',
      line: 'Can I ask one cheeky question?|Får jag ställa en lite fräck fråga?|Можно один дерзкий вопрос?',
      replies: [
        'You can ask.|Fråga kan du alltid.|Спросить можно.',
        'Go on, I like cheeky.|Kör, jag gillar fräcka frågor.|Давайте, люблю дерзкие.',
        'It depends on the question.|Det beror på frågan.|Смотря какой.',
      ],
      good: 'Maya laughs and tells you everything.|Maya skrattar och berättar allt.|Майя смеётся и всё рассказывает.',
      bad: 'Oops. You said too much.|Hoppsan. Du sa för mycket.|Ой. Вы сболтнули лишнего.',
    },
    54: {
      name: 'Make a wish|Önska dig något|Загадать желание',
      line: 'I hope a happy customer calls right now.|Tänk om en nöjd kund ringde just nu.|Вот бы сейчас позвонил довольный клиент.',
      replies: [
        'That would be handy.|Det vore ju praktiskt.|Было бы кстати.',
        'Let’s wait a minute, then.|Då väntar vi en minut.|Давайте подождём минутку.',
        'I won’t hold my breath.|Jag räknar inte med det.|Я бы не рассчитывала.',
      ],
      good: 'A happy customer really calls!|En nöjd kund ringer på riktigt!|Позвонил довольный клиент!',
      bad: 'The phone rings. It’s an angry customer.|Telefonen ringer. Det är en arg kund.|Телефон звонит. Это недовольный клиент.',
    },
    55: {
      name: 'Roll the dice|Kasta tärning|Бросить кости',
      line: 'I’ll say something nobody dares to say.|Jag säger det som ingen annan vågar säga.|Скажу то, что никто не решается сказать.',
      replies: [
        'This should be good.|Det här blir intressant.|Это будет интересно.',
        'Please do. I like brave people.|Gör det. Jag gillar modiga människor.|Скажите. Люблю смелых.',
        'Think twice first.|Tänk efter en gång till.|Сначала подумайте дважды.',
      ],
      good: 'Maya loves your honesty!|Maya älskar din ärlighet!|Майя в восторге от вашей честности!',
      bad: 'Ouch. That came out wrong.|Aj. Det där lät fel.|Ой. Прозвучало не очень.',
    },
  },
  {
    // Needs
    0: {
      name: 'Can we really?|Kan vi verkligen det?|А точно получится?',
      line: goalLine,
      replies: [
        'Then let’s set a tougher goal.|Då siktar vi högre.|Давайте поставим цель посложнее.',
        'That’s the goal.|Vi gör det till vårt mål.|Возьмём это за цель.',
        'I’d rather test it again first.|Vi bör se vad som kan hindra oss.|Проверим, что может помешать.',
      ],
    },
    1: {
      name: 'What if it goes wrong?|Tänk om det går fel?|А если сломается?',
      line: 'What if the switch goes wrong?|Vad händer om bytet går fel?|Что, если при переходе что-то сломается?',
      replies: [
        'Let’s break it on purpose in a test.|Vi kan testa ett fel med flit.|Давайте специально устроим сбой на тесте.',
        'We can keep the old setup ready.|Vi kan ha det gamla i reserv.|Оставим старую систему под рукой.',
        'We can start with one small team.|Vi kan börja med en liten grupp.|Начнём с одной небольшой команды.',
      ],
    },
    2: {
      name: 'We need it soon|Vi har bråttom|Нам нужно скоро',
      line: 'We need an answer this week.|Vi behöver svar i veckan.|Ответ нужен на этой неделе.',
      replies: [
        'Then let’s decide today.|Då bestämmer vi i dag.|Тогда решим сегодня.',
        'Let’s aim for this week.|Vi siktar på den här veckan.|Постараемся на этой неделе.',
        'I need to check our calendar first.|Jag måste kolla kalendern först.|Для начала сверюсь с графиком.',
      ],
    },
    3: {
      name: 'Why money now?|Varför pengar nu?|Почему о деньгах?',
      line: 'Can I ask why the price matters now?|Får jag fråga varför priset är viktigt just nu?|А почему цена важна именно сейчас?',
      replies: [
        'We both need to know if this is worth our time.|Vi måste veta om det är värt tiden.|Нам обоим важно не потратить время зря.',
        'I don’t want to offer something you can’t buy.|Jag vill ge ett bud som passar er.|Хочу предложить то, что вам по карману.',
        'We can leave money for later.|Vi kan ta pengarna senare.|Можем обсудить деньги позже.',
      ],
    },
    4: {
      name: 'Why now?|Varför nu?|Почему сейчас?',
      line: 'Why decide now?|Varför bestämma nu?|Зачем решать сейчас?',
      replies: [
        'Waiting costs money too.|Att vänta kostar också.|Ожидание тоже стоит денег.',
        'We want to save you a place.|Vi vill hålla en plats åt er.|Хотим оставить вам место в графике.',
        'We can wait until you’re sure.|Vi kan vänta tills ni är säkra.|Можем подождать, пока вы решите.',
      ],
    },
    5: {
      name: 'Who can start?|Vem kan börja?|Кто начнёт?',
      line: 'Who could start next month?|Vem kan börja nästa månad?|Кто сможет начать в следующем месяце?',
      replies: [
        'Could your team start with us?|Kan ert team börja med oss?|А ваша команда готова начать с нами?',
        'I’ll check who’s free next month.|Jag kollar vilka som är lediga då.|Проверю, кто будет свободен.',
        'I can’t promise a start date yet.|Jag kan inte lova ett datum än.|Пока не обещаю точную дату.',
      ],
    },
    6: {
      name: 'Here’s our real problem|Vårt riktiga problem|Наша главная беда',
      line: 'Here’s our real problem. Can you fix this?|Det här är vårt riktiga problem. Kan ni lösa det?|Вот в чём наша настоящая проблема. Решите её?',
      replies: [
        'That’s a big one. What’s it worth to you?|Det är inte litet. Vad är det värt för er?|Серьёзная. А сколько для вас стоит решение?',
        'Thanks for telling me. Yes, let’s fix it.|Tack för att du berättar. Ja, det löser vi.|Спасибо, что сказали. Да, решим.',
        'Let me check before I promise.|Jag kollar innan jag lovar.|Проверю, прежде чем обещать.',
      ],
    },
    7: {
      name: 'My boss is watching|Chefen håller koll|Начальник следит',
      line: 'My boss is watching this one. It has to go well.|Min chef håller koll på det här. Det måste gå bra.|За этим следит мой начальник. Всё должно пройти гладко.',
      replies: [
        'Then let’s invite your boss.|Då bjuder vi in chefen.|Так давайте его и позовём.',
        'I’ll make sure you look good.|Jag ser till att du får beröm.|Сделаю так, что вас похвалят.',
        'Let’s take it step by step.|Vi tar det steg för steg.|Пойдём шаг за шагом.',
      ],
    },
    8: {
      name: 'I’ll be honest|Jag ska vara ärlig|Скажу честно',
      line: 'I’ll be honest. We like you, but one thing worries us.|Jag ska vara ärlig. Vi gillar er, men en sak oroar oss.|Скажу честно: вы нам нравитесь, но одно нас беспокоит.',
      replies: [
        'Only one? Let’s hear it.|Bara en? Låt höra.|Всего одно? Слушаю.',
        'I’m glad you said it. Tell me more.|Bra att du säger det. Berätta mer.|Хорошо, что сказали. Расскажите подробнее.',
        'Okay. Let’s look at it calmly.|Okej. Vi tittar på det i lugn och ro.|Ладно. Спокойно разберёмся.',
      ],
    },
    9: {
      name: 'We’re in no hurry|Vi har ingen brådska|Нам не к спеху',
      line: 'We’re in no hurry. We can wait another year.|Vi har ingen brådska. Vi kan vänta ett år till.|Нам не к спеху. Можем подождать ещё год.',
      replies: [
        'Then why are we here today?|Varför sitter vi här i dag då?|А зачем мы тогда сегодня встретились?',
        'No problem. What would make it worth it sooner?|Inga problem. Vad skulle få er att vilja börja tidigare?|Ничего страшного. Ради чего стоило бы начать раньше?',
        'Sure. Let’s stay in touch.|Visst. Vi håller kontakten.|Хорошо. Будем на связи.',
      ],
    },
    // Costs
    10: {
      name: 'What will we save?|Vad sparar vi?|Сколько сэкономим?',
      line: 'What will we save after paying for setup?|Vad sparar vi efter starten?|Сколько мы сэкономим с учётом запуска?',
      replies: [
        'Let’s put every cost on the table.|Vi lägger fram alla kostnader.|Давайте учтём все расходы.',
        'We can subtract setup and training together.|Vi drar av start och utbildning ihop.|Вычтем запуск и обучение вместе.',
        'I need the setup costs to answer that.|Jag behöver startkostnaden först.|Сначала надо узнать стоимость запуска.',
      ],
    },
    11: {
      name: 'Who pays for training?|Vem betalar kursen?|Кто платит за обучение?',
      line: 'Who pays for training?|Vem betalar utbildningen?|Кто заплатит за обучение?',
      replies: [
        'Could you run the training yourselves?|Kan ni utbilda själva?|Сможете обучить людей сами?',
        'Let’s agree who pays before we sign.|Vi bestämmer vem som betalar före avtalet.|Договоримся об оплате до подписания.',
        'I can’t promise free training.|Jag kan inte lova gratis utbildning.|Бесплатное обучение обещать не могу.',
      ],
    },
    12: {
      name: 'What if we save less?|Om vi sparar mindre?|А если выгода меньше?',
      line: 'What if we save less than you expect?|Om vi sparar mindre än ni tror?|А если сэкономим меньше, чем вы думаете?',
      replies: [
        'Let’s try your worst case.|Vi provar ert värsta fall.|Посчитаем худший вариант.',
        'We can run the numbers again.|Vi kan räkna igen.|Можем пересчитать.',
        'I can’t promise exact savings.|Jag kan inte lova en exakt summa.|Точную сумму не гарантирую.',
      ],
    },
    13: {
      name: 'Only half use it|Bara halva laget|Только половина',
      line: 'What if only half the team uses it?|Om bara halva teamet använder det?|А если пользоваться будет только половина команды?',
      replies: [
        'Let’s test it with half the team.|Vi testar med halva teamet.|Проверим на половине команды.',
        'Then we should count on smaller savings.|Då räknar vi med lägre besparingar.|Тогда и экономия будет меньше.',
        'We can start small and watch who uses it.|Vi börjar smått och ser vilka som använder det.|Начнём с малого и посмотрим, кто пользуется.',
      ],
    },
    14: {
      name: 'Do it ourselves|Göra det själva|Сделать самим',
      line: 'Could we do this ourselves for less?|Kan vi göra det billigare själva?|Может, самим сделать дешевле?',
      replies: [
        'Count the hours your team would lose.|Räkna tiden ni skulle förlora.|Учтите, сколько времени уйдёт у команды.',
        'Let’s compare doing it yourselves with our price.|Vi jämför era kostnader med vårt pris.|Сравним ваши затраты с нашей ценой.',
        'We’d need your costs to know.|Vi behöver era kostnader först.|Без ваших цифр трудно сказать.',
      ],
    },
    15: {
      name: 'Check your math|Kolla uträkningen|Проверить расчёты',
      line: 'Can our team check your math?|Kan vårt team kolla hur ni räknat?|Наши ребята могут проверить расчёты?',
      replies: [
        'Yes, see if you can find a mistake.|Ja, se om ni hittar fel.|Да, попробуйте найти ошибку.',
        'Yes, I’ll share the numbers.|Ja, jag delar siffrorna.|Да, поделюсь цифрами.',
        'Let’s check the estimates first.|Vi kollar uppskattningarna först.|Сначала сверим оценки.',
      ],
    },
    16: {
      name: 'Any hidden fees?|Några dolda avgifter?|А скрытые платежи?',
      line: 'Is that the whole price, or are there hidden fees?|Är det hela priset, eller finns det dolda avgifter?|Это вся цена или есть скрытые платежи?',
      replies: [
        'Everything is on page one.|Allt står på första sidan.|Всё на первой странице.',
        'That’s the whole price. No surprises.|Det är hela priset. Inga överraskningar.|Это вся цена. Без сюрпризов.',
        'I’ll write you a full list.|Jag skriver en komplett lista.|Составлю вам полный список.',
      ],
    },
    17: {
      name: 'Prove me wrong|Bevisa att jag har fel|Переубедите меня',
      line: 'I don’t think this pays off. Prove me wrong.|Jag tror inte att det lönar sig. Bevisa att jag har fel.|По-моему, это не окупится. Переубедите меня.',
      replies: [
        'Challenge accepted.|Utmaningen är antagen.|Вызов принят.',
        'Fair enough. Let’s count together.|Rimligt. Vi räknar ihop.|Справедливо. Посчитаем вместе.',
        'Let me check the numbers first.|Jag kollar siffrorna först.|Сначала проверю цифры.',
      ],
    },
    18: {
      name: 'Split the bill|Dela på notan|Счёт пополам',
      line: 'Could we split the starting cost?|Kan vi dela på startkostnaden?|Поделим расходы на запуск?',
      replies: [
        'Then we split the savings too!|Då delar vi på vinsten också!|Тогда и экономию пополам!',
        'Sounds fair. Let’s share it.|Låter rättvist. Vi delar.|Справедливо. Давайте поделим.',
        'Maybe a part of it.|Kanske en del av den.|Может быть, часть.',
      ],
    },
    19: {
      name: 'We have no budget|Vi har ingen budget|У нас нет бюджета',
      line: 'We have no budget for this.|Vi har ingen budget för det här.|У нас на это нет бюджета.',
      replies: [
        'Then who paid for the last one?|Vem betalade det förra då?|А кто платил за прошлое решение?',
        'I hear you. What would free up some money?|Jag förstår. Vad skulle kunna frigöra pengar?|Понимаю. За счёт чего можно найти деньги?',
        'Let’s look at a smaller start.|Vi tittar på en mindre start.|Давайте начнём с меньшего.',
      ],
    },
    // Check
    20: {
      name: 'Same everywhere?|Likadant överallt?|Везде так же?',
      line: 'Can we get the same result everywhere?|Får vi samma resultat överallt?|А в других местах получится так же?',
      replies: [
        'Let’s try the hardest site next.|Vi testar på det svåraste stället.|Проверим на самом сложном участке.',
        'We can repeat the test with another team.|Vi kan testa med ett team till.|Повторим тест с другой командой.',
        'One test can’t prove that yet.|Ett test räcker inte för att veta.|Одного теста мало, чтобы это обещать.',
      ],
    },
    21: {
      name: 'Talk to a customer|Prata med en kund|Поговорить с клиентом',
      line: 'Can we talk to one of your customers?|Kan vi prata med en av era kunder?|Можно поговорить с вашим клиентом?',
      replies: [
        'Ask them about their toughest week.|Fråga om deras svåraste vecka.|Спросите про самую сложную неделю.',
        'I’ll ask a customer to call you.|Jag ber en kund ringa er.|Попрошу клиента вам позвонить.',
        'I’ll need their permission first.|Jag måste fråga om lov först.|Сначала нужно его согласие.',
      ],
    },
    22: {
      name: 'Let us try it|Låt oss prova|Дайте попробовать',
      line: 'Can we try it ourselves before we sign?|Får vi prova själva innan vi skriver på?|Можно самим попробовать до подписания?',
      replies: [
        'Try it on the hardest job you have.|Prova på ert svåraste jobb.|Попробуйте на самой сложной задаче.',
        'Yes, let’s plan a test.|Ja, vi planerar ett test.|Да, давайте устроим тест.',
        'Let’s try one small job first.|Vi provar med ett litet jobb först.|Для начала возьмём одну задачу.',
      ],
    },
    23: {
      name: 'Can we leave?|Kan vi sluta?|А если уйдём?',
      line: 'Can we take our data with us if we leave?|Får vi med oss våra data om vi slutar?|Сможем забрать данные, если уйдём?',
      replies: [
        'Let’s test a full export.|Vi testar att ta ut allt.|Проверим выгрузку всех данных.',
        'I’ll show you how to get a copy.|Jag visar hur ni får en kopia.|Покажу, как получить копию.',
        'Let’s check which files you need.|Vi kollar vilka filer ni behöver.|Уточним, какие файлы нужны.',
      ],
    },
    24: {
      name: 'Keep data safe|Skydda våra uppgifter|Защита данных',
      line: 'How do you keep our customers’ details safe?|Hur skyddar ni våra kunders uppgifter?|Как вы бережёте данные наших клиентов?',
      replies: [
        'Ask your best expert to try to break in.|Låt er bästa expert försöka ta sig in.|Пусть ваш лучший специалист попробует нас взломать.',
        'I’ll show you our safety rules.|Jag visar våra säkerhetsregler.|Покажу наши правила безопасности.',
        'Let me check what we’ve tested so far.|Jag kollar vad vi har testat hittills.|Уточню, что мы уже проверили.',
      ],
    },
    25: {
      name: 'Plan B|Plan B|План Б',
      line: 'If the launch fails, how do we go back?|Om starten misslyckas, hur går vi tillbaka?|Как всё вернуть, если запуск сорвётся?',
      replies: [
        'Let’s practise switching back.|Vi övar på att byta tillbaka.|Давайте отрепетируем возврат.',
        'We can keep the old system ready.|Vi håller det gamla systemet redo.|Оставим старую систему наготове.',
        'We should back everything up first.|Vi bör spara en kopia av allt först.|Сначала сделаем резервную копию.',
      ],
    },
    26: {
      name: 'Put it in writing|Skriv ner det|Дайте письменно',
      line: 'Sounds good. Can I have that in writing?|Låter bra. Kan jag få det skriftligt?|Звучит хорошо. Можно это в письменном виде?',
      replies: [
        'My word is good, but sure.|Mitt ord gäller, men visst.|Моё слово крепкое, но хорошо.',
        'Of course. You’ll have it today.|Självklart. Du får det i dag.|Конечно. Сегодня же пришлю.',
        'I’ll check the wording first.|Jag kollar formuleringen först.|Сначала проверю формулировки.',
      ],
    },
    27: {
      name: 'Surprise test|Överraskningstest|Внезапная проверка',
      line: 'Let’s test it right now, with my messiest example.|Vi testar nu direkt, med mitt stökigaste exempel.|Проверим прямо сейчас, на самом запутанном примере.',
      replies: [
        'That’s not fair, but fine.|Inte rättvist, men okej.|Нечестно, но ладно.',
        'Bring it on. Let’s see together.|Kör! Vi ser ihop.|Давайте! Посмотрим вместе.',
        'Can we start with an easy one?|Kan vi börja med ett enkelt?|Может, начнём с простого?',
      ],
    },
    28: {
      name: 'Let my team try|Låt mitt team prova|Пусть попробует команда',
      line: 'Let my team play with it for a day.|Låt mitt team leka med det en dag.|Дайте моей команде денёк с этим поиграть.',
      replies: [
        'Only if they tell me what they think.|Bara om de säger vad de tycker.|Только пусть скажут, что думают.',
        'Great idea. I’ll help them start.|Bra idé. Jag hjälper dem i gång.|Отличная идея. Помогу им начать.',
        'Two people first, then the rest.|Två personer först, sen resten.|Сначала двое, потом остальные.',
      ],
    },
    29: {
      name: 'Show me a bad review|Visa ett dåligt omdöme|Покажите плохой отзыв',
      line: 'Everyone shows the good ones. Show me your worst review.|Alla visar de bra. Visa ert sämsta omdöme.|Хорошие показывают все. Покажите самый плохой.',
      replies: [
        'Only if you show me yours.|Bara om du visar ert.|Только если и вы покажете свой.',
        'Sure. Here’s what we learned from it.|Visst. Det här lärde vi oss av det.|Конечно. Вот чему он нас научил.',
        'I’ll have to look for one.|Jag får leta upp ett.|Придётся поискать.',
      ],
    },
    // Price
    30: {
      name: 'What about this?|Vad sägs om det här?|А если так?',
      line: 'What about # a year?|Vad sägs om # om året?|А если # в год?',
    },
    31: {
      name: 'A smaller job|Ett mindre jobb|Работа поменьше',
      line: 'For a smaller job, how about # a year?|För ett mindre jobb, vad sägs om # om året?|За меньший объём предлагаю # в год?',
    },
    32: {
      name: 'My best offer|Mitt bästa bud|Моё лучшее предложение',
      line: 'My best offer is # a year.|Mitt bästa bud är # om året.|Моё лучшее предложение — # в год.',
    },
    33: {
      name: 'Pay later|Betala senare|Заплатить позже',
      line: 'Can we change the payment date and do # a year?|Kan vi ändra betaldag och ta # om året?|Поменяем дату оплаты и договоримся на # в год?',
    },
    34: {
      name: 'Freeze the price|Lås priset|Закрепить цену',
      line: 'Could you lock in # a year?|Kan ni låsa priset på # om året?|Зафиксируем цену на уровне # в год?',
    },
    35: {
      name: 'Help us start|Hjälp oss i gång|Помочь начать',
      line: 'With help getting started, would you take # a year?|Med starthjälp, tar ni # om året?|С помощью при запуске согласитесь на # в год?',
    },
    36: {
      name: 'Meet in the middle|Mötas på mitten|Встретимся посередине',
      line: 'Let’s meet in the middle: # a year.|Vi möts på mitten: # om året.|Давайте встретимся посередине: # в год.',
    },
    37: {
      name: 'Take it or leave it|Ta det eller låt bli|Да или нет',
      line: '# a year. Take it or leave it.|# om året. Ta det eller låt bli.|# в год. Да или нет.',
    },
    38: {
      name: 'Bigger order, better price|Mer för pengarna|Больше заказ — лучше цена',
      line: 'If we order more, can we get # a year?|Om vi beställer mer, kan vi få det för # om året?|Закажем больше — отдадите за # в год?',
    },
    39: {
      name: 'A rival offered less|En annan är billigare|Другие дают дешевле',
      line: 'Someone else offered us # a year.|En annan har erbjudit oss # om året.|Нам уже предложили за # в год.',
    },
    // Sign
    40: {
      name: 'Sign at this price|Skriv på för det priset|Подписать по этой цене',
      line: 'Can we sign for # a year?|Kan vi skriva på för # per år?|Подпишем за # в год?',
    },
    41: {
      name: 'Both teams sign|Båda teamen skriver på|Подпишут обе команды',
      line: 'Shall we get both teams to sign?|Ska vi be båda teamen skriva på?|Попросим обе команды подписать?',
    },
    42: {
      name: 'Sign today?|Skriva på i dag?|Подпишем сегодня?',
      line: 'Can we sign today?|Kan vi skriva på i dag?|Подпишем сегодня?',
    },
    43: {
      name: 'Shall we go?|Ska vi köra?|По рукам?',
      line: 'Shall we go for it?|Ska vi köra?|Ну что, по рукам?',
    },
    44: {
      name: 'Everything is in|Allt är med|Всё учтено',
      line: 'The work sounds right. Will you sign?|Jobbet låter bra. Skriver ni på?|Объём работ нас устраивает. Подпишете?',
    },
    45: {
      name: 'Ask the boss|Fråga chefen|Спросить начальника',
      line: 'Can I take this to my boss for a final yes?|Kan jag be chefen om ett sista ja?|Могу передать это директору на подпись?',
    },
    46: {
      name: 'Start Monday|Börja på måndag|Начать в понедельник',
      line: 'If we sign today, can you start on Monday?|Om vi skriver på i dag, kan ni börja på måndag?|Если подпишем сегодня, начнёте в понедельник?',
    },
    47: {
      name: 'Let’s shake on it|Vi tar i hand|По рукам прямо сейчас',
      line: 'Shall we shake on it right now?|Ska vi ta i hand på det nu direkt?|Ударим по рукам прямо сейчас?',
    },
    48: {
      name: 'Sleep on it|Sova på saken|Утро вечера мудренее',
      line: 'It looks right. I’ll sleep on it and sign if it still feels good.|Det ser rätt ut. Jag sover på saken och skriver på om det fortfarande känns bra.|Всё выглядит верно. Переспим с этой мыслью, и если не передумаем, подпишем.',
    },
    49: {
      name: 'One more thing…|En sak till …|И ещё кое-что…',
      line: 'We’ll sign. Oh, just one more thing, for free?|Vi skriver på. Åh, bara en sak till, gratis?|Подпишем. Ах да, ещё одна мелочь, бесплатно?',
    },
    // Luck cards
    50: {
      name: 'Check it together|Kolla ihop|Проверить вместе',
      line: 'Let’s check the results before we switch.|Vi kollar resultatet före bytet.|Давайте проверим результат до перехода.',
      replies: [
        'Pick your hardest test.|Välj ert svåraste test.|Выберите самый сложный тест.',
        'Yes, let’s check them together.|Ja, vi kollar ihop.|Да, проверим вместе.',
        'We can start with one example.|Vi börjar med ett exempel.|Начнём с одного примера.',
      ],
      good: 'It works even better than you hoped!|Det fungerar ännu bättre än du hoppades!|Работает даже лучше, чем вы надеялись!',
      bad: 'The test takes Alex all night.|Testet tar hela natten för Alex.|Алекс возится с проверкой всю ночь.',
    },
    51: {
      name: 'Book a checkup|Boka en koll|Назначить проверку',
      line: 'Can we put a checkup in the deal?|Kan vi lägga in en uppföljning?|Включим проверку в договор?',
      replies: [
        'Let’s set a date now.|Vi bokar datum nu.|Давайте сразу выберем дату.',
        'Yes, let’s add a review.|Ja, vi lägger in en uppföljning.|Да, добавим проверку.',
        'Let’s agree what to check first.|Vi bestämmer vad vi ska kolla först.|Сначала решим, что проверять.',
      ],
      good: 'The date suits everyone.|Datumet passar alla.|Дата подошла всем.',
      bad: 'Nobody can agree on a date.|Ingen kan enas om ett datum.|О дате так и не договорились.',
    },
    52: {
      name: 'Toss a coin|Singla slant|Подбросить монетку',
      line: 'Heads we go on, tails we go home?|Krona så fortsätter vi, klave så går vi hem?|Орёл — продолжаем, решка — по домам?',
      replies: [
        'I don’t leave deals to luck.|Jag lämnar inte affärer åt slumpen.|Я не доверяю сделки случаю.',
        'Ha! Toss it.|Ha! Singla.|Ха! Бросайте.',
        'Let’s keep talking instead.|Vi pratar hellre vidare.|Давайте лучше поговорим.',
      ],
      good: 'Heads! You both laugh.|Krona! Ni skrattar båda.|Орёл! Вы оба смеётесь.',
      bad: 'Tails. Your boss saw that.|Klave. Chefen såg det där.|Решка. И это видел начальник.',
    },
    53: {
      name: 'Black cat|Svart katt|Чёрная кошка',
      line: 'I have a funny feeling about this.|Jag har en konstig känsla om det här.|Есть у меня странное предчувствие.',
      replies: [
        'Feelings aren’t numbers.|Känslor är inga siffror.|Предчувствие — не цифры.',
        'Tell me about it.|Berätta om den.|Расскажите о нём.',
        'Then let’s slow down.|Då saktar vi ner.|Тогда не будем спешить.',
      ],
      good: 'The cat purrs. All is well.|Katten spinner. Allt är bra.|Кошка мурлычет. Всё хорошо.',
      bad: 'The cat hisses. Alex looks hurt.|Katten fräser. Alex ser sårad ut.|Кошка шипит. Алекс обиделся.',
    },
    54: {
      name: 'Knock on wood|Ta i trä|Постучать по дереву',
      line: 'Nothing has gone wrong so far. Knock on wood!|Inget har gått fel än. Ta i trä!|Пока всё идёт хорошо. Постучим по дереву!',
      replies: [
        'Why would it?|Varför skulle det?|А что может случиться?',
        'Ha! Let’s keep it that way.|Ha! Så ska det förbli.|Ха! Пусть так и будет.',
        'Let’s double-check anyway.|Vi dubbelkollar ändå.|Всё же перепроверим.',
      ],
      good: 'Your luck holds, and Alex tells you a secret.|Turen håller i sig, och Alex avslöjar en hemlighet.|Удача с вами: Алекс проговорился.',
      bad: 'You jinxed it. And you said too much.|Där försvann turen. Och du sa för mycket.|Сглазили. И сами сболтнули лишнего.',
    },
    55: {
      name: 'Open the box|Öppna lådan|Открыть коробку',
      line: 'I have a surprise for you.|Jag har en överraskning till dig.|У меня для вас сюрприз.',
      replies: [
        'I don’t like surprises.|Jag gillar inte överraskningar.|Не люблю сюрпризы.',
        'Ooh, what is it?|Åh, vad är det?|О, какой?',
        'Is it a good one?|Är det en bra en?|А он хороший?',
      ],
      good: 'It’s cake! Everyone loves cake.|Det är tårta! Alla älskar tårta.|Это торт! Торты любят все.',
      bad: 'It’s last year’s unpaid bill.|Det är förra årets obetalda räkning.|Это прошлогодний неоплаченный счёт.',
    },
  },
];

const momentWords = {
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
};
const fxWords = (i, effect) =>
  [
    effect.trust && trustOf(1 - i) + ' ' + plus(effect.trust),
    effect.mine && riskName(i) + ' ' + plus(effect.mine),
    effect.other && riskName(1 - i) + ' ' + plus(effect.other),
    effect.clues && t('two clues|två ledtrådar|две подсказки'),
    effect.proof && t('counts as proof|räknas som bevis|считается фактом'),
    effect.give && t('they get a clue about you|motparten får en ledtråd|о вас узнают лишнее'),
  ]
    .filter(Boolean)
    .join(', ');

// What a question can find out, first about the seller and then about the buyer.
const priceClues = [
  'their lowest price|lägsta priset|нижнюю цену',
  'their top price|högsta priset|верхнюю цену',
];
const otherClues = [
  'their wish|önskemålet|желание',
  'how much risk they can take|hur mycket risk de tål|предел риска',
  'their bonus date|bonusdatumet|срок бонуса',
];
const clueName = (i, clue) => t([priceClues[1 - i], ...otherClues][clue]);

function luckOdds(s, i, id) {
  const [, good, bad] = ruleOf(i, id).luck;
  const chance = luckChance(s, i, id);
  return (
    `<span class="odds"><b class="improve">☀ ${chance}%</b> ${fxWords(i, good)}</span>` +
    `<span class="odds"><b class="worsen">☁ ${100 - chance}%</b> ${fxWords(i, bad)}</span>`
  );
}
/** The rule line is made from the numbers in the engine, so it can never say something else. */
function cardRule(s, i, id) {
  const rule = ruleOf(i, id);
  if (!s.cards || !rule) {
    return '';
  }
  const notes = [
    rule.luck && luckOdds(s, i, id),
    rule.when && `${t('Best|Bäst|Лучше всего')} ${t(momentWords[rule.when])}.`,
    rule.later &&
      `<b class="worsen">${t('Next turn|Nästa drag|Следующий ход')}: ${fxWords(i, rule.later)}.</b>`,
    isTrick(i, id) &&
      t(
        `A trick: −${TRICK_COST} points if you sign.|Ett trick: −${TRICK_COST} poäng om ni skriver på.|Уловка: −${TRICK_COST} очков при подписании.`,
      ),
    rule.weak && t('Doesn’t count as proof.|Räknas inte som bevis.|Не считается фактом.'),
    rule.give &&
      t(
        'They learn something about you.|Motparten får veta något om dig.|О вас тоже кое-что узнают.',
      ),
    rule.peek &&
      t('Shows you one of their cards.|Visar ett av motpartens kort.|Покажет одну из чужих карт.'),
    // Clue 0 is a real clue.
    rule.clue !== undefined && `${t('Looks for|Letar efter|Ищет')}: ${clueName(i, rule.clue)}.`,
  ].filter(Boolean);
  const text = notes.length
    ? notes.join(' ')
    : t('Works at any time.|Funkar när som helst.|Работает в любой момент.');
  return `<div class="cardRule">${text}</div>`;
}
function luckLine(i, id, won) {
  const {
    good = 'It worked!|Det funkade!|Сработало!',
    bad = 'Bad luck this time.|Otur den här gången.|На этот раз не повезло.',
  } = cardWords[i][id];
  return t(won ? good : bad);
}
