// Additional card names by side and suit.
const more = [
  [
    [
      'Who says yes?|Vem säger ja?|Кто решает?',
      'Discount first|Rabatt direkt|Сразу скидка',
      'What if we’re late?|Om vi blir sena?|А если опоздаем?',
    ],
    [
      'Count the hours|Räkna timmar|Посчитать часы',
      'Count every cost|Räkna med allt|Учесть все расходы',
      'Your key number|Din viktigaste siffra|Ваша главная цифра',
    ],
    [
      'Show the test|Visa testet|Показать тест',
      'Ask a customer|Fråga en kund|Спросить клиента',
      'Try it live|Testa direkt|Проверить сейчас',
    ],
    [
      'Trial counts|Testet räknas av|Зачесть тест',
      'Same job, new price|Samma jobb, nytt pris|Та же работа, новая цена',
      'Share the work|Dela på jobbet|Разделить работу',
    ],
    [
      'Shall we go?|Ska vi köra?|По рукам?',
      'Set the date|Boka starten|Выбрать дату',
      'Last check|Sista kollen|Последняя проверка',
    ],
  ],
  [
    [
      'Why money now?|Varför pengar nu?|Почему о деньгах?',
      'Why now?|Varför nu?|Почему сейчас?',
      'Who can start?|Vem kan börja?|Кто начнёт?',
    ],
    [
      'Only half use it|Bara halva laget|Только половина',
      'Do it ourselves|Göra det själva|Сделать самим',
      'Check your math|Kolla uträkningen|Проверить расчёты',
    ],
    [
      'Can we leave?|Kan vi sluta?|А если уйдём?',
      'Keep data safe|Skydda våra uppgifter|Защита данных',
      'Plan B|Plan B|План Б',
    ],
    [
      'Pay later|Betala senare|Заплатить позже',
      'Freeze the price|Lås priset|Закрепить цену',
      'Help us start|Hjälp oss i gång|Помочь начать',
    ],
    [
      'Shall we go?|Ska vi köra?|По рукам?',
      'Everything is in|Allt är med|Всё учтено',
      'Ask the boss|Fråga chefen|Спросить начальника',
    ],
  ],
];
// Titles for the first three cards in each pile. Each one sums up the line on the card.
const first = [
  [
    [
      'What would it take?|Vad krävs?|Что убедит?',
      'Where does it hurt?|Var skaver det?|Где болит?',
      'How much can you spend?|Hur mycket kan ni lägga?|Какой у вас бюджет?',
    ],
    [
      'What you’d win|Det här vinner ni|Что вы выиграете',
      'The cost of waiting|Vad väntan kostar|Цена ожидания',
      'Worth it?|Är det värt det?|Стоит того?',
    ],
    [
      'Show the result|Visa resultatet|Показать результат',
      'You pick the test|Ni väljer testet|Тест выбираете вы',
      'Check your records|Kolla era siffror|Сверить записи',
    ],
    [
      'How about this?|Vad sägs om det här?|Как насчёт такого?',
      'I can offer|Jag kan erbjuda|Могу предложить',
      'My best price|Mitt bästa pris|Моя лучшая цена',
    ],
    [
      'Sign at this price|Skriv på för det priset|Подписать по этой цене',
      'Anything left?|Återstår något?|Что-то осталось?',
      'Sign today?|Skriva på i dag?|Подпишем сегодня?',
    ],
  ],
  [
    [
      'Can we really?|Kan vi verkligen det?|А точно получится?',
      'What if it goes wrong?|Tänk om det går fel?|А если сломается?',
      'We need it soon|Vi har bråttom|Нам нужно скоро',
    ],
    [
      'What will we save?|Vad sparar vi?|Сколько сэкономим?',
      'Who pays for training?|Vem betalar kursen?|Кто платит за обучение?',
      'What if we save less?|Om vi sparar mindre?|А если выгода меньше?',
    ],
    [
      'Same everywhere?|Likadant överallt?|Везде так же?',
      'Talk to a customer|Prata med en kund|Поговорить с клиентом',
      'Let us try it|Låt oss prova|Дайте попробовать',
    ],
    [
      'What about this?|Vad sägs om det här?|А если так?',
      'A smaller job|Ett mindre jobb|Работа поменьше',
      'My best offer|Mitt bästa bud|Моё лучшее предложение',
    ],
    [
      'Sign at this price|Skriv på för det priset|Подписать по этой цене',
      'Both teams sign|Båda teamen skriver på|Подпишут обе команды',
      'Sign today?|Skriva på i dag?|Подпишем сегодня?',
    ],
  ],
];
const responseNames = () =>
  list(
    'Push back;I hear you;Play it safe|Säg emot;Jag hör dig;Ta det lugnt|Возразить;Понимаю;Осторожно',
  );
const contractName = (x) =>
  x
    ? t('Start small|Börja smått|Начать с малого')
    : t('Pay for the year now|Betala hela året nu|Оплата сразу за год');
const nameDeal = (i, id) =>
  id === 80
    ? t('Walk away|Avbryt|Выйти из сделки')
    : id === 70
      ? t('Sign deal|Skriv på|Подписать')
      : id === 60
        ? t('Listen|Lyssna|Слушать')
        : id >= 52 && id < 56
          ? list(luckWords[i][id - 52])[0]
          : id < 50 && id % 10 >= 6
            ? list(newWords[i][which(id)][(id % 10) - 6])[0]
            : id >= 50
              ? list(
                  i
                    ? 'Check it together;Book a checkup|Kolla ihop;Boka en koll|Проверить вместе;Назначить проверку'
                    : 'Call the boss;Biggest worry first|Ring chefen;Största oron först|Позвать начальника;Сначала главное',
                )[id - 50]
              : id % 10 >= 3
                ? t(more[i][which(id)][(id % 10) - 3])
                : t(first[i][which(id)][id % 10]);
