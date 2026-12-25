import { at } from './at';
import type { Deal, Level, StoryRules } from './types';

// price, two numbers that are no longer used, account, product, measure, baseline, pilot, annual benefit, fallback
export const deals: readonly Deal[] = [
  [48000, 5, 0],
  [72000, 10, 3],
  [36000, 5, 7],
  [
    96000,
    10,
    4,
    'Linden',
    'Pack the right order|Packa rätt varor|Собрать заказ без ошибок',
    'Wrong items packed|Felpackade varor|Ошибки при сборке',
    '3.8%',
    '1.4%',
    142000,
    'hire a few extra packers|ta in några extra packare|нанять ещё пару упаковщиков',
  ],
  [
    54000,
    5,
    5,
    'Cobalt',
    'No more empty trucks|Inga fler tomma lastbilar|Грузовики без пустых рейсов',
    'Trips with an empty truck|Körning med tom bil|Пробег без груза',
    '22%',
    '14%',
    86000,
    'stay with the firm that plans our trips|behålla firman som planerar våra körningar|остаться с теми, кто сейчас планирует рейсы',
  ],
  [
    180000,
    15,
    2,
    'Aster',
    'Keep the food cold|Håll maten kall|Чтобы еда не портилась',
    'Food thrown away|Mat som slängs|Выброшенные продукты',
    '6%',
    '2%',
    250000,
    'just buy a few thermometers|bara köpa några termometrar|просто купить несколько термометров',
  ],
  [
    24000,
    5,
    6,
    'Birch',
    'Hire people faster|Anställ snabbare|Быстрее находить людей',
    'Days to find someone|Dagar för att hitta någon|Дней на поиск человека',
    '42',
    '30',
    39000,
    'let an agency find people for us|låta en byrå hitta folk åt oss|доверить поиск агентству',
  ],
  [
    84000,
    10,
    3,
    'Sund',
    'Fair work shifts|Rättvisa arbetspass|Удобный график смен',
    'Overtime|Övertid|Переработки',
    '18%',
    '11%',
    125000,
    'plan the shifts in our payroll program|planera passen i lönesystemet|составлять смены в зарплатной программе',
  ],
  [
    39000,
    10,
    8,
    'Orion',
    'Training for new bosses|Kurs för nya chefer|Курс для новых начальников',
    'Bosses who stay|Chefer som stannar|Начальники, которые остались',
    '74%',
    '85%',
    60000,
    'let our old bosses teach the new ones|låta våra gamla chefer lära upp de nya|поручить обучение опытным начальникам',
  ],
  [
    64000,
    5,
    1,
    'Forge',
    'Bills that sort themselves|Räkningar som sköter sig själva|Счета без бумажной возни',
    'Cost to handle one bill|Kostnad per räkning|Обработка одного счёта',
    '$9',
    '$4',
    105000,
    'pay someone else to type them in|betala någon annan för att skriva in dem|заплатить, чтобы их вводили за нас',
  ],
  [
    126000,
    10,
    7,
    'Vega',
    'Finish the books faster|Snabbare bokslut|Быстрее закрывать месяц',
    'Days to finish the books|Dagar till bokslut|Дней на закрытие месяца',
    '10',
    '5',
    180000,
    'fix up our old system|rusta upp vårt gamla system|подлатать старую систему',
  ],
  [
    45000,
    5,
    9,
    'Cedar',
    'Get your money back faster|Snabbare pengar för utlägg|Быстрее возвращать расходы',
    'Late expense reports|Sena utlägg|Отчёты с опозданием',
    '31%',
    '9%',
    59000,
    'keep using paper forms|fortsätta med papperslappar|и дальше заполнять бумажки',
  ],
  [
    132000,
    15,
    4,
    'Terra',
    'Switch to electric vans|Byt till elbilar|Перейти на электромобили',
    'Cost to drive 1 km|Kostnad per kilometer|Цена одного километра',
    '$0.18',
    '$0.09',
    205000,
    'keep our old vans a bit longer|behålla de gamla bilarna ett tag till|ещё поездить на старых машинах',
  ],
  [
    28000,
    5,
    0,
    'Harbor',
    'A house that saves power|Ett hus som sparar ström|Дом, который экономит ток',
    'Power used per month|Ström per månad|Электричество за месяц',
    '54 MWh',
    '41 MWh',
    44000,
    'just change the thermostats|bara byta termostater|просто поменять термостаты',
  ],
  [
    210000,
    10,
    7,
    'Polar',
    'Fix machines before they stop|Laga maskinen innan den stannar|Чинить станки до поломки',
    'Time the machines stand still|Tid då maskinerna står still|Простой станков',
    '11%',
    '4%',
    340000,
    'hire more mechanics|anställa fler mekaniker|нанять больше механиков',
  ],
  [
    75000,
    10,
    2,
    'Luma',
    'No more empty shelves|Inga tomma hyllor|Полки, которые не пустеют',
    'Sold-out items|Slutsålda varor|Закончившиеся товары',
    '14%',
    '6%',
    110000,
    'try it in one shop on our own|testa själva i en butik|сами попробовать в одном магазине',
  ],
  [
    32000,
    5,
    8,
    'Maple',
    'Customers who come back|Kunder som kommer tillbaka|Чтобы покупатели возвращались',
    'Customers who buy again|Kunder som köper igen|Покупают снова',
    '28%',
    '37%',
    48000,
    'keep handing out coupons|fortsätta dela ut kuponger|и дальше раздавать купоны',
  ],
  [
    104000,
    10,
    5,
    'Opal',
    'Easy returns|Enkla returer|Возврат без хлопот',
    'Cost of one return|Kostnad per retur|Цена одного возврата',
    '$14',
    '$8',
    157000,
    'ask the delivery firm for a lower price|be budfirman sänka priset|попросить скидку у службы доставки',
  ],
  [
    156000,
    10,
    3,
    'Kite',
    'Faster app updates|Snabbare uppdateringar|Быстрее обновлять приложение',
    'Time to put an update online|Tid för en uppdatering|Время на обновление',
    '75 min',
    '18 min',
    238000,
    'keep renting our old server room|fortsätta hyra vårt gamla serverrum|и дальше снимать старую серверную',
  ],
  [
    66000,
    5,
    9,
    'Nexus',
    'Less waiting for programmers|Mindre väntan för programmerare|Меньше ждать программистам',
    'Time to build the app|Tid för att bygga appen|Время на сборку приложения',
    '23 min',
    '7 min',
    107000,
    'buy faster computers|köpa snabbare datorer|купить компьютеры побыстрее',
  ],
  [
    92000,
    15,
    6,
    'Slate',
    'Find the bugs first|Hitta felen före kunderna|Найти ошибки раньше клиентов',
    'Bugs in each update|Fel per uppdatering|Ошибок в обновлении',
    '17',
    '6',
    135000,
    'hire two testers|anställa två testare|нанять двух тестировщиков',
  ],
  [
    49000,
    5,
    8,
    'Nova',
    'A party that brings customers|En fest som ger kunder|Праздник, который приводит клиентов',
    'People who want to know more|Personer som vill veta mer|Заинтересовались',
    '81',
    '137',
    72000,
    'just do it as video calls|köra allt som videomöten|провести всё по видеосвязи',
  ],
  [
    118000,
    10,
    1,
    'Muse',
    'Ads that work|Reklam som fungerar|Реклама, которая работает',
    'Cost to win one customer|Kostnad per ny kund|Цена одного нового клиента',
    '$95',
    '$62',
    168000,
    'stay with our ad agency|behålla vår reklambyrå|остаться со своим агентством',
  ],
  [
    56000,
    10,
    2,
    'Echo',
    'Training for sellers|Träning för säljare|Тренировки для продавцов',
    'Deals won|Affärer vi vinner|Выигранные сделки',
    '18%',
    '26%',
    95000,
    'let our best sellers teach the rest|låta våra bästa säljare lära de andra|поручить обучение лучшим продавцам',
  ],
  [
    135000,
    10,
    4,
    'Dune',
    'Cheaper boxes|Billigare kartonger|Коробки подешевле',
    'Cost to pack one order|Kostnad per paket|Упаковка одного заказа',
    '$2.10',
    '$1.56',
    189000,
    'buy from two box makers|köpa från två kartongfirmor|покупать у двух поставщиков',
  ],
  [
    38000,
    5,
    7,
    'Fjord',
    'Fix it the same day|Laga det samma dag|Починить в тот же день',
    'Hours until it is fixed|Timmar tills det är lagat|Часов до починки',
    '48',
    '14',
    57000,
    'keep our local repair crew|behålla våra vanliga reparatörer|оставить своих мастеров',
  ],
  [
    87000,
    15,
    0,
    'Amber',
    'Rent the big machines|Hyr de stora maskinerna|Большие машины напрокат',
    'Time the machines are in use|Tid då maskinerna används|Машины в работе',
    '51%',
    '78%',
    115000,
    'buy used machines|köpa begagnade maskiner|купить подержанные машины',
  ],
  [
    112000,
    10,
    5,
    'Iris',
    'Speak every language|Prata alla språk|Говорить на всех языках',
    'Cost per word|Kostnad per ord|Цена за слово',
    '$0.21',
    '$0.14',
    163000,
    'use fewer languages|ha färre språk|обойтись меньшим числом языков',
  ],
  [
    26000,
    5,
    6,
    'Brook',
    'Book trips without the fuss|Boka resor utan krångel|Поездки без хлопот',
    'Fee per booking|Avgift per bokning|Сбор за одну поездку',
    '$38',
    '$17',
    35000,
    'book the trips ourselves|boka resorna själva|бронировать самим',
  ],
  [
    240000,
    15,
    3,
    'Helix',
    'One list instead of two|En lista i stället för två|Один список вместо двух',
    'Things typed in twice|Sådant som skrivs in två gånger|Записано дважды',
    '13%',
    '2%',
    381000,
    'wait another year|vänta ett år till|подождать ещё год',
  ],
  [
    58000,
    5,
    4,
    'Comet',
    'Phones that never drop|Telefoner som aldrig bryts|Связь без обрывов',
    'Dropped calls|Avbrutna samtal|Оборванные звонки',
    '9%',
    '2%',
    82000,
    'take the cheaper offer we already have|ta det billigare budet vi redan fått|взять предложение подешевле, которое у нас уже есть',
  ],
  [
    42000,
    10,
    2,
    'Basil',
    'Good lunch at work|God lunch på jobbet|Вкусный обед на работе',
    'Food left on the plate|Mat som blir kvar|Недоеденная еда',
    '22%',
    '8%',
    61000,
    'order from the other kitchen|beställa från det andra köket|заказывать на другой кухне',
  ],
  [
    148000,
    10,
    7,
    'Titan',
    'Keep the building safe|Håll huset tryggt|Охрана без ложных тревог',
    'False alarms a month|Falsklarm per månad|Ложных тревог в месяц',
    '14',
    '3',
    210000,
    'go with the other security firm|välja den andra vaktfirman|выбрать другую охранную фирму',
  ],
  [
    36000,
    5,
    3,
    'Willow',
    'A website people like|En webbplats folk gillar|Сайт, который нравится',
    'Visitors who buy|Besökare som köper|Посетители, которые покупают',
    '1.2%',
    '2.6%',
    58000,
    'leave it the way it is|låta den vara som den är|оставить всё как есть',
  ],
  [
    78000,
    10,
    5,
    'Quartz',
    'Find anything in seconds|Hitta allt på ett ögonblick|Всё под рукой на складе',
    'Time to find one item|Tid att hitta en vara|Поиск одного товара',
    '12 min',
    '3 min',
    118000,
    'look at it again next spring|titta på det igen till våren|вернуться к этому весной',
  ],
  [
    124000,
    10,
    3,
    'Falcon',
    'Visits that start on time|Besök som börjar i tid|Визиты без опозданий',
    'Visits that start late|Besök som börjar sent|Визиты с опозданием',
    '27%',
    '9%',
    186000,
    'keep phoning each other|fortsätta ringa varandra|и дальше созваниваться',
  ],
  [
    22000,
    5,
    9,
    'Pebble',
    'A faster checkout|En snabbare kassa|Быстрая касса',
    'Time to pay|Tid att betala|Время на оплату',
    '4 min',
    '1 min',
    31000,
    'keep our old till|behålla vår gamla kassa|оставить старую кассу',
  ],
  [
    46000,
    10,
    4,
    'Cargo',
    'Parcels by bike|Paket med cykel|Посылки на велосипеде',
    'Cost per parcel|Kostnad per paket|Цена одной посылки',
    '$7',
    '$5',
    64000,
    'let our own staff drop them off|låta personalen lämna dem|поручить доставку своим сотрудникам',
  ],
  [
    96000,
    10,
    5,
    'Summit',
    'Clean offices every morning|Rena kontor varje morgon|Чистый офис каждое утро',
    'Complaints a month|Klagomål per månad|Жалоб в месяц',
    '19',
    '5',
    131000,
    'share the cleaning between us|dela på städningen själva|убираться по очереди самим',
  ],
  [
    18000,
    5,
    2,
    'Daisy',
    'Fresh flowers every week|Färska blommor varje vecka|Свежие цветы каждую неделю',
    'Days they stay fresh|Dagar de håller sig fina|Сколько дней стоят',
    '4',
    '9',
    26000,
    'buy them at the market|köpa dem på torget|покупать их на рынке',
  ],
  [
    34000,
    10,
    2,
    'Rocket',
    'T-shirts for the whole team|Tröjor till hela laget|Футболки для всей команды',
    'Colours that fade|Färger som bleknar|Выцветшие цвета',
    '16%',
    '3%',
    47000,
    'order them online|beställa dem på nätet|заказать в интернете',
  ],
  [
    88000,
    10,
    4,
    'Ocean',
    'Good coffee in every office|Gott kaffe på alla kontor|Хороший кофе в каждом офисе',
    'Coffee poured away|Kaffe som hälls ut|Вылитый кофе',
    '21%',
    '6%',
    124000,
    'buy our own machines|köpa egna maskiner|купить свои кофемашины',
  ],
  [
    27000,
    5,
    9,
    'Mango',
    'Internet that just works|Internet som bara funkar|Интернет, который просто работает',
    'Hours offline a month|Timmar utan nät per månad|Часов без сети в месяц',
    '9',
    '1',
    41000,
    'switch to someone else|byta till någon annan|уйти к другому',
  ],
  [
    52000,
    10,
    9,
    'Violet',
    'Phone plans for everyone|Mobilabonnemang till alla|Мобильная связь для всех',
    'Bills with mistakes|Räkningar med fel|Счета с ошибками',
    '12%',
    '1%',
    73000,
    'cancel and start fresh|säga upp allt och börja om|всё отменить и начать заново',
  ],
  [
    114000,
    10,
    3,
    'Granite',
    'Warm offices all winter|Varma kontor hela vintern|Тепло в офисе всю зиму',
    'Cold days a year|Kalla dagar per år|Холодных дней в году',
    '11',
    '2',
    156000,
    'leave when the contract ends|sluta när avtalet går ut|уйти, когда закончится договор',
  ],
  [
    68000,
    10,
    4,
    'Lotus',
    'Tablets for a school|Surfplattor till en skola|Планшеты для школы',
    'Tablets that break|Plattor som går sönder|Сломанные планшеты',
    '15%',
    '4%',
    96000,
    'tell the school about someone else|tipsa skolan om någon annan|посоветовать школе других',
  ],
  [
    92000,
    10,
    4,
    'Harvest',
    'Vegetables for ten hotels|Grönsaker till tio hotell|Овощи для десяти отелей',
    'Late deliveries|Sena leveranser|Доставки с опозданием',
    '19%',
    '5%',
    129000,
    'work with another farm|jobba med en annan gård|работать с другой фермой',
  ],
  [
    225000,
    15,
    3,
    'Nordic',
    'Beds for a new hospital|Sängar till ett nytt sjukhus|Кровати для новой больницы',
    'Weeks to deliver|Veckor till leverans|Недель до доставки',
    '14',
    '6',
    318000,
    'recommend another supplier|rekommendera en annan leverantör|порекомендовать другого поставщика',
  ],
  [
    30000,
    5,
    8,
    'Ruby',
    'Gym cards for the team|Gymkort till teamet|Абонементы в спортзал',
    'People who use the card|Personer som använder kortet|Пользуются абонементом',
    '31%',
    '64%',
    43000,
    'pay everyone a sports bonus|ge alla friskvårdsbidrag|платить всем за спорт',
  ],
  [
    41000,
    10,
    2,
    'Jasper',
    'Paper, pens and printers|Papper, pennor och skrivare|Бумага, ручки и принтеры',
    'Orders with mistakes|Beställningar med fel|Заказы с ошибками',
    '13%',
    '2%',
    56000,
    'shop next door instead|handla i butiken bredvid|покупать в соседнем магазине',
  ],
  [
    165000,
    10,
    4,
    'Delta',
    'Fuel for all the vans|Bränsle till alla bilar|Топливо для всех фургонов',
    'Cost per trip|Kostnad per tur|Цена одной поездки',
    '$31',
    '$24',
    232000,
    'let the drivers fill up anywhere|låta förarna tanka var som helst|разрешить водителям заправляться где угодно',
  ],
  [
    26000,
    5,
    9,
    'Olive',
    'Clean windows all year|Rena fönster hela året|Чистые окна круглый год',
    'Complaints a year|Klagomål per år|Жалоб в год',
    '17',
    '4',
    36000,
    'wait for your next sale|vänta på er nästa rea|подождать вашей следующей акции',
  ],
  [
    47000,
    10,
    8,
    'Robin',
    'Language lessons at work|Språkkurs på jobbet|Уроки языка на работе',
    'People who finish|Personer som går klart|Дошли до конца',
    '48%',
    '81%',
    68000,
    'try a cheaper school|prova en billigare skola|попробовать школу подешевле',
  ],
  [
    99000,
    15,
    5,
    'Bear',
    'Cameras around the warehouse|Kameror runt lagret|Камеры вокруг склада',
    'Corners nobody can see|Hörn som ingen ser|Слепые зоны',
    '8',
    '1',
    140000,
    'keep only half of them|behålla bara hälften|оставить только половину',
  ],
];
// What makes each story different to play: [situation, level]. Levels are 0 easy, 1 medium, 2 hard.
export const FRIENDLY = 0;
export const BARGAIN = 1;
export const BURNED = 2;
export const WORRIED = 3;
export const RUSHED = 4;
export const STRETCHED = 5;
export const RIVAL = 6;
export const SILENT = 7;
export const LEAVE = 8;
export const PROMISE = 9;
export const OVERCHARGED = 10;
export const MIDDLEMAN = 11;
export const CASHBACK = 12;
export const AGAIN = 13;
export const stories: readonly (readonly [situation: number, level: Level])[] = [
  [BARGAIN, 1],
  [STRETCHED, 2],
  [BURNED, 1],
  [FRIENDLY, 0],
  [FRIENDLY, 0],
  [WORRIED, 2],
  [RUSHED, 0],
  [FRIENDLY, 0],
  [BURNED, 0],
  [BARGAIN, 0],
  [RUSHED, 1],
  [BARGAIN, 1],
  [WORRIED, 1],
  [FRIENDLY, 1],
  [WORRIED, 2],
  [RUSHED, 2],
  [STRETCHED, 0],
  [WORRIED, 1],
  [BURNED, 2],
  [STRETCHED, 1],
  [BURNED, 1],
  [RUSHED, 0],
  [BARGAIN, 2],
  [STRETCHED, 2],
  [BARGAIN, 2],
  [RUSHED, 2],
  [STRETCHED, 1],
  [WORRIED, 0],
  [FRIENDLY, 0],
  [BURNED, 2],
  [RIVAL, 0],
  [RIVAL, 1],
  [RIVAL, 2],
  [SILENT, 0],
  [SILENT, 1],
  [SILENT, 2],
  [LEAVE, 0],
  [LEAVE, 1],
  [LEAVE, 2],
  [PROMISE, 0],
  [PROMISE, 1],
  [PROMISE, 2],
  [OVERCHARGED, 0],
  [OVERCHARGED, 1],
  [OVERCHARGED, 2],
  [MIDDLEMAN, 0],
  [MIDDLEMAN, 1],
  [MIDDLEMAN, 2],
  [CASHBACK, 0],
  [CASHBACK, 1],
  [CASHBACK, 2],
  [AGAIN, 0],
  [AGAIN, 1],
  [AGAIN, 2],
];
// Start values are public. The lists are the possible secret limits: [seller, buyer].
// events lists the surprises that can happen; repeats make one more likely.
export const PLAIN: StoryRules = {
  risk: [33, 42],
  trust: [55, 51],
  money: [
    [78, 83, 88],
    [90, 95, 100],
  ],
  riskMax: [
    [48, 55, 62],
    [48, 55, 62],
  ],
  trustMin: [
    [20, 25, 30],
    [20, 25, 30],
  ],
  events: [1, 2, 3, 4],
  latest: 7,
};
export function storyRules(c: number): StoryRules {
  const [kind, level] = at(stories, c);
  const x = structuredClone(PLAIN);
  // Everybody has more room in an easy story and less in a hard one.
  if (level === 0) {
    x.riskMax = [
      [55, 62],
      [55, 62],
    ];
    x.events = [1, 3, 3, 4];
  }
  if (level === 2) {
    x.risk = [37, 42];
    x.riskMax = [
      [48, 55],
      [48, 55, 62],
    ];
    x.events = [1, 2, 2, 4];
  }
  if (kind === FRIENDLY) {
    x.trust = [58, 60];
    x.money[1] = [95, 100];
  }
  if (kind === BARGAIN) {
    x.money = [[78, 83], level === 2 ? [85] : [85, 90]];
  }
  if (kind === BURNED) {
    x.trust = [55, at([42, 38, 35], level)];
    x.trustMin[1] = level ? [25, 30] : [20, 25];
  }
  if (kind === WORRIED) {
    x.risk[1] = at([45, 47, 48], level);
    x.riskMax[1] = level === 2 ? [48, 55] : [55, 62];
  }
  if (kind === RUSHED) {
    x.events = level ? [4] : [3, 4];
    x.latest = at([5, 4, 3], level);
  }
  if (kind === STRETCHED) {
    x.risk[0] = at([38, 42, 44], level);
    x.events = level ? [2, 2, 4] : [2, 3];
  }
  if (kind === RIVAL) {
    x.trust = [55, at([52, 49, 46], level)];
    x.events = level ? [5] : [3, 5];
    x.money = [
      [78, 83],
      [85, 90, 95],
    ];
  }
  if (kind === SILENT) {
    x.trust = [55, at([50, 47, 44], level)];
  }
  // Sometimes no price works for both. Finding that out and leaving is the right move.
  if (kind === LEAVE) {
    x.money = [
      [88],
      at(
        [
          [80, 95],
          [80, 85, 90],
          [80, 85, 85, 90],
        ],
        level,
      ),
    ];
    x.events = [3, 4];
  }
  if (kind === PROMISE || kind === CASHBACK) {
    x.money = [
      [78, 83],
      [85, 90, 95],
    ];
    x.risk[0] = at([35, 37, 39], level);
  }
  if (kind === OVERCHARGED) {
    x.trust = [55, at([38, 35, 32], level)];
    x.trustMin[1] = level ? [25, 30] : [20, 25];
    x.risk[1] = 44;
    x.riskMax[1] = [55, 62];
  }
  if (kind === MIDDLEMAN) {
    x.trust = [55, at([50, 47, 44], level)];
    x.money = [
      [83, 88],
      [90, 95, 100],
    ];
  }
  if (kind === AGAIN) {
    x.money = [
      [83, 88],
      [90, 95],
    ];
    x.risk[0] = at([35, 37, 39], level);
  }
  return x;
}
// Prices move in steps of five, so a deal needs a step that fits both limits.
export const canAgree = (low: number, high: number): boolean => Math.ceil(low / 5) * 5 <= high;
export const limits = [5, 10, 20, 50];
export const cap = (state: { limit?: number }): number => state.limit ?? 5;

/** The list price of each story, in dollars a year. */
export const prices = deals.map(([price]) => price);

/** A random story, but not the one just played. */
export function randomCase(exclude?: number): number {
  const available = deals.map((_, story) => story).filter((story) => story !== exclude);
  return at(available, Math.floor(Math.random() * available.length));
}
