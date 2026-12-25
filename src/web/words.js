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
function ability(i, j, d = 5, pack = 0) {
  if (!i && j === 3) {
    return d + '% · ' + packName(pack);
  }
  return list(
    i
      ? 'Reveal a constraint to build trust.;Check the cost of switching.;Ask for measurable results.;Push for a lower annual price.;Put the terms to a final vote.|Dela ett krav och bygg tillit.;Granska kostnaden för bytet.;Kräv mätbara resultat.;Förhandla ner årspriset.;Låt ledningen ta beslut. |Раскрыть важное ограничение.;Проверить затраты на переход.;Потребовать измеримые результаты.;Снизить годовую цену.;Запросить решение руководства.'
      : 'Find the real constraint.;Quantify the business case.;Reduce risk with trial data.;Exchange ' +
          d +
          '% for two years.;Ask for a decision today.|Hitta det verkliga hindret.;Räkna på nyttan.;Minska risk med testdata.;Ge ' +
          d +
          '% för två år.;Be om beslut i dag.|Выяснить, что мешает покупке.;Рассчитать эффект для бизнеса.;Снизить риск данными пилота.;Скидка ' +
          d +
          '% за два года.;Предложить подписать сегодня.',
  )[j];
}
const outcome = (i) =>
  list(
    'Signed deal;Progress;Stalemate;Walk away|Avtal klart;Framsteg;Dödläge;Avbrott|Подписано;Прогресс;Тупик;Отказ',
  )[i];
const finish = (s) =>
  list(
    'In progress;Deal signed;Talks ended;Time ran out|Pågår;Avtal klart;Avbrutet;Tiden är ute|Игра идёт;Договор подписан;Переговоры прерваны;Время вышло',
  )[end(s)];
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
const example = (i) =>
  i >= 3
    ? aim(i)
    : list(
        'The quote only covers licenses. Our weekend queue is the real problem.;Two teams are ready. I need six teams using it weekly by June.;Last time we lost two days of orders. We need a switch before October with no downtime.|Offerten täcker bara licenser. Det är helgkön som är problemet.;Två team är redo. Sex team måste använda systemet varje vecka i juni.;Vi förlorade två dagars ordrar sist. Vi måste byta före oktober utan avbrott.|У них в цене только лицензии. Наша главная проблема — очередь в выходные.;Две команды готовы. К июню нужно, чтобы шесть команд работали в системе каждую неделю.;В прошлый раз мы два дня не принимали заказы. Нужно перейти до октября без простоя.',
      )[i];