// Each row pairs the speaker's card with three possible replies by the other player.
// Match the actual question, including in replays. Only public facts may be interpolated.
const exchanges = [
  {
    0: 'What would convince your team?;Show us it works outside the test.;We need to see the same result twice.;One good test won’t convince everyone.|Vad skulle övertyga ditt team?;Visa att det fungerar utanför testet.;Vi vill se samma resultat två gånger.;Ett bra test räcker inte för alla.|Что убедит вашу команду?;Покажите, что это работает и вне теста.;Нам нужно повторить результат.;Одного теста мало.',
    1: 'Where does it go wrong today?;You saw our numbers. Can you beat them?;We keep fixing the same mistakes.;I’d rather show you one real example.|Var går det fel i dag?;Ni har sett siffrorna. Kan ni slå dem?;Vi tappar tid på samma fel.;Jag visar hellre ett riktigt exempel.|Где сейчас возникают проблемы?;Вы видели наши цифры. Сможете лучше?;Каждый раз теряем время на одних и тех же ошибках.;Лучше покажу на примере.',
    2: 'How much can you spend?;What’s the best price you can give us?;We have a limit, but I need to check it.;I’m keeping that number to myself for now.|Hur mycket kan ni lägga?;Vilket är ert bästa pris?;Vi har en gräns. Jag måste kolla den.;Den siffran behåller jag för mig själv än så länge.|На какую сумму вы рассчитываете?;А какую скидку вы готовы дать?;У нас есть лимит, я уточню сумму.;Пока не готова назвать сумму.',
    3: 'Who else needs to say yes?;Our director will want proof.;The team that pays the bills.;I need to ask the team first.|Vem mer behöver säga ja?;Vår chef vill se bevis.;De som betalar fakturorna.;Jag måste fråga teamet först.|Кто ещё должен дать добро?;Директор захочет увидеть доказательства.;Наш финансовый отдел.;Сначала надо спросить команду.',
    4: 'Would a lower price help?;Yes. How far can you go?;It would, if the results hold up.;The price isn’t my only worry.|Skulle ett lägre pris hjälpa?;Ja. Hur lågt kan ni gå?;Ja, om resultaten håller.;En rabatt löser inte allt.|Скидка поможет?;Да. Сколько готовы уступить?;Да, если результат повторится.;Одна скидка дело не спасёт.',
    5: 'What happens if we start late?;We’ll have to look elsewhere.;We’ll have to keep the old setup longer.;We can’t risk a gap between the two.|Vad händer om vi börjar sent?;Då får vi leta vidare.;Då får vi behålla det gamla längre.;Vi kan inte stå utan en lösning.|Что будет, если мы опоздаем?;Придётся искать другого поставщика.;Ещё какое-то время будем работать по-старому.;Нельзя остаться без замены.',
    10: '@value;Show me how you got that number.;That sounds promising.;That’s still a guess.|@value;Visa hur du räknade.;Det låter lovande.;Det är ännu en gissning.|@value;Покажите, откуда эта цифра.;Звучит неплохо.;Пока это только прогноз.',
    11: 'What would it cost to wait three months?;Rushing could cost us more.;We’d lose three months of savings.;We haven’t worked that out yet.|Vad kostar det att vänta tre månader?;Det kan bli dyrare att stressa.;Vi missar tre månaders besparingar.;Det har vi inte räknat på än.|А если подождать три месяца, сколько потеряете?;Спешка может обойтись дороже.;Не сэкономим за эти три месяца.;Пока не считали.',
    12: 'If it pays for itself this year, is the price fair?;Only if that includes every cost.;Yes, if you can prove it.;We still have a spending limit.|Är priset rimligt om det lönar sig i år?;Bara om alla kostnader räknas med.;Ja, om ni kan visa det.;Vi har ändå ett tak.|Если за год всё окупится, цена подойдёт?;Только если вы учли все расходы.;Да, если докажете.;У нас всё равно есть лимит.',
    13: 'How many hours could your team save?;How many did your test save?;We could time one job and see.;I don’t want to guess.|Hur många timmar kan ni spara?;Hur många sparade ni i testet?;Vi kan ta tid på ett jobb.;Jag vill inte gissa.|Сколько часов вы сэкономите?;А сколько сэкономили на тесте?;Давайте замерим на одной задаче.;Не хочу гадать.',
    14: 'Let’s take the setup cost out of the savings.;Count training too.;Good, that’s what we’d really save.;We need the setup bill first.|Vi drar av startkostnaden.;Räkna med utbildning också.;Bra, då ser vi vad vi sparar.;Vi behöver veta vad starten kostar först.|Вычтем из экономии расходы на запуск.;И обучение тоже.;Так увидим реальную экономию.;Сначала нужна смета.',
    15: 'Which number matters most to you?;The money left after all fees.;@target;One number won’t tell us enough.|Vilken siffra betyder mest?;Pengarna som blir kvar efter alla avgifter.;@target;En siffra räcker inte.|Какая цифра для вас главная?;Сколько останется после всех выплат.;@target;Одной цифры мало.',
    20: '@proof;Can we repeat that with our team?;That’s the kind of proof we need.;One test might be lucky.|@proof;Kan vi upprepa det med vårt team?;Sådana bevis behöver vi.;Ett test kan vara en lyckträff.|@proof;А наша команда сможет это повторить?;Вот такие доказательства нам нужны.;Может, просто повезло.',
    21: 'Pick a target. Can we try it on your own numbers?;Use our toughest week.;Yes, let’s pick a test together.;Only with names removed.|Välj ett mål. Ska vi testa med era siffror?;Ta vår tuffaste vecka.;Ja, vi väljer ett test ihop.;Bara utan namn.|Выберите цель. Проверим на ваших данных?;Возьмите нашу самую сложную неделю.;Да, давайте составим тест вместе.;Только без личных данных.',
    22: 'Can we check the test against your records?;Include the days it went wrong.;Yes, we’ll bring our numbers.;Let’s check a small sample first.|Vi jämför testet med era siffror.;Ta med dåliga dagar också.;Ja, vi tar med siffrorna.;Vi börjar med ett litet urval.|Сверим результаты с вашими записями.;Возьмём и неудачные дни.;Да, принесём наши цифры.;Начнём с небольшой выборки.',
    23: 'I can show you exactly what we tested.;Show me what failed too.;I’d like to see that.;Leave out any customer names.|Jag kan visa precis vad vi testade.;Visa felen också.;Det vill jag gärna se.;Ta bort alla kundnamn.|Покажу, что именно мы проверяли.;И ошибки тоже покажите.;Хочу посмотреть.;Только уберите имена клиентов.',
    24: 'Want to talk to a team that already switched?;Pick one that had a rocky start.;Yes, let’s set up a call.;Only if their work is like ours.|Vill du prata med ett team som redan bytt?;Ta ett som hade en tuff start.;Ja, vi bokar ett samtal.;Bara om de jobbar som vi.|Хотите поговорить с теми, кто уже перешёл?;Выберите тех, у кого были трудности.;Да, давайте созвонимся.;Только если они работают как мы.',
    25: 'Give me a tricky example. Let’s try it right now.;Try our worst day.;Sure, let’s watch it together.;Let’s use made-up names first.|Ge mig ett svårt exempel så testar vi nu.;Ta vår värsta dag.;Ja, vi tittar ihop.;Vi börjar med påhittade namn.|Дайте сложный пример. Проверим прямо сейчас.;Возьмём наш худший день.;Давайте посмотрим вместе.;Сначала заменим имена.',
    50: 'I can get my boss to help us fix this.;Will your boss put that in writing?;Good, let’s get them on the call.;We’ll need a backup too.|Jag kan be min chef hjälpa oss.;Kan chefen lova det skriftligt?;Bra, vi ringer ihop.;Vi behöver en reservplan också.|Могу попросить помощи у своего начальника.;Он готов дать гарантию письменно?;Хорошо, давайте созвонимся.;Нам нужен и запасной план.',
    51: 'Let’s check your biggest worry first.;Prove the price is worth it.;I’m worried about the first week.;I don’t want to rush the switch.|Vi börjar med det som oroar dig mest.;Visa att det är värt priset.;Jag oroar mig för första veckan.;Jag vill inte stressa fram bytet.|Начнём с того, что вас больше всего волнует.;Докажите, что это стоит своих денег.;Меня беспокоит первая неделя.;Не хочу торопиться с переходом.',
  },
  {
    0: '@target;Then let’s set a tougher goal.;That’s the goal.;I’d rather test it again first.|@target;Då siktar vi högre.;Vi gör det till vårt mål.;Vi bör se vad som kan hindra oss.|@target;Давайте поставим цель посложнее.;Возьмём это за цель.;Проверим, что может помешать.',
    1: 'What if the switch goes wrong?;Let’s break it on purpose in a test.;We can keep the old setup ready.;We can start with one small team.|Vad händer om bytet går fel?;Vi kan testa ett fel med flit.;Vi kan ha det gamla i reserv.;Vi kan börja med en liten grupp.|Что, если при переходе что-то сломается?;Давайте специально устроим сбой на тесте.;Оставим старую систему под рукой.;Начнём с одной небольшой команды.',
    2: 'We need an answer this week.;Then let’s decide today.;Let’s aim for this week.;I need to check our calendar first.|Vi behöver svar i veckan.;Då bestämmer vi i dag.;Vi siktar på den här veckan.;Jag måste kolla kalendern först.|Ответ нужен на этой неделе.;Тогда решим сегодня.;Постараемся на этой неделе.;Для начала сверюсь с графиком.',
    3: 'Can I ask why the price matters now?;We both need to know if this is worth our time.;I don’t want to offer something you can’t buy.;We can leave money for later.|Får jag fråga varför priset är viktigt just nu?;Vi måste veta om det är värt tiden.;Jag vill ge ett bud som passar er.;Vi kan ta pengarna senare.|А почему цена важна именно сейчас?;Нам обоим важно не потратить время зря.;Хочу предложить то, что вам по карману.;Можем обсудить деньги позже.',
    4: 'Why decide now?;Waiting costs money too.;We want to save you a place.;We can wait until you’re sure.|Varför bestämma nu?;Att vänta kostar också.;Vi vill hålla en plats åt er.;Vi kan vänta tills ni är säkra.|Зачем решать сейчас?;Ожидание тоже стоит денег.;Хотим оставить вам место в графике.;Можем подождать, пока вы решите.',
    5: 'Who could start next month?;Could your team start with us?;I’ll check who’s free next month.;I can’t promise a start date yet.|Vem kan börja nästa månad?;Kan ert team börja med oss?;Jag kollar vilka som är lediga då.;Jag kan inte lova ett datum än.|Кто сможет начать в следующем месяце?;А ваша команда готова начать с нами?;Проверю, кто будет свободен.;Пока не обещаю точную дату.',
    10: 'What will we save after paying for setup?;Let’s put every cost on the table.;We can subtract setup and training together.;I need the setup costs to answer that.|Vad sparar vi efter starten?;Vi lägger fram alla kostnader.;Vi drar av start och utbildning ihop.;Jag behöver startkostnaden först.|Сколько мы сэкономим с учётом запуска?;Давайте учтём все расходы.;Вычтем запуск и обучение вместе.;Сначала надо узнать стоимость запуска.',
    11: 'Who pays for training?;Could you run the training yourselves?;Let’s agree who pays before we sign.;I can’t promise free training.|Vem betalar utbildningen?;Kan ni utbilda själva?;Vi bestämmer vem som betalar före avtalet.;Jag kan inte lova gratis utbildning.|Кто заплатит за обучение?;Сможете обучить людей сами?;Договоримся об оплате до подписания.;Бесплатное обучение обещать не могу.',
    12: 'What if we save less than you expect?;Let’s try your worst case.;We can run the numbers again.;I can’t promise exact savings.|Om vi sparar mindre än ni tror?;Vi provar ert värsta fall.;Vi kan räkna igen.;Jag kan inte lova en exakt summa.|А если сэкономим меньше, чем вы думаете?;Посчитаем худший вариант.;Можем пересчитать.;Точную сумму не гарантирую.',
    13: 'What if only half the team uses it?;Let’s test it with half the team.;Then we should count on smaller savings.;We can start small and watch who uses it.|Om bara halva teamet använder det?;Vi testar med halva teamet.;Då räknar vi med lägre besparingar.;Vi börjar smått och ser vilka som använder det.|А если пользоваться будет только половина команды?;Проверим на половине команды.;Тогда и экономия будет меньше.;Начнём с малого и посмотрим, кто пользуется.',
    14: 'Could we do this ourselves for less?;Count the hours your team would lose.;Let’s compare doing it yourselves with our price.;We’d need your costs to know.|Kan vi göra det billigare själva?;Räkna tiden ni skulle förlora.;Vi jämför era kostnader med vårt pris.;Vi behöver era kostnader först.|Может, самим сделать дешевле?;Учтите, сколько времени уйдёт у команды.;Сравним ваши затраты с нашей ценой.;Без ваших цифр трудно сказать.',
    15: 'Can our team check your math?;Yes, see if you can find a mistake.;Yes, I’ll share the numbers.;Let’s check the estimates first.|Kan vårt team kolla hur ni räknat?;Ja, se om ni hittar fel.;Ja, jag delar siffrorna.;Vi kollar uppskattningarna först.|Наши ребята могут проверить расчёты?;Да, попробуйте найти ошибку.;Да, поделюсь цифрами.;Сначала сверим оценки.',
    20: 'Can we get the same result everywhere?;Let’s try the hardest site next.;We can repeat the test with another team.;One test can’t prove that yet.|Får vi samma resultat överallt?;Vi testar på det svåraste stället.;Vi kan testa med ett team till.;Ett test räcker inte för att veta.|А в других местах получится так же?;Проверим на самом сложном участке.;Повторим тест с другой командой.;Одного теста мало, чтобы это обещать.',
    21: 'Can we talk to one of your customers?;Ask them about their toughest week.;I’ll ask a customer to call you.;I’ll need their permission first.|Kan vi prata med en av era kunder?;Fråga om deras svåraste vecka.;Jag ber en kund ringa er.;Jag måste fråga om lov först.|Можно поговорить с вашим клиентом?;Спросите про самую сложную неделю.;Попрошу клиента вам позвонить.;Сначала нужно его согласие.',
    22: 'Can we try it ourselves before we sign?;Try it on the hardest job you have.;Yes, let’s plan a test.;Let’s try one small job first.|Får vi prova själva innan vi skriver på?;Prova på ert svåraste jobb.;Ja, vi planerar ett test.;Vi provar med ett litet jobb först.|Можно самим попробовать до подписания?;Попробуйте на самой сложной задаче.;Да, давайте устроим тест.;Для начала возьмём одну задачу.',
    23: 'Can we take our data with us if we leave?;Let’s test a full export.;I’ll show you how to get a copy.;Let’s check which files you need.|Får vi med oss våra data om vi slutar?;Vi testar att ta ut allt.;Jag visar hur ni får en kopia.;Vi kollar vilka filer ni behöver.|Сможем забрать данные, если уйдём?;Проверим выгрузку всех данных.;Покажу, как получить копию.;Уточним, какие файлы нужны.',
    24: 'How do you keep our customers’ details safe?;Ask your best expert to try to break in.;I’ll show you our safety rules.;Let me check what we’ve tested so far.|Hur skyddar ni våra kunders uppgifter?;Låt er bästa expert försöka ta sig in.;Jag visar våra säkerhetsregler.;Jag kollar vad vi har testat hittills.|Как вы бережёте данные наших клиентов?;Пусть ваш лучший специалист попробует нас взломать.;Покажу наши правила безопасности.;Уточню, что мы уже проверили.',
    25: 'If the launch fails, how do we go back?;Let’s practise switching back.;We can keep the old system ready.;We should back everything up first.|Om starten misslyckas, hur går vi tillbaka?;Vi övar på att byta tillbaka.;Vi håller det gamla systemet redo.;Vi bör spara en kopia av allt först.|Как всё вернуть, если запуск сорвётся?;Давайте отрепетируем возврат.;Оставим старую систему наготове.;Сначала сделаем резервную копию.',
    50: 'Let’s check the results before we switch.;Pick your hardest test.;Yes, let’s check them together.;We can start with one example.|Vi kollar resultatet före bytet.;Välj ert svåraste test.;Ja, vi kollar ihop.;Vi börjar med ett exempel.|Давайте проверим результат до перехода.;Выберите самый сложный тест.;Да, проверим вместе.;Начнём с одного примера.',
    51: 'Can we put a checkup in the deal?;Let’s set a date now.;Yes, let’s add a review.;Let’s agree what to check first.|Kan vi lägga in en uppföljning?;Vi bokar datum nu.;Ja, vi lägger in en uppföljning.;Vi bestämmer vad vi ska kolla först.|Включим проверку в договор?;Давайте сразу выберем дату.;Да, добавим проверку.;Сначала решим, что проверять.',
  },
];
function commonLine(c, line) {
  if (line === '@value') {
    if (c < 3) {
      return list(
        'Our price covers weekends too.;Two teams have already tried it.;Keeping orders moving is what saves you money.|Helger ingår också.;Två team har redan testat.;Ni sparar pengar om beställningarna inte stannar.|Выходные уже входят в цену.;Две команды уже попробовали.;Если заказы не остановятся, вы не потеряете деньги.',
      )[c];
    }
    const n = money(deals[c][8]);
    return t(
      'We think it could be worth ' +
        n +
        ' a year to you.|Vi tror att det kan vara värt ' +
        n +
        ' om året för er.|По нашим расчётам, вы можете получить выгоду в ' +
        n +
        ' за год.',
    );
  }
  if (!['@target', '@proof'].includes(line)) {
    return line;
  }
  if (c < 3) {
    return list(
      line === '@target'
        ? 'We need help on weekends too.;All eight teams need to use it.;Orders must keep coming in during the switch.|Vi behöver hjälp på helgen också.;Alla åtta team måste använda det.;Beställningarna måste fungera under bytet.|Нам нужна помощь и по выходным.;Нужно, чтобы все восемь команд этим пользовались.;Во время перехода заказы должны идти как обычно.'
        : 'Let’s test a Saturday call.;Ask the two teams that tried it.;We can try switching one order first.|Vi testar ett samtal på lördag.;Fråga de två team som testade.;Vi kan prova med en beställning först.|Попробуем позвонить в субботу.;Спросим две команды, которые уже попробовали.;Давайте сначала перенесём один заказ.',
    )[c];
  }
  const g = trialGoal(c);
  return line === '@target'
    ? t('Can we really ' + g + '?|Kan vi verkligen ' + g + '?|А мы точно сможем ' + g + '?')
    : testResult(c);
}
function reactionLine(prev, rx, s = { c: 0 }) {
  if (!prev || rx < 0) {
    return '';
  }
  const row = exchanges[prev.i][prev.id];
  if (row) {
    return commonLine(s.c, list(row)[rx + 1]);
  }
  if (prev.kind === 3) {
    const n = money(cash(s, prev.after?.rate ?? 100));
    return list(
      prev.i
        ? n +
            '? I’d want something in return.;Let’s see if ' +
            n +
            ' works.;I can’t promise ' +
            n +
            ' yet.|' +
            n +
            '? Då vill jag ha något i utbyte.;Vi ser om ' +
            n +
            ' fungerar.;Jag kan inte lova ' +
            n +
            ' än.|' +
            n +
            '? Тогда и вы пойдите нам навстречу.;Посмотрим, подойдёт ли ' +
            n +
            '.;Пока не могу обещать ' +
            n +
            '.'
        : n +
            '? What else do we get?;Let’s work with ' +
            n +
            ' for now.;I need to check if we can spend ' +
            n +
            '.|' +
            n +
            '? Vad mer får vi?;Vi räknar på ' +
            n +
            ' så länge.;Jag måste kolla om vi kan lägga ' +
            n +
            '.|' +
            n +
            '? Что ещё входит в цену?;Пока будем исходить из ' +
            n +
            '.;Мне нужно проверить, можем ли мы потратить ' +
            n +
            '.',
    )[rx];
  }
  if (prev.kind === 4) {
    return list(
      'I want one more thing first.;We’re close. Let’s check one thing.;I need to be sure before I sign.|Jag vill ha en sak till först.;Vi är nära. Vi kollar en sak.;Jag måste vara säker innan jag skriver på.|Сначала ещё одно условие.;Мы почти договорились. Уточним одну вещь.;Перед подписью хочу всё проверить.',
    )[rx];
  }
  if (prev.id === 60 && prev.i === 1 && s.story && stories[s.c][0] === SILENT) {
    return list(
      'What’s the real reason?;Sure, take your time.;No rush. Let’s keep it simple.|Vad är den riktiga anledningen?;Visst, ta den tid du behöver.;Ingen brådska. Vi håller det enkelt.|А в чём настоящая причина?;Конечно, не торопитесь.;Никакой спешки. Давайте попроще.',
    )[rx];
  }
  return list(
    'Here’s what I want.;Here’s my idea.;Here’s what worries me.|Det här vill jag.;Jag har en idé.;Det här oroar mig.|Вот чего я хочу.;У меня есть идея.;Вот что меня беспокоит.',
  )[rx];
}
function lineDeal(s, i, id, rate = s.rate, term = s.term) {
  if (id === 60 && i === 1 && s.story && stories[s.c][0] === SILENT) {
    return t('Let me think about it.|Jag ska fundera på det.|Мне надо подумать.');
  }
  if (id === 60) {
    return t('Tell me more.|Berätta mer.|Расскажите подробнее.');
  }
  if (id === 70) {
    return t('Deal! I’ll sign.|Vi är överens! Jag skriver på.|Договорились! Подписываю.');
  }
  if (id === 80) {
    return t(
      'This won’t work for us. Let’s stop here.|Det här passar inte oss. Vi slutar här.|Нам это не подходит. Давайте на этом остановимся.',
    );
  }
  const row = exchanges[i][id];
  if (row) {
    return commonLine(s.c, list(row)[0]);
  }
  const n = money(cash(s, rate));
  const v = id % 10;
  if (v >= 6) {
    return (
      list(newWords[i][which(id)][v - 6])[1].replace('#', n) +
      (which(id) === 3
        ? ' ' +
          (term
            ? t('We’d start in stages.|Vi börjar i etapper.|Начнём поэтапно.')
            : i
              ? t('We’d pay up front.|Vi betalar i förskott.|Заплатим сразу за год.')
              : t('You’d pay up front.|Ni betalar i förskott.|Оплата сразу за год.'))
        : '')
    );
  }
  if (id === 41 && i) {
    return t(
      'Shall we get both teams to sign?|Ska vi be båda teamen skriva på?|Попросим обе команды подписать?',
    );
  }
  if (id === 44 && i) {
    return t(
      'The work sounds right. Will you sign?|Jobbet låter bra. Skriver ni på?|Объём работ нас устраивает. Подпишете?',
    );
  }
  if (id === 45 && i) {
    return t(
      'Can I take this to my boss for a final yes?|Kan jag be chefen om ett sista ja?|Могу передать это директору на подпись?',
    );
  }
  if (which(id) === 4) {
    return list(
      'Can we sign for ' +
        n +
        ' a year?;Anything left to fix before we sign?;Can we sign today?;Shall we go for it?;Shall we sign and set a start date?;Is this the deal we’re signing?|Kan vi skriva på för ' +
        n +
        ' per år?;Återstår något före underskriften?;Kan vi skriva på i dag?;Ska vi köra?;Ska vi skriva på och boka starten?;Är det här avtalet vi skriver på?|Подпишем за ' +
        n +
        ' в год?;Что ещё нужно решить до подписания?;Подпишем сегодня?;Ну что, по рукам?;Подпишем и выберем дату запуска?;Это окончательный вариант договора?',
    )[v];
  }
  const lead = list(
    i
      ? 'What about;For a smaller job, how about;My best offer is;Can we change the payment date and do;Could you lock in;With help getting started, would you take|Vad sägs om;För ett mindre jobb, vad sägs om;Mitt bästa bud är;Kan vi ändra betaldag och ta;Kan ni låsa priset på;Med starthjälp, tar ni|А если;За меньший объём предлагаю;Моё лучшее предложение —;Поменяем дату оплаты и договоримся на;Зафиксируем цену на уровне;С помощью при запуске согласитесь на'
      : 'How about;I can offer;My best price is;I’ll count the trial toward;For the same work, I can do;If we share the work, how about|Vad sägs om;Jag kan erbjuda;Mitt bästa pris är;Jag räknar in testet i priset på;För samma jobb kan jag ta;Om vi delar på jobbet, vad sägs om|Как насчёт;Могу предложить;Моя лучшая цена —;Зачту стоимость теста в счёт;За тот же объём могу предложить;Если разделим работу, как насчёт',
  )[v];
  const q = i ? [0, 1, 3, 4, 5].includes(v) : [0, 5].includes(v);
  return (
    lead +
    ' ' +
    n +
    t(' a year| om året| в год') +
    (q ? '? ' : '. ') +
    (term
      ? t('We’d start in stages.|Vi börjar i etapper.|Начнём поэтапно.')
      : i
        ? t('We’d pay up front.|Vi betalar i förskott.|Заплатим сразу за год.')
        : t('You’d pay up front.|Ni betalar i förskott.|Оплата сразу за год.'))
  );
}
// The first card also answers the opening objection. Use exactly the same line in the hand and the log.
function firstAnswer(c, id) {
  const start = {
    [PROMISE]:
      'That sounds exciting. Let’s start with today.|Det låter spännande. Vi börjar med i dag.|Звучит заманчиво. Давайте начнём с сегодняшнего дня.',
    [OVERCHARGED]:
      'You’re right, and I’m sorry. We’ll pay it back.|Du har rätt, och jag är ledsen. Vi betalar tillbaka.|Вы правы, простите. Мы всё вернём.',
    [MIDDLEMAN]:
      'Thanks for opening the door.|Tack för att du öppnar dörren.|Спасибо, что помогаете.',
    [CASHBACK]: 'We can look at that.|Det kan vi titta på.|Это можно обсудить.',
    [AGAIN]: 'I’m glad you came back.|Vad roligt att ni är tillbaka.|Рад, что вы вернулись.',
  }[stories[c][0]];
  if (start) {
    return t(start);
  }
  if (which(id) === 3) {
    return t('Let’s talk price.|Vi pratar pris.|Давайте обсудим цену.');
  }
  if (id === 20 && c < 3) {
    return '';
  }
  if (c < 3) {
    return list(
      'Their price leaves out weekends.;Let’s start with the two teams that tried it.;I wouldn’t risk losing orders either.|Deras pris gäller inte helger.;Vi börjar med de två team som testade.;Jag vill inte heller riskera att tappa beställningar.|В их цену не входят выходные.;Начнём с тех двух команд, которые уже попробовали.;Я бы тоже не хотел терять заказы.',
    )[c];
  }
  if (id === 20 || id === 10 || id === 7 || id === 8 || id === 9) {
    return '';
  }
  if (id === 4 || id === 2) {
    return t(
      'I hear you. That’s a lot of money.|Jag förstår. Det är mycket pengar.|Понимаю. Сумма большая.',
    );
  }
  if (id === 0 || id === 3 || id === 5 || id === 6) {
    return t(
      'Fair question. Let me ask you one first.|Bra fråga. Får jag fråga en sak först?|Справедливый вопрос. Можно сначала уточню?',
    );
  }
  return t(
    'Let’s compare the two options.|Vi jämför de två alternativen.|Давайте сравним оба варианта.',
  );
}
function spokenCard(s, i, id, r, term, first) {
  const line = lineDeal(s, i, id, r, term);
  return first && !i && id < 50 ? (firstAnswer(s.c, id) + ' ' + line).trim() : line;
}
function replyFor(s, prev, rx, id, rate, term) {
  if (prev?.kind === 3 && which(id) === 3) {
    const same = rate === prev.after.rate;
    if (same && term !== prev.after.term) {
      return list(
        'I’ll take that price if we change one thing.;The price works. Can we change how we start?;Only with a change to the terms.|Jag tar priset om vi ändrar en sak.;Priset fungerar. Kan vi ändra starten?;Bara om vi ändrar villkoren.|Такая цена подойдёт, если изменим один пункт.;Цена подходит. Давайте поменяем условия.;Только если изменим условия.',
      )[rx];
    }
    if (!same) {
      return list(
        'I’d like a better deal.;Let me try a different number.;I need a bit more room.|Jag vill ha ett bättre bud.;Jag provar en annan summa.;Jag behöver lite mer marginal.|Хочу условия получше.;Предложу другую сумму.;Мне нужен небольшой запас.',
      )[rx];
    }
    return list(
      'Can you promise that in writing?;We agree on the price.;Let’s double-check the terms.|Kan ni lova det skriftligt?;Vi är överens om priset.;Vi dubbelkollar villkoren.|Закрепим письменно?;По цене договорились.;Сверим условия.',
    )[rx];
  }
  if (prev?.kind === 3 && which(id) === 4) {
    return list(
      'Let’s settle this now.;That price works for me.;I’ll need that in writing.|Vi avgör det nu.;Priset passar mig.;Jag vill ha det skriftligt.|Давайте решим сейчас.;Меня устраивает цена.;Мне это нужно в письменном виде.',
    )[rx];
  }
  return reactionLine(prev, rx, s);
}
// A spoken description of the trial result for each case. # uses the public trial value.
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
// Maya's team did the trial, so Alex speaks about "you" and "your".
function testResult(c) {
  const g = trialGoal(c);
  return t(
    'The test shows you can ' +
      g.replace('our ', 'your ') +
      '.|Testet visar att ni kan ' +
      g.replace('klara oss', 'klara er') +
      '.|Тест показал, что вы сможете ' +
      g +
      '.',
  );
}
function trialGoal(c) {
  const amount = deals[c][7];
  return t(trialGoals[c - 3]).replace('#', () => localValue(amount));
}

