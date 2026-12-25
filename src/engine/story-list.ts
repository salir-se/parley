import { EASY, HARD, MEDIUM } from './codes';
import {
  AGAIN,
  BARGAIN,
  BURNED,
  CASHBACK,
  FRIENDLY,
  LEAVE,
  MIDDLEMAN,
  OVERCHARGED,
  PROMISE,
  RIVAL,
  RUSHED,
  SILENT,
  STRETCHED,
  WORRIED,
} from './situations';
import type { Level } from './types';

/** What the seller offers. Texts hold English|Swedish|Russian. */
export interface Project {
  account: string;
  product: string;
  /** What the pilot measured, before and after. */
  measure: string;
  baseline: string;
  pilotResult: string;
  annualBenefit: number;
  /** What the buyer does if there is no deal. */
  fallback: string;
}

export interface Story {
  situation: number;
  level: Level;
  /** List price in dollars a year. */
  price: number;
  /** The first three stories have their texts in src/web/texts/stories.ts instead. */
  project?: Project;
}

/** A story's place in this list is its number in saved matches and links, so only add at the end. */
export const storyList: readonly Story[] = [
  { situation: BARGAIN, level: MEDIUM, price: 48000 },
  { situation: STRETCHED, level: HARD, price: 72000 },
  { situation: BURNED, level: MEDIUM, price: 36000 },
  {
    situation: FRIENDLY,
    level: EASY,
    price: 96000,
    project: {
      account: 'Linden',
      product: 'Pack the right order|Packa rätt varor|Собрать заказ без ошибок',
      measure: 'Wrong items packed|Felpackade varor|Ошибки при сборке',
      baseline: '3.8%',
      pilotResult: '1.4%',
      annualBenefit: 142000,
      fallback: 'hire a few extra packers|ta in några extra packare|нанять ещё пару упаковщиков',
    },
  },
  {
    situation: FRIENDLY,
    level: EASY,
    price: 54000,
    project: {
      account: 'Cobalt',
      product: 'No more empty trucks|Inga fler tomma lastbilar|Грузовики без пустых рейсов',
      measure: 'Trips with an empty truck|Körning med tom bil|Пробег без груза',
      baseline: '22%',
      pilotResult: '14%',
      annualBenefit: 86000,
      fallback:
        'stay with the firm that plans our trips|behålla firman som planerar våra körningar|остаться с теми, кто сейчас планирует рейсы',
    },
  },
  {
    situation: WORRIED,
    level: HARD,
    price: 180000,
    project: {
      account: 'Aster',
      product: 'Keep the food cold|Håll maten kall|Чтобы еда не портилась',
      measure: 'Food thrown away|Mat som slängs|Выброшенные продукты',
      baseline: '6%',
      pilotResult: '2%',
      annualBenefit: 250000,
      fallback:
        'just buy a few thermometers|bara köpa några termometrar|просто купить несколько термометров',
    },
  },
  {
    situation: RUSHED,
    level: EASY,
    price: 24000,
    project: {
      account: 'Birch',
      product: 'Hire people faster|Anställ snabbare|Быстрее находить людей',
      measure: 'Days to find someone|Dagar för att hitta någon|Дней на поиск человека',
      baseline: '42',
      pilotResult: '30',
      annualBenefit: 39000,
      fallback:
        'let an agency find people for us|låta en byrå hitta folk åt oss|доверить поиск агентству',
    },
  },
  {
    situation: FRIENDLY,
    level: EASY,
    price: 84000,
    project: {
      account: 'Sund',
      product: 'Fair work shifts|Rättvisa arbetspass|Удобный график смен',
      measure: 'Overtime|Övertid|Переработки',
      baseline: '18%',
      pilotResult: '11%',
      annualBenefit: 125000,
      fallback:
        'plan the shifts in our payroll program|planera passen i lönesystemet|составлять смены в зарплатной программе',
    },
  },
  {
    situation: BURNED,
    level: EASY,
    price: 39000,
    project: {
      account: 'Orion',
      product: 'Training for new bosses|Kurs för nya chefer|Курс для новых начальников',
      measure: 'Bosses who stay|Chefer som stannar|Начальники, которые остались',
      baseline: '74%',
      pilotResult: '85%',
      annualBenefit: 60000,
      fallback:
        'let our old bosses teach the new ones|låta våra gamla chefer lära upp de nya|поручить обучение опытным начальникам',
    },
  },
  {
    situation: BARGAIN,
    level: EASY,
    price: 64000,
    project: {
      account: 'Forge',
      product:
        'Bills that sort themselves|Räkningar som sköter sig själva|Счета без бумажной возни',
      measure: 'Cost to handle one bill|Kostnad per räkning|Обработка одного счёта',
      baseline: '$9',
      pilotResult: '$4',
      annualBenefit: 105000,
      fallback:
        'pay someone else to type them in|betala någon annan för att skriva in dem|заплатить, чтобы их вводили за нас',
    },
  },
  {
    situation: RUSHED,
    level: MEDIUM,
    price: 126000,
    project: {
      account: 'Vega',
      product: 'Finish the books faster|Snabbare bokslut|Быстрее закрывать месяц',
      measure: 'Days to finish the books|Dagar till bokslut|Дней на закрытие месяца',
      baseline: '10',
      pilotResult: '5',
      annualBenefit: 180000,
      fallback: 'fix up our old system|rusta upp vårt gamla system|подлатать старую систему',
    },
  },
  {
    situation: BARGAIN,
    level: MEDIUM,
    price: 45000,
    project: {
      account: 'Cedar',
      product: 'Get your money back faster|Snabbare pengar för utlägg|Быстрее возвращать расходы',
      measure: 'Late expense reports|Sena utlägg|Отчёты с опозданием',
      baseline: '31%',
      pilotResult: '9%',
      annualBenefit: 59000,
      fallback: 'keep using paper forms|fortsätta med papperslappar|и дальше заполнять бумажки',
    },
  },
  {
    situation: WORRIED,
    level: MEDIUM,
    price: 132000,
    project: {
      account: 'Terra',
      product: 'Switch to electric vans|Byt till elbilar|Перейти на электромобили',
      measure: 'Cost to drive 1 km|Kostnad per kilometer|Цена одного километра',
      baseline: '$0.18',
      pilotResult: '$0.09',
      annualBenefit: 205000,
      fallback:
        'keep our old vans a bit longer|behålla de gamla bilarna ett tag till|ещё поездить на старых машинах',
    },
  },
  {
    situation: FRIENDLY,
    level: MEDIUM,
    price: 28000,
    project: {
      account: 'Harbor',
      product: 'A house that saves power|Ett hus som sparar ström|Дом, который экономит ток',
      measure: 'Power used per month|Ström per månad|Электричество за месяц',
      baseline: '54 MWh',
      pilotResult: '41 MWh',
      annualBenefit: 44000,
      fallback: 'just change the thermostats|bara byta termostater|просто поменять термостаты',
    },
  },
  {
    situation: WORRIED,
    level: HARD,
    price: 210000,
    project: {
      account: 'Polar',
      product:
        'Fix machines before they stop|Laga maskinen innan den stannar|Чинить станки до поломки',
      measure: 'Time the machines stand still|Tid då maskinerna står still|Простой станков',
      baseline: '11%',
      pilotResult: '4%',
      annualBenefit: 340000,
      fallback: 'hire more mechanics|anställa fler mekaniker|нанять больше механиков',
    },
  },
  {
    situation: RUSHED,
    level: HARD,
    price: 75000,
    project: {
      account: 'Luma',
      product: 'No more empty shelves|Inga tomma hyllor|Полки, которые не пустеют',
      measure: 'Sold-out items|Slutsålda varor|Закончившиеся товары',
      baseline: '14%',
      pilotResult: '6%',
      annualBenefit: 110000,
      fallback:
        'try it in one shop on our own|testa själva i en butik|сами попробовать в одном магазине',
    },
  },
  {
    situation: STRETCHED,
    level: EASY,
    price: 32000,
    project: {
      account: 'Maple',
      product: 'Customers who come back|Kunder som kommer tillbaka|Чтобы покупатели возвращались',
      measure: 'Customers who buy again|Kunder som köper igen|Покупают снова',
      baseline: '28%',
      pilotResult: '37%',
      annualBenefit: 48000,
      fallback: 'keep handing out coupons|fortsätta dela ut kuponger|и дальше раздавать купоны',
    },
  },
  {
    situation: WORRIED,
    level: MEDIUM,
    price: 104000,
    project: {
      account: 'Opal',
      product: 'Easy returns|Enkla returer|Возврат без хлопот',
      measure: 'Cost of one return|Kostnad per retur|Цена одного возврата',
      baseline: '$14',
      pilotResult: '$8',
      annualBenefit: 157000,
      fallback:
        'ask the delivery firm for a lower price|be budfirman sänka priset|попросить скидку у службы доставки',
    },
  },
  {
    situation: BURNED,
    level: HARD,
    price: 156000,
    project: {
      account: 'Kite',
      product: 'Faster app updates|Snabbare uppdateringar|Быстрее обновлять приложение',
      measure: 'Time to put an update online|Tid för en uppdatering|Время на обновление',
      baseline: '75 min',
      pilotResult: '18 min',
      annualBenefit: 238000,
      fallback:
        'keep renting our old server room|fortsätta hyra vårt gamla serverrum|и дальше снимать старую серверную',
    },
  },
  {
    situation: STRETCHED,
    level: MEDIUM,
    price: 66000,
    project: {
      account: 'Nexus',
      product:
        'Less waiting for programmers|Mindre väntan för programmerare|Меньше ждать программистам',
      measure: 'Time to build the app|Tid för att bygga appen|Время на сборку приложения',
      baseline: '23 min',
      pilotResult: '7 min',
      annualBenefit: 107000,
      fallback: 'buy faster computers|köpa snabbare datorer|купить компьютеры побыстрее',
    },
  },
  {
    situation: BURNED,
    level: MEDIUM,
    price: 92000,
    project: {
      account: 'Slate',
      product: 'Find the bugs first|Hitta felen före kunderna|Найти ошибки раньше клиентов',
      measure: 'Bugs in each update|Fel per uppdatering|Ошибок в обновлении',
      baseline: '17',
      pilotResult: '6',
      annualBenefit: 135000,
      fallback: 'hire two testers|anställa två testare|нанять двух тестировщиков',
    },
  },
  {
    situation: RUSHED,
    level: EASY,
    price: 49000,
    project: {
      account: 'Nova',
      product:
        'A party that brings customers|En fest som ger kunder|Праздник, который приводит клиентов',
      measure: 'People who want to know more|Personer som vill veta mer|Заинтересовались',
      baseline: '81',
      pilotResult: '137',
      annualBenefit: 72000,
      fallback: 'just do it as video calls|köra allt som videomöten|провести всё по видеосвязи',
    },
  },
  {
    situation: BARGAIN,
    level: HARD,
    price: 118000,
    project: {
      account: 'Muse',
      product: 'Ads that work|Reklam som fungerar|Реклама, которая работает',
      measure: 'Cost to win one customer|Kostnad per ny kund|Цена одного нового клиента',
      baseline: '$95',
      pilotResult: '$62',
      annualBenefit: 168000,
      fallback: 'stay with our ad agency|behålla vår reklambyrå|остаться со своим агентством',
    },
  },
  {
    situation: STRETCHED,
    level: HARD,
    price: 56000,
    project: {
      account: 'Echo',
      product: 'Training for sellers|Träning för säljare|Тренировки для продавцов',
      measure: 'Deals won|Affärer vi vinner|Выигранные сделки',
      baseline: '18%',
      pilotResult: '26%',
      annualBenefit: 95000,
      fallback:
        'let our best sellers teach the rest|låta våra bästa säljare lära de andra|поручить обучение лучшим продавцам',
    },
  },
  {
    situation: BARGAIN,
    level: HARD,
    price: 135000,
    project: {
      account: 'Dune',
      product: 'Cheaper boxes|Billigare kartonger|Коробки подешевле',
      measure: 'Cost to pack one order|Kostnad per paket|Упаковка одного заказа',
      baseline: '$2.10',
      pilotResult: '$1.56',
      annualBenefit: 189000,
      fallback: 'buy from two box makers|köpa från två kartongfirmor|покупать у двух поставщиков',
    },
  },
  {
    situation: RUSHED,
    level: HARD,
    price: 38000,
    project: {
      account: 'Fjord',
      product: 'Fix it the same day|Laga det samma dag|Починить в тот же день',
      measure: 'Hours until it is fixed|Timmar tills det är lagat|Часов до починки',
      baseline: '48',
      pilotResult: '14',
      annualBenefit: 57000,
      fallback:
        'keep our local repair crew|behålla våra vanliga reparatörer|оставить своих мастеров',
    },
  },
  {
    situation: STRETCHED,
    level: MEDIUM,
    price: 87000,
    project: {
      account: 'Amber',
      product: 'Rent the big machines|Hyr de stora maskinerna|Большие машины напрокат',
      measure: 'Time the machines are in use|Tid då maskinerna används|Машины в работе',
      baseline: '51%',
      pilotResult: '78%',
      annualBenefit: 115000,
      fallback: 'buy used machines|köpa begagnade maskiner|купить подержанные машины',
    },
  },
  {
    situation: WORRIED,
    level: EASY,
    price: 112000,
    project: {
      account: 'Iris',
      product: 'Speak every language|Prata alla språk|Говорить на всех языках',
      measure: 'Cost per word|Kostnad per ord|Цена за слово',
      baseline: '$0.21',
      pilotResult: '$0.14',
      annualBenefit: 163000,
      fallback: 'use fewer languages|ha färre språk|обойтись меньшим числом языков',
    },
  },
  {
    situation: FRIENDLY,
    level: EASY,
    price: 26000,
    project: {
      account: 'Brook',
      product: 'Book trips without the fuss|Boka resor utan krångel|Поездки без хлопот',
      measure: 'Fee per booking|Avgift per bokning|Сбор за одну поездку',
      baseline: '$38',
      pilotResult: '$17',
      annualBenefit: 35000,
      fallback: 'book the trips ourselves|boka resorna själva|бронировать самим',
    },
  },
  {
    situation: BURNED,
    level: HARD,
    price: 240000,
    project: {
      account: 'Helix',
      product: 'One list instead of two|En lista i stället för två|Один список вместо двух',
      measure: 'Things typed in twice|Sådant som skrivs in två gånger|Записано дважды',
      baseline: '13%',
      pilotResult: '2%',
      annualBenefit: 381000,
      fallback: 'wait another year|vänta ett år till|подождать ещё год',
    },
  },
  {
    situation: RIVAL,
    level: EASY,
    price: 58000,
    project: {
      account: 'Comet',
      product: 'Phones that never drop|Telefoner som aldrig bryts|Связь без обрывов',
      measure: 'Dropped calls|Avbrutna samtal|Оборванные звонки',
      baseline: '9%',
      pilotResult: '2%',
      annualBenefit: 82000,
      fallback:
        'take the cheaper offer we already have|ta det billigare budet vi redan fått|взять предложение подешевле, которое у нас уже есть',
    },
  },
  {
    situation: RIVAL,
    level: MEDIUM,
    price: 42000,
    project: {
      account: 'Basil',
      product: 'Good lunch at work|God lunch på jobbet|Вкусный обед на работе',
      measure: 'Food left on the plate|Mat som blir kvar|Недоеденная еда',
      baseline: '22%',
      pilotResult: '8%',
      annualBenefit: 61000,
      fallback:
        'order from the other kitchen|beställa från det andra köket|заказывать на другой кухне',
    },
  },
  {
    situation: RIVAL,
    level: HARD,
    price: 148000,
    project: {
      account: 'Titan',
      product: 'Keep the building safe|Håll huset tryggt|Охрана без ложных тревог',
      measure: 'False alarms a month|Falsklarm per månad|Ложных тревог в месяц',
      baseline: '14',
      pilotResult: '3',
      annualBenefit: 210000,
      fallback:
        'go with the other security firm|välja den andra vaktfirman|выбрать другую охранную фирму',
    },
  },
  {
    situation: SILENT,
    level: EASY,
    price: 36000,
    project: {
      account: 'Willow',
      product: 'A website people like|En webbplats folk gillar|Сайт, который нравится',
      measure: 'Visitors who buy|Besökare som köper|Посетители, которые покупают',
      baseline: '1.2%',
      pilotResult: '2.6%',
      annualBenefit: 58000,
      fallback: 'leave it the way it is|låta den vara som den är|оставить всё как есть',
    },
  },
  {
    situation: SILENT,
    level: MEDIUM,
    price: 78000,
    project: {
      account: 'Quartz',
      product: 'Find anything in seconds|Hitta allt på ett ögonblick|Всё под рукой на складе',
      measure: 'Time to find one item|Tid att hitta en vara|Поиск одного товара',
      baseline: '12 min',
      pilotResult: '3 min',
      annualBenefit: 118000,
      fallback:
        'look at it again next spring|titta på det igen till våren|вернуться к этому весной',
    },
  },
  {
    situation: SILENT,
    level: HARD,
    price: 124000,
    project: {
      account: 'Falcon',
      product: 'Visits that start on time|Besök som börjar i tid|Визиты без опозданий',
      measure: 'Visits that start late|Besök som börjar sent|Визиты с опозданием',
      baseline: '27%',
      pilotResult: '9%',
      annualBenefit: 186000,
      fallback: 'keep phoning each other|fortsätta ringa varandra|и дальше созваниваться',
    },
  },
  {
    situation: LEAVE,
    level: EASY,
    price: 22000,
    project: {
      account: 'Pebble',
      product: 'A faster checkout|En snabbare kassa|Быстрая касса',
      measure: 'Time to pay|Tid att betala|Время на оплату',
      baseline: '4 min',
      pilotResult: '1 min',
      annualBenefit: 31000,
      fallback: 'keep our old till|behålla vår gamla kassa|оставить старую кассу',
    },
  },
  {
    situation: LEAVE,
    level: MEDIUM,
    price: 46000,
    project: {
      account: 'Cargo',
      product: 'Parcels by bike|Paket med cykel|Посылки на велосипеде',
      measure: 'Cost per parcel|Kostnad per paket|Цена одной посылки',
      baseline: '$7',
      pilotResult: '$5',
      annualBenefit: 64000,
      fallback:
        'let our own staff drop them off|låta personalen lämna dem|поручить доставку своим сотрудникам',
    },
  },
  {
    situation: LEAVE,
    level: HARD,
    price: 96000,
    project: {
      account: 'Summit',
      product: 'Clean offices every morning|Rena kontor varje morgon|Чистый офис каждое утро',
      measure: 'Complaints a month|Klagomål per månad|Жалоб в месяц',
      baseline: '19',
      pilotResult: '5',
      annualBenefit: 131000,
      fallback:
        'share the cleaning between us|dela på städningen själva|убираться по очереди самим',
    },
  },
  {
    situation: PROMISE,
    level: EASY,
    price: 18000,
    project: {
      account: 'Daisy',
      product: 'Fresh flowers every week|Färska blommor varje vecka|Свежие цветы каждую неделю',
      measure: 'Days they stay fresh|Dagar de håller sig fina|Сколько дней стоят',
      baseline: '4',
      pilotResult: '9',
      annualBenefit: 26000,
      fallback: 'buy them at the market|köpa dem på torget|покупать их на рынке',
    },
  },
  {
    situation: PROMISE,
    level: MEDIUM,
    price: 34000,
    project: {
      account: 'Rocket',
      product: 'T-shirts for the whole team|Tröjor till hela laget|Футболки для всей команды',
      measure: 'Colours that fade|Färger som bleknar|Выцветшие цвета',
      baseline: '16%',
      pilotResult: '3%',
      annualBenefit: 47000,
      fallback: 'order them online|beställa dem på nätet|заказать в интернете',
    },
  },
  {
    situation: PROMISE,
    level: HARD,
    price: 88000,
    project: {
      account: 'Ocean',
      product: 'Good coffee in every office|Gott kaffe på alla kontor|Хороший кофе в каждом офисе',
      measure: 'Coffee poured away|Kaffe som hälls ut|Вылитый кофе',
      baseline: '21%',
      pilotResult: '6%',
      annualBenefit: 124000,
      fallback: 'buy our own machines|köpa egna maskiner|купить свои кофемашины',
    },
  },
  {
    situation: OVERCHARGED,
    level: EASY,
    price: 27000,
    project: {
      account: 'Mango',
      product:
        'Internet that just works|Internet som bara funkar|Интернет, который просто работает',
      measure: 'Hours offline a month|Timmar utan nät per månad|Часов без сети в месяц',
      baseline: '9',
      pilotResult: '1',
      annualBenefit: 41000,
      fallback: 'switch to someone else|byta till någon annan|уйти к другому',
    },
  },
  {
    situation: OVERCHARGED,
    level: MEDIUM,
    price: 52000,
    project: {
      account: 'Violet',
      product: 'Phone plans for everyone|Mobilabonnemang till alla|Мобильная связь для всех',
      measure: 'Bills with mistakes|Räkningar med fel|Счета с ошибками',
      baseline: '12%',
      pilotResult: '1%',
      annualBenefit: 73000,
      fallback: 'cancel and start fresh|säga upp allt och börja om|всё отменить и начать заново',
    },
  },
  {
    situation: OVERCHARGED,
    level: HARD,
    price: 114000,
    project: {
      account: 'Granite',
      product: 'Warm offices all winter|Varma kontor hela vintern|Тепло в офисе всю зиму',
      measure: 'Cold days a year|Kalla dagar per år|Холодных дней в году',
      baseline: '11',
      pilotResult: '2',
      annualBenefit: 156000,
      fallback:
        'leave when the contract ends|sluta när avtalet går ut|уйти, когда закончится договор',
    },
  },
  {
    situation: MIDDLEMAN,
    level: EASY,
    price: 68000,
    project: {
      account: 'Lotus',
      product: 'Tablets for a school|Surfplattor till en skola|Планшеты для школы',
      measure: 'Tablets that break|Plattor som går sönder|Сломанные планшеты',
      baseline: '15%',
      pilotResult: '4%',
      annualBenefit: 96000,
      fallback:
        'tell the school about someone else|tipsa skolan om någon annan|посоветовать школе других',
    },
  },
  {
    situation: MIDDLEMAN,
    level: MEDIUM,
    price: 92000,
    project: {
      account: 'Harvest',
      product: 'Vegetables for ten hotels|Grönsaker till tio hotell|Овощи для десяти отелей',
      measure: 'Late deliveries|Sena leveranser|Доставки с опозданием',
      baseline: '19%',
      pilotResult: '5%',
      annualBenefit: 129000,
      fallback: 'work with another farm|jobba med en annan gård|работать с другой фермой',
    },
  },
  {
    situation: MIDDLEMAN,
    level: HARD,
    price: 225000,
    project: {
      account: 'Nordic',
      product: 'Beds for a new hospital|Sängar till ett nytt sjukhus|Кровати для новой больницы',
      measure: 'Weeks to deliver|Veckor till leverans|Недель до доставки',
      baseline: '14',
      pilotResult: '6',
      annualBenefit: 318000,
      fallback:
        'recommend another supplier|rekommendera en annan leverantör|порекомендовать другого поставщика',
    },
  },
  {
    situation: CASHBACK,
    level: EASY,
    price: 30000,
    project: {
      account: 'Ruby',
      product: 'Gym cards for the team|Gymkort till teamet|Абонементы в спортзал',
      measure: 'People who use the card|Personer som använder kortet|Пользуются абонементом',
      baseline: '31%',
      pilotResult: '64%',
      annualBenefit: 43000,
      fallback: 'pay everyone a sports bonus|ge alla friskvårdsbidrag|платить всем за спорт',
    },
  },
  {
    situation: CASHBACK,
    level: MEDIUM,
    price: 41000,
    project: {
      account: 'Jasper',
      product: 'Paper, pens and printers|Papper, pennor och skrivare|Бумага, ручки и принтеры',
      measure: 'Orders with mistakes|Beställningar med fel|Заказы с ошибками',
      baseline: '13%',
      pilotResult: '2%',
      annualBenefit: 56000,
      fallback: 'shop next door instead|handla i butiken bredvid|покупать в соседнем магазине',
    },
  },
  {
    situation: CASHBACK,
    level: HARD,
    price: 165000,
    project: {
      account: 'Delta',
      product: 'Fuel for all the vans|Bränsle till alla bilar|Топливо для всех фургонов',
      measure: 'Cost per trip|Kostnad per tur|Цена одной поездки',
      baseline: '$31',
      pilotResult: '$24',
      annualBenefit: 232000,
      fallback:
        'let the drivers fill up anywhere|låta förarna tanka var som helst|разрешить водителям заправляться где угодно',
    },
  },
  {
    situation: AGAIN,
    level: EASY,
    price: 26000,
    project: {
      account: 'Olive',
      product: 'Clean windows all year|Rena fönster hela året|Чистые окна круглый год',
      measure: 'Complaints a year|Klagomål per år|Жалоб в год',
      baseline: '17',
      pilotResult: '4',
      annualBenefit: 36000,
      fallback: 'wait for your next sale|vänta på er nästa rea|подождать вашей следующей акции',
    },
  },
  {
    situation: AGAIN,
    level: MEDIUM,
    price: 47000,
    project: {
      account: 'Robin',
      product: 'Language lessons at work|Språkkurs på jobbet|Уроки языка на работе',
      measure: 'People who finish|Personer som går klart|Дошли до конца',
      baseline: '48%',
      pilotResult: '81%',
      annualBenefit: 68000,
      fallback: 'try a cheaper school|prova en billigare skola|попробовать школу подешевле',
    },
  },
  {
    situation: AGAIN,
    level: HARD,
    price: 99000,
    project: {
      account: 'Bear',
      product: 'Cameras around the warehouse|Kameror runt lagret|Камеры вокруг склада',
      measure: 'Corners nobody can see|Hörn som ingen ser|Слепые зоны',
      baseline: '8',
      pilotResult: '1',
      annualBenefit: 140000,
      fallback: 'keep only half of them|behålla bara hälften|оставить только половину',
    },
  },
];