function say(s, i, j, d, pack = pkg(s)) {
  const c = s.c;
  const amount = money(price(s, d));
  const seen = s.log.some((e) => (i ? e.b : e.m) === j);
  const last = s.log.at(-1);
  const cut = d > 0;
  const term = cut && pack === 0 ? t('two years|två år|два года') : t('one year|ett år|один год');
  if (c >= 3 && !seen && ((!i && j < 3) || (i && j === 2))) {
    return extendedLine(s, i, j);
  }
  if (!i) {
    if (j === 0) {
      return seen
        ? t(
            'Who signs off, and what would they need to see this week?|Vem fattar beslutet och vad behöver de se den här veckan?|Кто принимает решение и что нужно показать на этой неделе?',
          )
        : list(
            'Does their quote include weekend support and migration, or just licenses?;Which teams are ready, and what would count as successful adoption?;What went wrong last time and which deadline matters most?|Ingår helgsupport och migrering i offerten eller bara licenser?;Vilka team är redo och hur mäter ni om införandet lyckas?;Vad gick fel förra gången och vilken deadline måste ni hålla?|В их цену входит миграция и поддержка в выходные или только лицензии?;Какие команды готовы и как вы оцените успех внедрения?;Что случилось в прошлый раз и какой срок для вас критичен?',
          )[c];
    }
    if (j === 1) {
      return seen
        ? t(
            'Shall we track the savings quarterly with finance?|Ska vi följa upp besparingarna varje kvartal med ekonomiavdelningen?|Будем раз в квартал проверять экономию с финансовым отделом?',
          )
        : list(
            'Switching costs $12,000. That exceeds the $9,600 first-year saving. Can we compare total costs?;Six teams saving 20 hours a month at $60 per hour gives you $86,400 a year. Does that cover the investment?;Manual work costs $4,000 per month. A September launch would save $12,000 by December.|Ett byte kostar 12 000 dollar. Det är mer än första årets besparing på 9 600. Ska vi jämföra totalkostnaden?;Sex team som sparar 20 timmar per månad till 60 dollar i timmen sparar 86 400 dollar om året. Räcker det?;Det manuella arbetet kostar 4 000 dollar i månaden. En start i september sparar 12 000 till december.|Переход стоит 12 000 долларов, а экономия за первый год — 9 600. Сравним полную стоимость?;Шесть команд сэкономят по 20 часов в месяц. При ставке 60 долларов это 86 400 в год. Этого достаточно?;Ручная работа стоит 4 000 долларов в месяц. Запуск в сентябре сэкономит 12 000 к декабрю.',
          )[c];
    }
    if (j === 2) {
      return seen
        ? t(
            'Let’s put the trial results and a 90-day review into the contract.|Vi skriver in testresultaten och en uppföljning efter 90 dagar i avtalet.|Закрепим показатели пилота в договоре и проверим их через 90 дней.',
          )
        : list(
            'In your trial, weekend response time fell from six hours to two. I can share the logs.;Both pilot teams reached 90% weekly usage after training. We can repeat those workshops.;Our test migration took 90 minutes while orders kept flowing. Here’s the cutover log.|I ert test sjönk svarstiden på helger från sex timmar till två. Jag kan visa loggarna.;Efter utbildningen använde 90 % i båda testteamen verktyget varje vecka. Vi kan upprepa upplägget.;Testmigreringen tog 90 minuter utan att stoppa ordrar. Här är loggen.|В пилоте время ответа в выходные сократилось с шести часов до двух. Покажу отчёт.;После обучения в обеих командах 90% сотрудников использовали систему каждую неделю. Повторим обучение.;Тестовый перенос занял 90 минут без остановки заказов. Вот журнал перехода.',
          )[c];
    }
    if (j === 3) {
      return t(
        'If you ' +
          condition(pack) +
          ', I can offer ' +
          amount +
          ' per year. Would that work?|Om ni ' +
          condition(pack) +
          ' kan vi erbjuda ' +
          amount +
          ' per år. Fungerar det?|Если вы ' +
          condition(pack) +
          ', предложу ' +
          amount +
          ' в год. Подойдёт?',
      );
    }
    return t(
      'Can we sign today at ' +
        amount +
        ' per year for ' +
        term +
        ' and start on Monday?|Kan vi skriva på i dag för ' +
        amount +
        ' per år i ' +
        term +
        ' och börja på måndag?|Подпишем сегодня договор на ' +
        term +
        ' по цене ' +
        amount +
        ' в год и начнём в понедельник?',
    );
  }
  const ask = money(price(s, Math.min(15, Math.max(goals[c], d + 5))));
  if (j === 0) {
    return seen
      ? t(
          'Finance will sign once we agree on the success measures.|Ekonomichefen skriver på när vi enats om hur vi mäter resultatet.|Финансовый директор подпишет, когда согласуем критерии успеха.',
        )
      : example(c);
  }
  if (j === 1) {
    return t(
      'Can you show the first-year return after training and setup costs?|Hur stor blir avkastningen första året efter utbildning och införande?|Какова отдача за первый год с учётом затрат на обучение и внедрение?',
    );
  }
  if (j === 2) {
    return s.pending?.m === 2 || flags(s).proof
      ? t(
          'Can we verify those results in the contract with a 90-day review?|Kan vi skriva in en kontroll av resultaten efter 90 dagar i avtalet?|Закрепим в договоре проверку результатов через 90 дней?',
        )
      : list(
          'Can you show weekend response times from the trial?;What percentage of the pilot teams still use it weekly?;Can I see proof that orders kept flowing during the test?|Kan ni visa svarstider på helger under testet?;Hur stor andel av testteamen använder det varje vecka?;Kan ni visa att ordrarna fortsatte komma in under testet?|Покажете время ответа в выходные во время пилота?;Какая доля сотрудников всё ещё использует систему каждую неделю?;Можете подтвердить, что во время теста заказы принимались без перерыва?',
        )[c];
  }
  if (j === 3) {
    return d >= 15
      ? t(
          'At this price, can you include quarterly reviews?|Kan ni inkludera kvartalsvisa uppföljningar till det här priset?|Включите ежеквартальные проверки в эту цену?',
        )
      : t(
          'I could defend ' +
            ask +
            ' a year internally. Can you get closer?|Jag kan motivera ' +
            ask +
            ' om året internt. Kan ni närma er det?|Я могу обосновать цену ' +
            ask +
            ' в год. Сможете приблизиться к этой сумме?',
        );
  }
  return t(
    'I’ll submit ' +
      amount +
      ' a year for ' +
      term +
      ' for approval today. Can you hold the offer?|Jag begär godkännande för ' +
      amount +
      ' per år i ' +
      term +
      ' i dag. Står erbjudandet kvar?|Сегодня отправлю на согласование договор на ' +
      term +
      ' по цене ' +
      amount +
      ' в год. Зафиксируете условия?',
  );
}
const effect = (i, j) =>
  list(
    i
      ? 'Sharing a priority improves future proposals and reduces pressure at closing.;A cost challenge rewards a quantified answer. The seller still needs to show value.;Verification rewards evidence now or in the next round.;A counteroffer makes a trade more effective this round and next, with higher exit risk.;Only this move can produce a signature. Approval depends on evidence, price and trust.|Ett uttalat behov förbättrar kommande förslag och minskar pressen vid avslut.;En kostnadsfråga gynnar konkreta siffror. Säljaren behöver visa nyttan.;En kontroll gynnar bevis nu eller i nästa runda.;Ett motbud gynnar villkorsbyte nu och nästa runda men ökar risken för avbrott.;Bara detta drag kan ge ett avtal. Beslutet beror på bevis, pris och tillit.|Раскрытая цель улучшает будущие предложения и снижает давление при закрытии.;Для проверки затрат нужен расчёт. Продавцу важно показать выгоду.;Проверка повышает ценность доказательств сейчас и в следующем раунде.;Встречная цена усиливает обмен условиями сейчас и в следующем раунде, но повышает риск отказа.;Только этот ход позволяет подписать договор. Решение зависит от фактов, цены и доверия.'
      : 'A question works best when the buyer shares a specific constraint.;A financial case addresses the buyer’s ROI challenge and helps future rounds.;Proof lowers exit risk and improves the chance of approval later.;A concession needs a specific commitment in return.;A close works best after discovery and evidence. Asking early risks a walkout.|En fråga fungerar bäst när köparen delar ett konkret behov.;En kalkyl svarar på lönsamhetsfrågan och hjälper i senare rundor.;Bevis minskar risken för avbrott och underlättar senare godkännande.;Kräv ett tydligt åtagande i utbyte mot en rabatt.;Avslut fungerar bäst efter behovsanalys och bevis. För tidig press kan avbryta samtalet.|Вопрос особенно полезен, если покупатель раскрывает ограничение.;Финансовый расчёт отвечает на вопрос об окупаемости и помогает в следующих раундах.;Факты снижают риск отказа и облегчают согласование.;За уступку запросите конкретное обязательство.;К закрытию лучше переходить после уточнения потребностей и проверки фактов. Давление грозит отказом.',
  )[j];