// What kind of person or problem this story is about, and what it teaches.
const situationName = (c) =>
  list(
    'Friendly buyer;Bargain hunter;Burned before;Worried buyer;In a rush;Busy crew;A rival offer;Gone quiet;Maybe no deal;Big order later;Overcharged customer;The middleman;Cash back;Same discount again|Vänlig köpare;Prisjägare;Bränd förut;Orolig köpare;Har bråttom;Fullt upp för teamet;Konkurrent i bilden;Tyst köpare;Kanske ingen affär;Stor order sen;Fick för hög räkning;Mellanhanden;Pengar tillbaka;Samma rabatt igen|Дружелюбный покупатель;Охотник за скидками;Уже обжигались;Тревожный покупатель;Нужно срочно;Команда загружена;Есть конкурент;Молчаливый покупатель;Может, и не судьба;Большой заказ потом;Списали лишнее;Посредник;Кэшбэк;Снова скидка',
  )[stories[c][0]];
const situationMood = (c) =>
  list(
    'Maya already likes Alex.;Maya loves a discount.;Maya trusted a seller once and regretted it.;Maya is afraid something will go wrong.;Maya needs this done soon.;Alex’s crew has a lot to do already.;Maya has another offer on her desk.;Maya keeps saying “Let me think about it.”;Sometimes the numbers just don’t fit.;Maya promises a big order later if she gets a discount now.;Maya was charged too much and wants to leave.;Maya isn’t the customer. She knows the customer and wants a share.;Maya likes the price but wants money back afterwards.;Maya got a discount the first time and expects it again.|Maya gillar redan Alex.;Maya älskar rabatter.;Maya litade på en säljare en gång och ångrade sig.;Maya är rädd att något går fel.;Maya behöver det här snart.;Alex team har redan fullt upp.;Maya har ett annat bud på bordet.;Maya säger hela tiden ”Jag ska fundera”.;Ibland går siffrorna helt enkelt inte ihop.;Maya lovar en stor order senare om hon får rabatt nu.;Maya fick betala för mycket och vill sluta.;Maya är inte kunden. Hon känner kunden och vill ha en del.;Maya gillar priset men vill ha pengar tillbaka efteråt.;Maya fick rabatt första gången och räknar med den igen.|Алекс Майе уже нравится.;Майя обожает скидки.;Однажды Майя поверила продавцу и пожалела.;Майя боится, что что-то пойдёт не так.;Майе это нужно срочно.;У команды Алекса и так много дел.;У Майи на столе лежит другое предложение.;Майя всё время говорит: «Мне надо подумать».;Иногда цифры просто не сходятся.;Майя обещает большой заказ потом, если скидка будет сейчас.;С Майи взяли лишнее, и она хочет уйти.;Майя не клиент. Она знает клиента и хочет свою долю.;Цена Майю устраивает, но потом она хочет вернуть часть денег.;В первый раз Майя получила скидку и ждёт её снова.',
  )[stories[c][0]];