const fallback = (c) =>
  list(
    'Switch to the rival at $38,400 plus $12,000 migration. Weekend coverage is extra.;Keep two pilot teams and defer the six-team expansion until June.;Keep the current process at $4,000 per month until the peak season is over.|Byt leverantör för 38 400 dollar plus 12 000 för flytten. Helgsupport tillkommer.;Behåll två pilotteam och skjut upp övriga sex team till juni.;Fortsätt manuellt för 4 000 dollar i månaden tills högsäsongen är över.|Перейти к конкуренту за 38 400 долларов плюс 12 000 за миграцию. Поддержка по выходным отдельно.;Оставить две пилотные команды, отложить расширение на шесть команд до июня.;Сохранить текущий процесс за 4 000 долларов в месяц до конца высокого сезона.',
  )[c];
const lens = (i, j, c) => {
  if (i) {
    return (
      '<b>' +
      [
        'Negotiation Genius',
        'Persuasive Business Proposals',
        'The Point of the Deal',
        'Dealmaking',
        '3-D Negotiation',
      ][j] +
      '</b> · ' +
      list(
        'Explain the constraint without giving away your ceiling.;Ask the seller to include switching costs in the return.;Name the person who will verify delivery.;Compare the terms with your fallback option.;Agree who can sign and what they must verify.|Förklara behovet utan att avslöja pristaket.;Begär en kalkyl som inkluderar kostnaden för bytet.;Utse den som kontrollerar leveransen.;Jämför villkoren med ditt alternativ.;Bestäm vem som får skriva på och vad som krävs.|Объясните ограничение, не раскрывая предельную цену.;Попросите учесть стоимость перехода при расчёте выгоды.;Назначьте ответственного за приёмку.;Сравните предложение с запасным вариантом.;Уточните, кто подписывает договор и что нужно проверить.',
      )[j]
    );
  }
  const k = i ? [0, 1, 2, 3, 4][j] : j;
  return (
    '<b>' +
    [
      'Getting to Yes',
      'Million Dollar Consulting Proposals',
      'The Point of the Deal',
      'Good for You, Great for Me',
      '3-D Negotiation',
    ][k] +
    '</b> · ' +
    list(
      'Look behind the opening position. What problem would remain after a discount?;Tie the price to a measurable result. Ask who owns the baseline.;Agree on a 90-day check with the implementation team. Measure ' +
        needs(c) +
        '.;Trade a price reduction for a longer commitment. Calculate the annual cost before conceding.;Bring the budget owner into the decision. What evidence would unblock approval?|Undersök vad som ligger bakom kravet. Vad kvarstår efter en rabatt?;Knyt priset till ett mätbart resultat. Vem ansvarar för utgångsvärdet?;Bestäm en kontroll efter 90 dagar med införandeteamet. Mät ' +
        needs(c) +
        '.;Byt rabatt mot längre bindningstid. Räkna på årskostnaden innan du ger efter.;Involvera budgetansvarig. Vilket underlag krävs för godkännande?|Узнайте, что стоит за требованием. Какая проблема останется после скидки?;Свяжите цену с измеримым результатом. Кто отвечает за исходные данные?;Договоритесь с командой внедрения о проверке через 90 дней. Метрика — ' +
        needs(c) +
        '.;Обменяйте скидку на более долгий срок. Рассчитайте стоимость уступки за год.;Подключите владельца бюджета. Какие данные нужны для одобрения?',
    )[k]
  );
};
const packName = (k) =>
  list(
    'Two-year commitment;Annual prepayment;Minimum volume;Phased launch;Consolidated orders;Fixed scope;Self-service onboarding;90-day performance review;Reference interview;Standard support|Två års bindning;Årsbetalning i förskott;Minimivolym;Etappvis start;Samlade beställningar;Fast omfattning;Egen introduktion;Uppföljning efter 90 dagar;Referensintervju;Standardsupport|Договор на два года;Годовая предоплата;Минимальный объём;Поэтапный запуск;Объединение заказов;Фиксированный объём;Самостоятельный запуск;Проверка через 90 дней;Интервью для кейса;Стандартная поддержка',
  )[k];
const condition = (k) =>
  list(
    'commit for two years;pay for the year upfront;guarantee the agreed minimum volume;commit to three rollout stages;combine orders into one monthly batch;freeze the scope before kickoff;handle onboarding internally;commit a team to a 90-day performance review;give us a reference interview after a successful pilot;use standard support hours|binder er i två år;betalar ett år i förskott;garanterar avtalad minimivolym;förbinder er till tre införandesteg;samlar alla beställningar en gång i månaden;låser omfattningen före start;sköter introduktionen internt;avsätter ett team för uppföljning efter 90 dagar;ställer upp på en intervju efter ett lyckat test;väljer ordinarie supporttider|заключите договор на два года;внесёте предоплату за год;гарантируете минимальный объём;согласуете три этапа внедрения;объедините заказы в одну партию в месяц;зафиксируете объём до начала работ;сами проведёте обучение;выделите команду для проверки через 90 дней;дадите интервью после успешного пилота;выберете стандартный график поддержки',
  )[k];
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
function extendedLine(s, i, j) {
  const c = s.c;
  const benefit = money(deals[c][8]);
  const delta = money(deals[c][8] - price(s));
  const measure = needs(c);
  if (!i && j === 0) {
    return t(
      'What would finance need to see to approve this? Is the pilot benchmark enough?|Vad behöver ekonomiavdelningen se för att godkänna köpet? Räcker testresultaten?|Что нужно показать финансистам для согласования? Достаточно результатов пилота?',
    );
  }
  if (!i && j === 1) {
    return t(
      'At full adoption we estimate ' +
        benefit +
        ' a year in benefits, or ' +
        delta +
        ' after our fee, before setup costs.|Vid full användning räknar vi med en årlig nytta på ' +
        benefit +
        ', alltså ' +
        delta +
        ' efter vår avgift men före startkostnader.|При полном внедрении ожидаем эффект ' +
        benefit +
        ' в год. За вычетом нашей цены остаётся ' +
        delta +
        ' до учёта затрат на запуск.',
    );
  }
  if (!i && j === 2) {
    return (
      t('Pilot results|Testresultat|Результаты пилота') +
      ' · ' +
      metric(c) +
      '. ' +
      t(
        'Can we use that as the 90-day target?|Kan vi använda det som mål efter 90 dagar?|Возьмём это за цель на первые 90 дней?',
      )
    );
  }
  if (i && j === 2) {
    return (
      t(
        'How will we verify the pilot result at full scale?|Hur ska vi kontrollera resultatet i full skala?|Как проверим результат после полного запуска?',
      ) +
      ' ' +
      measure +
      '?'
    );
  }
}
function hint(s, n) {
  const a = list(
    'Our finance director has asked to join the final call.;The operations lead postponed the last rollout. This time she has the final say.;I keep hearing “How soon will we see an improvement?”;The last supplier overpromised. Nobody wants that risk again.|Ekonomichefen vill vara med på sista mötet.;Driftchefen sköt upp införandet sist. Nu har hon sista ordet.;Alla frågar hur snart vi kan se en förbättring.;Förra leverantören lovade för mycket. Ingen vill ta den risken igen.|Финансовый директор попросил подключиться к последней встрече.;Руководитель операций отложила прошлый запуск. Сейчас решение за ней.;Все спрашивают, как скоро мы увидим улучшение.;Прошлый поставщик обещал слишком много. Мы не готовы снова рисковать.',
  );
  const b = list(
    'The only signature we’re missing is the budget owner’s.;It’s the people running the service who can veto this.;We have one quarter to demonstrate a result.;We got burned by a surprise last year. I need a safety net.|Det enda som saknas är budgetägarens underskrift.;Det är driftteamet som kan stoppa affären.;Vi har ett kvartal på oss att visa resultat.;Vi fick en obehaglig överraskning i fjol. Vi behöver ett skyddsnät.|Нам не хватает только подписи владельца бюджета.;Именно те, кто отвечает за работу сервиса, могут заблокировать сделку.;У нас один квартал, чтобы показать результат.;В прошлом году нас подвели. Теперь нужна страховка.',
  );
  return (s.variant ? b : a)[n];
}
const pitches = (n) =>
  list(
    'Show finance a 90-day payback model.;Offer finance a spending cap and a review before renewal.;Give operations a phased launch with a first-month target.;Give operations a rollback plan and service guarantees.|Visa ekonomiavdelningen en 90-dagars återbetalningskalkyl.;Ge ekonomiavdelningen ett kostnadstak och en översyn före förnyelse.;Ge driftteamet en etappstart med mål för första månaden.;Ge driftteamet en återställningsplan och servicegarantier.|Показать финансистам расчёт окупаемости за 90 дней.;Предложить финансистам лимит расходов и проверку перед продлением.;Предложить операционной команде поэтапный запуск с целью на первый месяц.;Предложить операционной команде план отката и гарантии сервиса.',
  )[n];