const situationTip = (c) =>
  list(
    'Ask anyway, and don’t give money away just because she’s nice.;Ask what it’s worth to her before you talk price.;Ask her something before you name a price or ask her to sign.;Show proof before you name a price or ask her to sign.;Keep it short. Ask your questions early and leave time to sign.;Pushing back makes Alex’s risk climb. Pick your battles.;Show what she gets with you before you talk price. The cheapest offer doesn’t always win.;When she goes quiet, don’t chase her with a price. Ask one easy question.;Find out her top price. If nothing fits, leave as friends. That’s a win too.;A promise isn’t money. Lower the price only if she pays for the year now.;Don’t argue. Say “I hear you” before you talk about money.;Ask who really decides and what the share is before you name a price.;Cash back for what? Agree how you’ll measure the result, and put it in the contract.;The first discount was a welcome gift. Show what she got for her money before you touch the price.|Fråga ändå, och ge inte bort pengar bara för att hon är trevlig.;Fråga vad det är värt för henne innan du pratar pris.;Fråga henne något innan du nämner ett pris eller ber om underskrift.;Visa bevis innan du nämner ett pris eller ber om underskrift.;Fatta dig kort. Fråga tidigt och lämna tid för underskriften.;Att säga emot höjer Alex risk. Välj dina strider.;Visa vad hon får hos dig innan du pratar pris. Billigast vinner inte alltid.;Jaga henne inte med ett pris när hon tystnar. Ställ en enkel fråga.;Ta reda på hennes högsta pris. Om inget passar, skiljs som vänner. Det är också en vinst.;Ett löfte är inga pengar. Sänk priset bara om hon betalar hela året nu.;Säg inte emot. Säg ”Jag hör dig” innan du pratar pengar.;Fråga vem som egentligen bestämmer och hur stor delen är innan du nämner ett pris.;Pengar tillbaka för vad? Kom överens om hur resultatet mäts och skriv in det i avtalet.;Första rabatten var en välkomstgåva. Visa vad hon fick för pengarna innan du rör priset.|Всё равно спрашивайте и не дарите деньги только за хорошее отношение.;Узнайте, насколько это для неё ценно, прежде чем говорить о цене.;Спросите о чём-нибудь, прежде чем называть цену или просить подпись.;Покажите факты, прежде чем называть цену или просить подпись.;Говорите коротко. Спрашивайте в начале и оставьте время на подпись.;Споры повышают риск Алекса. Спорьте только о важном.;Покажите, что она получит именно от вас, а потом говорите о цене. Побеждает не всегда самый дешёвый.;Если она замолчала, не гонитесь за ней с ценой. Задайте один простой вопрос.;Узнайте её предел. Если ничего не подходит, расстаньтесь друзьями. Это тоже победа.;Обещание — ещё не деньги. Снижайте цену, только если она платит сразу за год.;Не спорьте. Сначала «Понимаю», потом о деньгах.;Узнайте, кто на самом деле решает и какова доля, а потом называйте цену.;Кэшбэк за что? Договоритесь, как измерить результат, и запишите это в договор.;Первая скидка была подарком. Покажите, что она получила за свои деньги, и только потом говорите о цене.',
  )[stories[c][0]];
const twistName = (c) =>
  list(
    ';She smells a discount;She wants a question first;She wants proof first;She’s running out of time;Too much for your crew;She’ll just compare prices;Too much for a quiet buyer;;A promise isn’t money;She wants to be heard first;You don’t know who decides;Cash back for what?;Now she’ll always expect it|;Hon vädrar rabatt;Hon vill få en fråga först;Hon vill se bevis först;Hon har ont om tid;För mycket för ditt team;Hon jämför bara priser;För mycket för en tyst köpare;;Ett löfte är inga pengar;Hon vill bli hörd först;Du vet inte vem som bestämmer;Pengar tillbaka för vad?;Då räknar hon alltid med det|;Она почуяла скидку;Сначала спросите её;Сначала покажите факты;У неё мало времени;Команда не справится;Она просто сравнит цены;Слишком напористо, она молчит;;Обещание — не деньги;Сначала выслушайте её;Вы не знаете, кто решает;Кэшбэк за что?;Теперь она будет ждать этого всегда',
  )[stories[c][0]];
const levelName = (k) => list('Easy;Medium;Hard|Lätt;Medel;Svår|Легко;Средне;Сложно')[k];