const meetingTitle = () => t('Decision meeting|Beslutsmöte|Решающая встреча');
const notesTitle = () => t('Case notes|Ledtrådar|Улики');

// A regular card is one possible way of expressing a conversation intent.
const variants = [
  [
    [
      [
        'Trace the pain|Hitta problemet|Найти проблему',
        'Where did the process break down last time?|Var gick det snett förra gången?|На каком этапе в прошлый раз всё пошло не так?',
      ],
      [
        'Budget ceiling|Budgettak|Предел бюджета',
        'What is the highest annual price you could approve?|Vilket är det högsta årspris ni kan godkänna?|Какую максимальную сумму в год вы готовы одобрить?',
      ],
      [
        'Map the decision|Beslutsväg|Путь решения',
        'Whose objection could still stop this, even if you agree?|Vem kan stoppa affären även om du säger ja?|Кто может остановить сделку, даже если вы согласны?',
      ],
      [
        'Price first|Priset först|Сразу о цене',
        'Would you take another call if I got you a better price?|Tar du ett möte till om jag sänker priset?|Если я снижу цену, вы согласитесь на ещё один звонок?',
      ],
    ],
    [
      [
        'Cost of delay|Kostnad för väntan|Цена задержки',
        'What would another quarter of this problem cost your team?|Vad kostar problemet er under ett kvartal till?|Во что обойдётся вашей команде ещё один квартал с этой проблемой?',
      ],
      [
        'Payback test|Återbetalning|Окупаемость',
        'If the pilot pays for itself this year, is price still the blocker?|Om piloten betalar sig i år, är priset då fortfarande ett hinder?|Если пилот окупится за год, цена останется препятствием?',
      ],
    ],
    [
      [
        'Agree a test|Enas om test|Критерий теста',
        'Could we run a trial on your data with a pass mark you choose?|Kan vi testa med era data och en gräns ni väljer?|Проверим на ваших данных с вашим критерием успеха?',
      ],
      [
        'Audit the data|Granska data|Проверка данных',
        'Let’s compare your records with the pilot results line by line.|Vi jämför era siffror med pilotresultatet rad för rad.|Давайте построчно сверим ваши данные с результатами пилота.',
      ],
    ],
    [
      [
        'Trade terms|Byt villkor|Обмен условиями',
        'At $A a year I would need $P in return. Is that a fair trade?|För $A per år behöver jag $P i gengäld. Är det rimligt?|За $A в год встречное условие — $P. Договорились?',
      ],
      [
        'Final price|Slutpris|Последняя цена',
        'With $P, $A per year is my limit. Can you decide today?|Med $P är $A per år min gräns. Kan ni bestämma er i dag?|С условием «$P» мой предел — $A в год. Решите сегодня?',
      ],
    ],
    [
      [
        'Check blockers|Sista hinder|Что мешает',
        'Before we sign at $A, what still worries you?|Vad oroar er inför ett avtal på $A?|Что ещё вас беспокоит перед подписанием на $A?',
      ],
      [
        'Ask for a yes|Be om ett ja|Прямой вопрос',
        'We have $A on the table. Will you sign before we leave today?|Budet är $A. Skriver ni på innan vi går i dag?|Предложение — $A. Подпишете до конца этой встречи?',
      ],
    ],
  ],
  [
    [
      [
        'Name a risk|Beskriv risk|Назвать риск',
        'Our team can’t absorb another failed rollout. How would you protect us?|Vi klarar inte en misslyckad start till. Hur skyddar ni oss?|Мы не переживём ещё один неудачный запуск. Как вы нас защитите?',
      ],
      [
        'Reveal a deadline|Visa tidsgräns|Открыть сроки',
        'Our renewal is due this month. We need an answer this week.|Vi förnyar den här månaden. Vi behöver besked i veckan.|Продление уже в этом месяце. Нужен ответ на этой неделе.',
      ],
    ],
    [
      [
        'Hidden costs|Dolda kostnader|Скрытые расходы',
        'Who pays for training and migration in year one?|Vem betalar för utbildning och migrering första året?|Кто платит за обучение и миграцию в первый год?',
      ],
      [
        'Challenge savings|Ifrågasätt nyttan|Оспорить выгоду',
        'Take out the optimistic assumptions. What savings remain?|Ta bort de optimistiska antagandena. Vad sparar vi då?|Без оптимистичных допущений сколько мы сэкономим?',
      ],
    ],
    [
      [
        'Ask a reference|Be om referens|Запросить отзыв',
        'Can we talk to a customer who has already done this?|Kan vi prata med en kund som redan gjort det här?|Можно поговорить с клиентом, который это уже внедрил?',
      ],
      [
        'Demand a test|Kräv ett test|Потребовать тест',
        'No signature until we reproduce the results ourselves.|Inget avtal innan vi själva kan upprepa resultaten.|Не подпишем, пока сами не повторим результаты.',
      ],
    ],
    [
      [
        'Swap scope|Ändra omfattning|Изменить объём',
        'Could we cut the first phase instead of paying for unused capacity?|Kan vi minska första etappen så vi slipper betala för outnyttjad kapacitet?|Сократим первый этап, чтобы не платить за лишние мощности?',
      ],
      [
        'Hold the line|Stå fast|Стоять на своём',
        'Beat the other bid or we renew with our current supplier.|Slå det andra budet, annars förlänger vi med nuvarande leverantör.|Предложите выгоднее, иначе продлим договор с текущим поставщиком.',
      ],
    ],
    [
      [
        'Joint sign-off|Gemensamt beslut|Совместная подпись',
        'I’ll ask finance and operations to review $A together today.|Jag ber ekonomi och drift att granska $A tillsammans i dag.|Сегодня попрошу финансы и операционный отдел вместе утвердить $A.',
      ],
      [
        'Fast approval|Snabbt beslut|Быстрое решение',
        'I’ll ask for an immediate decision on $A. Can you hold the start date?|Jag begär beslut om $A direkt. Kan ni hålla startdatumet?|Прошу немедленно утвердить $A. Сохраните дату запуска?',
      ],
    ],
  ],
];
const rewards = [
  [
    [
      'Decision maker|Beslutsfattare|Лицо с правом подписи',
      'You identified who decides.|Du vet vem som beslutar.|Вы узнали, кто принимает решение.',
    ],
    [
      'Priority close|Avgörande behov|Ключевой довод',
      'You uncovered the deciding priority.|Du hittade det avgörande behovet.|Вы узнали главный приоритет.',
    ],
  ],
  [
    [
      'Verify impact|Verifiera nyttan|Проверить эффект',
      'The seller put evidence on the table.|Säljaren tog fram underlag.|Продавец представил доказательства.',
    ],
    [
      'Trade leverage|Förhandlingsläge|Встречное условие',
      'The seller revealed a concession.|Säljaren erbjöd en eftergift.|Продавец предложил уступку.',
    ],
  ],
];
function faceTitle(i, j, v = 0) {
  return v >= 5 ? t(rewards[i][v - 5][0]) : v ? t(variants[i][j][v - 1][0]) : label(i, j);
}
function speech(s, i, j, d, pack, v = 0) {
  if (!v) {
    return say(s, i, j, d, pack);
  }
  if (v < 5) {
    return t(variants[i][j][v - 1][1])
      .replace('$A', money(price(s, d)))
      .replace('$P', packName(pack).toLocaleLowerCase());
  }
  if (i) {
    return v === 5
      ? t(
          'Can you translate that evidence into first-year savings net of fees?|Kan ni räkna om underlaget till besparingar efter avgifter första året?|Пересчитайте эти данные в экономию за первый год за вычетом платежей.',
        )
      : t(
          'If we accept that commitment, can you lock this price through renewal?|Om vi går med på det, kan ni låsa priset även vid förnyelse?|Если мы примем условие, сохраните цену при продлении?',
        );
  }
  if (v === 5) {
    return clues(s).includes(0)
      ? t(
          'What will your finance director need to approve this?|Vad behöver er ekonomichef för att godkänna det här?|Что понадобится финансовому директору для согласования?',
        )
      : t(
          'Can we bring operations in to agree the rollout plan?|Kan vi ta med driftchefen för att enas om införandet?|Подключим операционного директора, чтобы согласовать внедрение?',
        );
  }
  return clues(s).includes(2)
    ? t(
        'If we guarantee the start date in writing, can we sign today?|Om vi garanterar startdatumet skriftligt, kan vi skriva på i dag?|Если письменно гарантируем дату запуска, подпишем сегодня?',
      )
    : t(
        'With a rollback clause in the contract, are you ready to sign?|Kan ni skriva på om avtalet garanterar återställning?|Если закрепим возможность отката в договоре, вы готовы подписать?',
      );
}
// Shared by the board and the card texts.
const riskName = (i) =>
  i ? t('Maya’s risk|Mayas risk|Риск Майи') : t('Alex’s risk|Alex risk|Риск Алекса');
const trustOf = (i) =>
  i
    ? t('Maya’s trust|Mayas förtroende|Доверие Майи')
    : t('Alex’s trust|Alex förtroende|Доверие Алекса');
const plus = (v) => (v > 0 ? '+' + v : String(v));
