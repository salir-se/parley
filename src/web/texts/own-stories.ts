// The stories that are told in their own words. The others use the words of their project.
import { d } from '../../i18n';
import type { Text } from '../../i18n';

export interface OwnStory {
  title: Text;
  /** The buyer's first words. */
  opener: Text;
  /** What the seller offered before that, with the {{price}}. */
  offer: Text;
  brief: Text;
  /** What the players say about the result. */
  value: Text;
  goal: Text;
  proof: Text;
  /** How the seller answers the opener. */
  answer: Text;
  /** Something only the seller knows. */
  secret?: Text;
  /** On a card that falls into the trap. Replaces the words of the situation. */
  warning?: Text;
  /** After the match. Replaces the tip of the situation. */
  lesson?: Text;
}

/** By the number of the story. */
export const ownStories: Readonly<Record<number, OwnStory>> = {
  0: {
    title: d({
      en: 'Northstar · Help on weekends',
      sv: 'Northstar · Hjälp på helgen',
      ru: 'Northstar · Помощь по выходным',
    }),
    opener: d({
      en: 'Your competitor is 20% cheaper. Can you match their price?',
      sv: 'Er konkurrent är 20 % billigare. Kan ni gå ner lika mycket?',
      ru: 'У конкурента на 20% дешевле. Сможете предложить ту же цену?',
    }),
    offer: d({
      en: 'We can help all 120 people for {{price}} a year, weekends too.',
      sv: 'Vi kan hjälpa alla 120 för {{price}} per år, även på helgen.',
      ru: 'Поможем всем 120 сотрудникам за {{price}} в год, и по выходным тоже.',
    }),
    brief: d({
      en: '120 people answer customers all week. The cheaper rival is closed on weekends.',
      sv: '120 personer svarar kunder hela veckan. Den billigare konkurrenten har stängt på helgen.',
      ru: '120 человек отвечают клиентам всю неделю. У конкурента подешевле по выходным никто не отвечает.',
    }),
    value: d({
      en: 'Our price covers weekends too.',
      sv: 'Helger ingår också.',
      ru: 'Выходные уже входят в цену.',
    }),
    goal: d({
      en: 'We need help on weekends too.',
      sv: 'Vi behöver hjälp på helgen också.',
      ru: 'Нам нужна помощь и по выходным.',
    }),
    proof: d({
      en: 'Let’s test a Saturday call.',
      sv: 'Vi testar ett samtal på lördag.',
      ru: 'Попробуем позвонить в субботу.',
    }),
    answer: d({
      en: 'Their price leaves out weekends.',
      sv: 'Deras pris gäller inte helger.',
      ru: 'В их цену не входят выходные.',
    }),
  },
  1: {
    title: d({
      en: 'Atlas · One tool for eight teams',
      sv: 'Atlas · Ett verktyg för åtta team',
      ru: 'Atlas · Одна программа на восемь команд',
    }),
    opener: d({
      en: 'Why pay for everyone if only half the team uses it?',
      sv: 'Varför betala för alla om bara hälften använder det?',
      ru: 'Зачем платить за всех, если пользоваться будет только половина команды?',
    }),
    offer: d({
      en: 'We can get all eight teams going for {{price}} a year.',
      sv: 'Vi kan få i gång alla åtta team för {{price}} per år.',
      ru: 'Подключим все восемь команд за {{price}} в год.',
    }),
    brief: d({
      en: 'Eight teams need one tool. Two have already tried it.',
      sv: 'Åtta team behöver samma verktyg. Två har redan testat.',
      ru: 'Восьми командам нужна одна программа. Две её уже попробовали.',
    }),
    value: d({
      en: 'Two teams have already tried it.',
      sv: 'Två team har redan testat.',
      ru: 'Две команды уже попробовали.',
    }),
    goal: d({
      en: 'All eight teams need to use it.',
      sv: 'Alla åtta team måste använda det.',
      ru: 'Нужно, чтобы все восемь команд этим пользовались.',
    }),
    proof: d({
      en: 'Ask the two teams that tried it.',
      sv: 'Fråga de två team som testade.',
      ru: 'Спросим две команды, которые уже попробовали.',
    }),
    answer: d({
      en: 'Let’s start with the two teams that tried it.',
      sv: 'Vi börjar med de två team som testade.',
      ru: 'Начнём с тех двух команд, которые уже попробовали.',
    }),
  },
  2: {
    title: d({
      en: 'Beacon · Move the orders safely',
      sv: 'Beacon · Flytta beställningarna tryggt',
      ru: 'Beacon · Перенести заказы без потерь',
    }),
    opener: d({
      en: 'Our last move took months. Why risk it again?',
      sv: 'Förra bytet tog flera månader. Varför riskera det igen?',
      ru: 'В прошлый раз переезд занял месяцы. Зачем снова рисковать?',
    }),
    offer: d({
      en: 'We can move your orders to the new system before October for {{price}} a year.',
      sv: 'Vi kan flytta era beställningar till det nya systemet före oktober för {{price}} per år.',
      ru: 'Перенесём заказы в новую систему до октября за {{price}} в год.',
    }),
    brief: d({
      en: 'All orders must move to a new system before October. None may get lost.',
      sv: 'Alla beställningar ska flyttas till ett nytt system före oktober. Ingen får försvinna.',
      ru: 'До октября все заказы надо перенести в новую систему и ни одного не потерять.',
    }),
    value: d({
      en: 'Keeping orders moving is what saves you money.',
      sv: 'Ni sparar pengar om beställningarna inte stannar.',
      ru: 'Если заказы не остановятся, вы не потеряете деньги.',
    }),
    goal: d({
      en: 'Orders must keep coming in during the switch.',
      sv: 'Beställningarna måste fungera under bytet.',
      ru: 'Во время перехода заказы должны идти как обычно.',
    }),
    proof: d({
      en: 'We can try switching one order first.',
      sv: 'Vi kan prova med en beställning först.',
      ru: 'Давайте сначала перенесём один заказ.',
    }),
    answer: d({
      en: 'I wouldn’t risk losing orders either.',
      sv: 'Jag vill inte heller riskera att tappa beställningar.',
      ru: 'Я бы тоже не хотел терять заказы.',
    }),
  },
  54: {
    title: d({
      en: 'Rye · Get lunch out on time',
      sv: 'Rye · Luncherna i tid',
      ru: 'Rye · Обеды вовремя',
    }),
    opener: d({
      en: 'We need a second oven. Can you have it here next week?',
      sv: 'Vi behöver en ugn till. Kan den vara här nästa vecka?',
      ru: 'Нам нужна вторая печь. Привезёте на следующей неделе?',
    }),
    offer: d({
      en: 'We help bakeries get more out of their kitchens. It’s {{price}} a year.',
      sv: 'Vi hjälper bagerier att få ut mer av sina kök. Det kostar {{price}} om året.',
      ru: 'Мы помогаем пекарням выжать из кухни больше. Это {{price}} в год.',
    }),
    brief: d({
      en: 'The bakery can’t keep up with its lunch orders.',
      sv: 'Bageriet hinner inte med lunchbeställningarna.',
      ru: 'Пекарня не успевает с заказами на обед.',
    }),
    value: d({
      en: 'One more pair of hands at lunch could save you a whole oven.',
      sv: 'Ett par händer till vid lunch kan spara er en hel ugn.',
      ru: 'Лишняя пара рук в обед может сэкономить вам целую печь.',
    }),
    goal: d({
      en: 'Lunch orders have to go out on time.',
      sv: 'Luncherna måste bli klara i tid.',
      ru: 'Обеды должны уходить вовремя.',
    }),
    proof: d({
      en: 'Let’s follow one lunch order from start to finish.',
      sv: 'Vi följer en lunchbeställning från början till slut.',
      ru: 'Давайте проследим один заказ от начала до конца.',
    }),
    answer: d({
      en: 'Let’s make sure an oven is what you need.',
      sv: 'Vi kollar först att det är en ugn ni behöver.',
      ru: 'Давайте убедимся, что вам нужна именно печь.',
    }),
    warning: d({
      en: 'Is it really the oven?',
      sv: 'Är det verkligen ugnen?',
      ru: 'Точно ли дело в печи?',
    }),
    lesson: d({
      en: 'Follow one order from start to finish. Fix the spot where it gets stuck, even if you sell less today.',
      sv: 'Följ en beställning från början till slut. Lös det där det tar stopp, även om du säljer mindre i dag.',
      ru: 'Проследите один заказ от начала до конца. Исправьте то место, где он застревает, даже если сегодня продадите меньше.',
    }),
  },
  55: {
    title: d({
      en: 'Velvet · Sound for eighty seats',
      sv: 'Velvet · Ljud för åttio platser',
      ru: 'Velvet · Звук на восемьдесят мест',
    }),
    opener: d({
      en: 'Give us the same sound system you put in the stadium.',
      sv: 'Ge oss samma ljud som ni satte in på arenan.',
      ru: 'Поставьте нам такой же звук, как на стадионе.',
    }),
    offer: d({
      en: 'We do sound for stadiums and small stages. A full system is {{price}} a year.',
      sv: 'Vi fixar ljud till arenor och små scener. En hel anläggning kostar {{price}} om året.',
      ru: 'Мы делаем звук и для стадионов, и для маленьких сцен. Полная система — {{price}} в год.',
    }),
    brief: d({
      en: 'The venue has eighty seats. Alex did the sound for a stadium.',
      sv: 'Lokalen har åttio platser. Alex har gjort ljudet på en arena.',
      ru: 'В зале восемьдесят мест. Алекс делал звук на стадионе.',
    }),
    value: d({
      en: 'In a room this size, a small system sounds just as clear.',
      sv: 'I ett så här litet rum låter en liten anläggning lika klart.',
      ru: 'В таком зале маленькая система звучит так же чисто.',
    }),
    goal: d({
      en: 'We need to hear every word in the back row.',
      sv: 'Vi måste höra varje ord på sista raden.',
      ru: 'В последнем ряду должно быть слышно каждое слово.',
    }),
    proof: d({
      en: 'Let’s listen from the worst seat in the room.',
      sv: 'Vi sätter oss på den sämsta platsen och lyssnar.',
      ru: 'Давайте послушаем с самого неудобного места.',
    }),
    answer: d({
      en: 'Glad you liked the stadium sound.',
      sv: 'Kul att du gillade ljudet på arenan.',
      ru: 'Рад, что вам понравился звук на стадионе.',
    }),
    warning: d({
      en: 'A stadium for eighty seats?',
      sv: 'En arena för åttio platser?',
      ru: 'Стадион на восемьдесят мест?',
    }),
    lesson: d({
      en: 'Try the smallest thing that could work. You can always go up a size.',
      sv: 'Testa det minsta som kan räcka. Ni kan alltid gå upp en storlek.',
      ru: 'Попробуйте самое маленькое из того, что может подойти. Взять побольше всегда успеете.',
    }),
  },
  56: {
    title: d({
      en: 'Juniper · Easier ordering',
      sv: 'Juniper · Enklare beställningar',
      ru: 'Juniper · Заказывать проще',
    }),
    opener: d({
      en: 'Can we have another month? We still haven’t had a proper look.',
      sv: 'Kan vi få en månad till? Vi har inte hunnit titta ordentligt.',
      ru: 'Можно ещё месяц? Мы так толком и не посмотрели.',
    }),
    offer: d({
      en: 'You can keep the ordering software for {{price}} a year.',
      sv: 'Ni kan behålla beställningsprogrammet för {{price}} om året.',
      ru: 'Программа для заказов останется у вас за {{price}} в год.',
    }),
    brief: d({
      en: 'The shop has already had two free trials.',
      sv: 'Butiken har redan testat gratis två gånger.',
      ru: 'Магазин уже дважды пробовал бесплатно.',
    }),
    value: d({
      en: 'Ordering on a screen saves your manager time every week.',
      sv: 'Att beställa på skärm sparar tid åt er butikschef varje vecka.',
      ru: 'Заказы на экране каждую неделю экономят время вашему директору.',
    }),
    goal: d({
      en: 'Our manager has to be able to use it.',
      sv: 'Vår butikschef måste kunna använda det.',
      ru: 'Наш директор должен суметь этим пользоваться.',
    }),
    proof: d({
      en: 'Let’s place one real order together.',
      sv: 'Vi gör en riktig beställning tillsammans.',
      ru: 'Давайте вместе оформим один настоящий заказ.',
    }),
    answer: d({
      en: 'Let’s find out what got in the way.',
      sv: 'Vi tar reda på vad som kom emellan.',
      ru: 'Давайте разберёмся, что помешало.',
    }),
    warning: d({
      en: 'What would this test show?',
      sv: 'Vad ska testet visa?',
      ru: 'А что покажет эта проба?',
    }),
    lesson: d({
      en: 'More time won’t fix a stuck test. Ask what got in the way, then try one real order.',
      sv: 'Mer tid hjälper inte ett test som har kört fast. Fråga vad som kom emellan och testa sedan en riktig beställning.',
      ru: 'Лишнее время не спасёт застрявшую пробу. Спросите, что помешало, а потом попробуйте один настоящий заказ.',
    }),
  },
  57: {
    title: d({
      en: 'Plum · Food for every party',
      sv: 'Plum · Mat till alla fester',
      ru: 'Plum · Еда на все праздники',
    }),
    opener: d({
      en: 'We’ve chosen our caterer. Yours would be the third quote we need for the file.',
      sv: 'Vi har redan valt vem som ska laga maten. Vi behöver bara en tredje offert till pappren.',
      ru: 'Мы уже выбрали, кто будет готовить. От вас нужна третья цена, просто для отчёта.',
    }),
    offer: d({
      en: 'We can cater all of it for {{price}} a year.',
      sv: 'Vi kan laga maten till allt för {{price}} om året.',
      ru: 'Мы накормим всех за {{price}} в год.',
    }),
    brief: d({
      en: 'Plum needs three written prices and says the caterer is already chosen.',
      sv: 'Plum behöver tre skriftliga priser och säger att det redan är klart vem som lagar maten.',
      ru: 'Компании Plum нужны три цены на бумаге. Говорят, что повара уже выбрали.',
    }),
    value: d({
      en: 'We can take the part nobody else can do.',
      sv: 'Vi kan ta den del som ingen annan klarar.',
      ru: 'Мы возьмём ту часть, с которой не справятся другие.',
    }),
    goal: d({
      en: 'Everyone who works that day has to eat.',
      sv: 'Alla som jobbar den dagen måste få mat.',
      ru: 'Поесть должны все, кто работает в этот день.',
    }),
    proof: d({
      en: 'Come and taste a dinner before you decide.',
      sv: 'Kom och smaka på en middag innan ni bestämmer er.',
      ru: 'Приходите попробовать ужин, а потом решайте.',
    }),
    answer: d({
      en: 'Fair enough. Maybe not everything is decided yet.',
      sv: 'Helt okej. Allt kanske inte är bestämt än.',
      ru: 'Понимаю. Но, может, решено ещё не всё.',
    }),
    warning: d({
      en: 'She only wants a third price',
      sv: 'Hon vill bara ha ett tredje pris',
      ru: 'Ей нужна только третья цена',
    }),
    lesson: d({
      en: 'Find the part that’s still open before you name a price. If nothing is open, don’t spend your evening on it.',
      sv: 'Hitta det som inte är bestämt än innan du nämner ett pris. Är allt redan klart ska du inte lägga kvällen på det.',
      ru: 'Прежде чем называть цену, найдите то, что ещё не решено. Если решено всё, не тратьте на это вечер.',
    }),
  },
  58: {
    title: d({
      en: 'Maple · Just enough gym cards',
      sv: 'Maple · Lagom många gymkort',
      ru: 'Maple · Сколько нужно абонементов',
    }),
    opener: d({
      en: 'We have 80 memberships. Only 23 people showed up last month. Should we cancel?',
      sv: 'Vi har 80 kort. Bara 23 personer var där förra månaden. Ska vi säga upp dem?',
      ru: 'У нас 80 абонементов. В прошлом месяце пришли всего 23 человека. Может, отказаться?',
    }),
    offer: d({
      en: 'Another year with all 80 memberships is {{price}}.',
      sv: 'Ett år till med alla 80 kort kostar {{price}}.',
      ru: 'Ещё год со всеми 80 абонементами — {{price}}.',
    }),
    brief: d({
      en: '80 memberships, and 23 people came last month.',
      sv: '80 gymkort, och 23 personer kom förra månaden.',
      ru: '80 абонементов, а в прошлом месяце пришли 23 человека.',
    }),
    value: d({
      en: 'Pay for the people who always come. The rest can buy day passes.',
      sv: 'Betala för dem som alltid kommer. Resten kan köpa dagsbiljett.',
      ru: 'Платите за тех, кто ходит всегда. Остальным хватит разовых билетов.',
    }),
    goal: d({
      en: 'We only want to pay for what we use.',
      sv: 'Vi vill bara betala för det vi använder.',
      ru: 'Мы хотим платить только за то, чем пользуемся.',
    }),
    proof: d({
      en: 'Let’s look at who came last month.',
      sv: 'Vi tittar på vilka som kom förra månaden.',
      ru: 'Давайте посмотрим, кто приходил в прошлом месяце.',
    }),
    answer: d({
      en: 'Good question. Nobody should pay for empty lockers.',
      sv: 'Bra fråga. Ingen ska betala för tomma skåp.',
      ru: 'Хороший вопрос. Платить за пустые шкафчики незачем.',
    }),
    warning: d({
      en: 'That’s more than they use',
      sv: 'Det är mer än de använder',
      ru: 'Это больше, чем им нужно',
    }),
    lesson: d({
      en: 'Sell what they’ll really use. A smaller deal that fits can last for years.',
      sv: 'Sälj det de verkligen använder. En mindre affär som passar kan hålla i många år.',
      ru: 'Продавайте то, чем правда будут пользоваться. Маленькая, но подходящая сделка может жить годами.',
    }),
  },
  59: {
    title: d({
      en: 'Cedar · The forgotten freight',
      sv: 'Cedar · Den glömda frakten',
      ru: 'Cedar · Забытая доставка',
    }),
    opener: d({
      en: 'I’ve already shown your price to my client. You can’t add freight now.',
      sv: 'Jag har redan visat ert pris för min kund. Du kan inte lägga på frakt nu.',
      ru: 'Клиент уже видел вашу цену. Нельзя теперь добавить доставку.',
    }),
    offer: d({
      en: 'The goods are {{price}} a year. But the freight isn’t in that price.',
      sv: 'Varorna kostar {{price}} om året. Men frakten ingår inte i det priset.',
      ru: 'Товар стоит {{price}} в год. Но доставка в эту цену не вошла.',
    }),
    brief: d({
      en: 'Maya has already shown Alex’s price to a client.',
      sv: 'Maya har redan visat Alex pris för en kund.',
      ru: 'Майя уже показала цену Алекса своему клиенту.',
    }),
    value: d({
      en: 'With the freight sorted out, your client gets one clear price.',
      sv: 'När frakten är löst får din kund ett enda tydligt pris.',
      ru: 'Решим с доставкой, и у вашего клиента будет одна понятная цена.',
    }),
    goal: d({
      en: 'I need something I can show my client by noon.',
      sv: 'Jag behöver något att visa min kund före tolv.',
      ru: 'К полудню мне нужно что-то показать клиенту.',
    }),
    proof: d({
      en: 'Here’s the price again, with every cost on its own line.',
      sv: 'Här är priset igen, med varje kostnad på en egen rad.',
      ru: 'Вот расчёт ещё раз: каждая сумма отдельной строкой.',
    }),
    answer: d({
      en: 'You’re right to be annoyed.',
      sv: 'Jag förstår att du är irriterad.',
      ru: 'Понимаю, почему вы сердитесь.',
    }),
    secret: d({
      en: 'You forgot the freight. That’s your mistake, so say it first.',
      sv: 'Du glömde frakten. Felet är ditt, så säg det först.',
      ru: 'Вы забыли про доставку. Это ваша ошибка, так что начните с неё.',
    }),
    warning: d({
      en: 'She needs the whole story first',
      sv: 'Hon behöver hela historien först',
      ru: 'Сначала расскажите ей всё',
    }),
    lesson: d({
      en: 'Say “my mistake” early. Then there’s still time to fix it together.',
      sv: 'Säg ”mitt fel” tidigt. Då hinner ni lösa det tillsammans.',
      ru: 'Скажите «моя ошибка» сразу. Тогда ещё есть время всё исправить вместе.',
    }),
  },
  60: {
    title: d({
      en: 'Garnet · There’s a new boss',
      sv: 'Garnet · Ny chef på plats',
      ru: 'Garnet · Новый начальник',
    }),
    opener: d({
      en: 'I’ve inherited this project. Give me one reason I shouldn’t cancel it.',
      sv: 'Jag har fått ta över det här projektet. Ge mig ett skäl att inte lägga ner det.',
      ru: 'Мне этот проект достался по наследству. Назовите хоть одну причину его не закрывать.',
    }),
    offer: d({
      en: 'Your last director said yes to this for {{price}} a year.',
      sv: 'Er förra chef sa ja till det här för {{price}} om året.',
      ru: 'Ваш прежний директор согласился на это за {{price}} в год.',
    }),
    brief: d({
      en: 'The director who said yes has left. Maya has taken over.',
      sv: 'Chefen som sa ja har slutat. Maya har tagit över.',
      ru: 'Директор, который согласился, ушёл. Теперь решает Майя.',
    }),
    value: d({
      en: 'This can help with your plans too, not only the old ones.',
      sv: 'Det här kan hjälpa dina planer också, inte bara de gamla.',
      ru: 'Это поможет и вашим планам, а не только прежним.',
    }),
    goal: d({
      en: 'It has to help with my goals, not the old director’s.',
      sv: 'Det måste hjälpa mina mål, inte den förra chefens.',
      ru: 'Это должно помогать моим целям, а не целям прежнего директора.',
    }),
    proof: d({
      en: 'Let’s check it against last month’s numbers.',
      sv: 'Vi jämför med förra månadens siffror.',
      ru: 'Давайте сверим с цифрами за прошлый месяц.',
    }),
    answer: d({
      en: 'Forget the old plan. Yours is the one that counts.',
      sv: 'Glöm den gamla planen. Det är din som räknas.',
      ru: 'Забудем про старый план. Важен ваш.',
    }),
    warning: d({
      en: 'That was the old boss’s reason',
      sv: 'Det var förra chefens skäl',
      ru: 'Это было важно прежнему директору',
    }),
    lesson: d({
      en: 'A new boss has new goals. Ask what they are before you bring out the old offer.',
      sv: 'En ny chef har nya mål. Fråga vilka de är innan du tar fram det gamla förslaget.',
      ru: 'У нового директора новые цели. Спросите о них, а потом доставайте старое предложение.',
    }),
  },
  61: {
    title: d({
      en: 'Harbor · Forty branches',
      sv: 'Harbor · Fyrtio kontor',
      ru: 'Harbor · Сорок филиалов',
    }),
    opener: d({
      en: 'The pilot worked. Send me a quote for all 40 branches. The managers object, but they’ll use it if I tell them to.',
      sv: 'Testet gick bra. Skicka pris för alla 40 kontor. Cheferna där är emot, men de använder det om jag säger till.',
      ru: 'Проба удалась. Посчитайте на все 40 филиалов. Директора против, но если я скажу, будут пользоваться.',
    }),
    offer: d({
      en: 'We can bring this to all 40 branches for {{price}} a year.',
      sv: 'Vi kan ta det här till alla 40 kontor för {{price}} om året.',
      ru: 'Запустим это во всех 40 филиалах за {{price}} в год.',
    }),
    brief: d({
      en: 'One branch has tried it. There are 40.',
      sv: 'Ett kontor har testat. Det finns 40.',
      ru: 'Попробовал один филиал. А всего их 40.',
    }),
    value: d({
      en: 'A quick check-in gives your staff more time with customers.',
      sv: 'En snabb incheckning ger personalen mer tid för kunderna.',
      ru: 'Быстрая регистрация оставляет сотрудникам больше времени на клиентов.',
    }),
    goal: d({
      en: 'It has to work in every branch.',
      sv: 'Det måste funka på varje kontor.',
      ru: 'Это должно работать в каждом филиале.',
    }),
    proof: d({
      en: 'Let’s try it in your busiest branch next.',
      sv: 'Vi testar på ert mest stressade kontor härnäst.',
      ru: 'Давайте теперь попробуем в самом загруженном филиале.',
    }),
    answer: d({
      en: 'I’m glad the test went well.',
      sv: 'Kul att testet gick bra.',
      ru: 'Рад, что проба удалась.',
    }),
    warning: d({ en: 'All 40 at once?', sv: 'Alla 40 på en gång?', ru: 'Все 40 сразу?' }),
    lesson: d({
      en: 'One good test isn’t forty. Try the hardest branch next.',
      sv: 'Ett bra test är inte fyrtio. Testa det svåraste kontoret härnäst.',
      ru: 'Одна удачная проба — это ещё не сорок. Теперь попробуйте в самом трудном филиале.',
    }),
  },
  62: {
    title: d({
      en: 'Honey · Cakes that can’t be late',
      sv: 'Honey · Tårtor som inte får bli sena',
      ru: 'Honey · Торты, которым нельзя опаздывать',
    }),
    opener: d({
      en: 'You hit 98% on time. Both late deliveries were wedding cakes.',
      sv: '98 % kom i tid. De två som var sena var bröllopstårtor.',
      ru: 'Вовремя пришло 98 %. А оба опоздания — свадебные торты.',
    }),
    offer: d({
      en: 'We can keep driving for you for {{price}} a year.',
      sv: 'Vi kan fortsätta köra åt er för {{price}} om året.',
      ru: 'Мы готовы и дальше возить ваши заказы за {{price}} в год.',
    }),
    brief: d({
      en: '98 of the last 100 orders came on time.',
      sv: '98 av de senaste 100 leveranserna kom i tid.',
      ru: 'Из последних 100 заказов вовремя пришли 98.',
    }),
    value: d({
      en: 'We can give the wedding cakes a driver of their own.',
      sv: 'Vi kan ge bröllopstårtorna en egen förare.',
      ru: 'Свадебным тортам можно дать отдельного водителя.',
    }),
    goal: d({
      en: 'A wedding cake can never be late.',
      sv: 'En bröllopstårta får aldrig bli sen.',
      ru: 'Свадебный торт не может опоздать.',
    }),
    proof: d({
      en: 'Let’s look at the wedding cakes only.',
      sv: 'Vi tittar bara på bröllopstårtorna.',
      ru: 'Давайте посмотрим только на свадебные торты.',
    }),
    answer: d({
      en: 'Two late wedding cakes are two too many.',
      sv: 'Två sena bröllopstårtor är två för många.',
      ru: 'Два опоздавших свадебных торта — это на два больше, чем можно.',
    }),
    warning: d({ en: '98% of what?', sv: '98 % av vad?', ru: '98 % чего?' }),
    lesson: d({
      en: 'Ask which orders can never be late. Then show how you did on exactly those.',
      sv: 'Fråga vilka leveranser som aldrig får bli sena. Visa sedan hur det gick med just dem.',
      ru: 'Спросите, какие заказы никак не могут опоздать. И покажите, как вы справились именно с ними.',
    }),
  },
  63: {
    title: d({
      en: 'Coral · Labels for the big day',
      sv: 'Coral · Etiketter till den stora dagen',
      ru: 'Coral · Этикетки к большому дню',
    }),
    opener: d({
      en: 'The samples look perfect. Can we approve the whole print run now?',
      sv: 'Proverna ser perfekta ut. Kan vi godkänna hela tryckningen nu?',
      ru: 'Образцы идеальные. Можно запускать весь тираж?',
    }),
    offer: d({
      en: 'We can print all your labels for {{price}} a year.',
      sv: 'Vi kan trycka alla era etiketter för {{price}} om året.',
      ru: 'Напечатаем все ваши этикетки за {{price}} в год.',
    }),
    brief: d({
      en: 'Maya has seen the samples and likes them.',
      sv: 'Maya har sett proverna och gillar dem.',
      ru: 'Майя видела образцы, и они ей нравятся.',
    }),
    value: d({
      en: 'Labels that can take rain save you from printing twice.',
      sv: 'Etiketter som tål regn gör att ni slipper trycka två gånger.',
      ru: 'Если этикетки выдержат дождь, не придётся печатать дважды.',
    }),
    goal: d({
      en: 'The labels have to look good on launch day.',
      sv: 'Etiketterna måste se bra ut på premiärdagen.',
      ru: 'В день запуска этикетки должны выглядеть отлично.',
    }),
    proof: d({
      en: 'Let’s put two samples in water and look together.',
      sv: 'Vi lägger två prov i vatten och tittar tillsammans.',
      ru: 'Давайте опустим два образца в воду и посмотрим вместе.',
    }),
    answer: d({
      en: 'I’m glad you like them.',
      sv: 'Vad roligt att du gillar dem.',
      ru: 'Рад, что они вам нравятся.',
    }),
    secret: d({
      en: 'The ink ran on two wet samples. Maya has only seen the dry ones.',
      sv: 'Färgen rann på två blöta prov. Maya har bara sett de torra.',
      ru: 'На двух мокрых образцах потекла краска. Майя видела только сухие.',
    }),
    warning: d({
      en: 'She hasn’t seen the wet ones',
      sv: 'Hon har inte sett de blöta',
      ru: 'Мокрых она ещё не видела',
    }),
    lesson: d({
      en: 'Bad news gets worse the longer you wait. Tell her early, and bring a plan.',
      sv: 'Dåliga nyheter blir värre ju längre du väntar. Berätta tidigt och ha en plan med dig.',
      ru: 'Чем дольше тянуть, тем хуже плохая новость. Скажите сразу и предложите план.',
    }),
  },
  64: {
    title: d({
      en: 'Fig · A kitchen on paper',
      sv: 'Fig · Ett kök på papper',
      ru: 'Fig · Кухня на бумаге',
    }),
    opener: d({
      en: 'Send the floor plan and the full shopping list. Then we’ll decide whether to hire you.',
      sv: 'Skicka ritningen och hela inköpslistan. Sen bestämmer vi om vi anlitar dig.',
      ru: 'Пришлите чертёж и полный список покупок. А потом мы решим, нанимать ли вас.',
    }),
    offer: d({
      en: 'We design kitchens and fit them. Together it’s {{price}} a year.',
      sv: 'Vi ritar kök och monterar dem. Tillsammans kostar det {{price}} om året.',
      ru: 'Мы проектируем кухни и собираем их. Вместе это {{price}} в год.',
    }),
    brief: d({
      en: 'Alex sells the drawing and the fitting separately.',
      sv: 'Alex säljer ritningen och monteringen var för sig.',
      ru: 'Алекс продаёт проект и сборку по отдельности.',
    }),
    value: d({
      en: 'With a good drawing, anyone can build it right the first time.',
      sv: 'Med en bra ritning blir köket rätt på första försöket.',
      ru: 'С хорошим чертежом кухню соберут правильно с первого раза.',
    }),
    goal: d({
      en: 'We need a kitchen that’s easy to cook in.',
      sv: 'Vi behöver ett kök som är lätt att laga mat i.',
      ru: 'Нам нужна кухня, где удобно готовить.',
    }),
    proof: d({
      en: 'Here’s a drawing we made for another kitchen.',
      sv: 'Här är en ritning vi gjorde till ett annat kök.',
      ru: 'Вот чертёж, который мы сделали для другой кухни.',
    }),
    answer: d({
      en: 'I’d love to show you how we work.',
      sv: 'Jag visar gärna hur vi jobbar.',
      ru: 'С радостью покажу, как мы работаем.',
    }),
    warning: d({
      en: 'You’re about to work for free',
      sv: 'Nu är du på väg att jobba gratis',
      ru: 'Сейчас вы поработаете бесплатно',
    }),
    lesson: d({
      en: 'A sample shows what you can do. The finished plan is the thing you sell.',
      sv: 'Ett exempel visar vad du kan. Den färdiga ritningen är det du säljer.',
      ru: 'Пример показывает, что вы умеете. А готовый проект — это то, что вы продаёте.',
    }),
  },
  65: {
    title: d({
      en: 'Poppy · Signs for opening day',
      sv: 'Poppy · Skyltar till öppningen',
      ru: 'Poppy · Вывески к открытию',
    }),
    opener: d({
      en: 'We’re ready. You’ll throw in the window lettering too, right?',
      sv: 'Då kör vi. Du bjuder väl på texten på fönstret också?',
      ru: 'Мы готовы. Надпись на витрине сделаете в подарок?',
    }),
    offer: d({
      en: 'The shop sign and the menu board are {{price}} a year.',
      sv: 'Butiksskylten och menytavlan kostar {{price}} om året.',
      ru: 'Вывеска и доска с меню — {{price}} в год.',
    }),
    brief: d({
      en: 'The order is a shop sign and a menu board.',
      sv: 'Beställningen är en butiksskylt och en menytavla.',
      ru: 'В заказе вывеска и доска с меню.',
    }),
    value: d({
      en: 'A clear sign brings people in from the street.',
      sv: 'En tydlig skylt lockar in folk från gatan.',
      ru: 'Понятная вывеска приводит людей с улицы.',
    }),
    goal: d({
      en: 'Everyone has to see that we’re open.',
      sv: 'Alla måste se att vi har öppet.',
      ru: 'Все должны видеть, что мы открылись.',
    }),
    proof: d({
      en: 'Stand across the street and see if you can read this one.',
      sv: 'Ställ dig på andra sidan gatan och se om du kan läsa den här.',
      ru: 'Встаньте через дорогу и проверьте, читается ли эта вывеска.',
    }),
    answer: d({
      en: 'Great that you’re ready to go.',
      sv: 'Vad bra att ni är redo.',
      ru: 'Отлично, что вы готовы.',
    }),
    warning: d({
      en: 'That sounded like a yes',
      sv: 'Det lät som ett ja',
      ru: 'Это прозвучало как «да»',
    }),
    lesson: d({
      en: 'One more thing is still work. Swap it for something, or put a price on it.',
      sv: 'En sak till är också jobb. Byt den mot något eller sätt ett pris på den.',
      ru: 'Ещё одна мелочь — тоже работа. Обменяйте её на что-то или назовите цену.',
    }),
  },
  66: {
    title: d({
      en: 'Quill · A logo for five owners',
      sv: 'Quill · En logga för fem ägare',
      ru: 'Quill · Логотип для пяти владельцев',
    }),
    opener: d({
      en: 'All five partners have to love the logo. Just keep going until we do.',
      sv: 'Alla fem ägarna måste älska loggan. Fortsätt bara tills vi gör det.',
      ru: 'Логотип должен понравиться всем пяти владельцам. Просто рисуйте, пока не понравится.',
    }),
    offer: d({
      en: 'A new logo and everything that goes with it is {{price}} a year.',
      sv: 'En ny logga och allt som hör till kostar {{price}} om året.',
      ru: 'Новый логотип и всё, что к нему нужно, — {{price}} в год.',
    }),
    brief: d({
      en: 'The company has five owners. Nobody has said who decides.',
      sv: 'Företaget har fem ägare. Ingen har sagt vem som bestämmer.',
      ru: 'У фирмы пять владельцев. Кто решает, никто не сказал.',
    }),
    value: d({
      en: 'A logo people remember works for you every day.',
      sv: 'En logga som folk minns jobbar för er varje dag.',
      ru: 'Логотип, который запоминают, работает на вас каждый день.',
    }),
    goal: d({
      en: 'We want a logo we can all be proud of.',
      sv: 'Vi vill ha en logga som alla kan vara stolta över.',
      ru: 'Нам нужен логотип, которым будут гордиться все.',
    }),
    proof: d({
      en: 'Here are three sketches. Which one feels like you?',
      sv: 'Här är tre skisser. Vilken känns som ni?',
      ru: 'Вот три наброска. Какой больше похож на вас?',
    }),
    answer: d({
      en: 'Five owners means five opinions. That’s fine.',
      sv: 'Fem ägare betyder fem åsikter. Det är helt okej.',
      ru: 'Пять владельцев — пять мнений. Это нормально.',
    }),
    warning: d({
      en: 'You just promised endless changes',
      sv: 'Nu lovade du att ändra för evigt',
      ru: 'Вы пообещали править вечно',
    }),
    lesson: d({
      en: 'Before you say yes, agree who decides and how many rounds are included.',
      sv: 'Bestäm vem som säger ja och hur många rundor som ingår innan du går med på något.',
      ru: 'Прежде чем соглашаться, решите, за кем последнее слово и сколько кругов правок входит в цену.',
    }),
  },
  67: {
    title: d({
      en: 'Saffron · Bills in many languages',
      sv: 'Saffron · Fakturor på flera språk',
      ru: 'Saffron · Счета на разных языках',
    }),
    opener: d({
      en: 'If you put automatic translation in the contract for June, we’ll sign today.',
      sv: 'Skriv in automatisk översättning till juni i avtalet, så skriver vi på i dag.',
      ru: 'Впишите в договор автоматический перевод к июню, и мы подпишем сегодня.',
    }),
    offer: d({
      en: 'Our billing software is {{price}} a year.',
      sv: 'Vårt fakturaprogram kostar {{price}} om året.',
      ru: 'Наша программа для счетов стоит {{price}} в год.',
    }),
    brief: d({
      en: 'The software can’t translate bills yet.',
      sv: 'Programmet kan inte översätta fakturor än.',
      ru: 'Программа пока не умеет переводить счета.',
    }),
    value: d({
      en: 'When customers understand the bill, they pay sooner.',
      sv: 'När kunderna förstår fakturan betalar de snabbare.',
      ru: 'Когда клиенты понимают счёт, они платят быстрее.',
    }),
    goal: d({
      en: 'Our customers have to understand their bills.',
      sv: 'Våra kunder måste förstå sina fakturor.',
      ru: 'Клиенты должны понимать наши счета.',
    }),
    proof: d({
      en: 'Let’s make one real bill today and see if it works for you.',
      sv: 'Vi gör en riktig faktura i dag och ser om den funkar för er.',
      ru: 'Давайте сегодня сделаем один настоящий счёт и посмотрим, подойдёт ли он.',
    }),
    answer: d({
      en: 'I want to be honest about what’s ready.',
      sv: 'Jag vill vara ärlig med vad som är klart.',
      ru: 'Хочу честно сказать, что уже готово.',
    }),
    warning: d({
      en: 'Did you just promise June?',
      sv: 'Lovade du juni nu?',
      ru: 'Вы только что пообещали июнь?',
    }),
    lesson: d({
      en: 'Don’t promise what isn’t built. Find the small part they need and test that.',
      sv: 'Lova inte det som inte finns än. Hitta den lilla del de behöver och testa den.',
      ru: 'Не обещайте того, чего ещё нет. Найдите маленькую часть, которая правда нужна, и проверьте её.',
    }),
  },
  68: {
    title: d({
      en: 'Mocha · Coffee for the whole town',
      sv: 'Mocha · Kaffe till hela stan',
      ru: 'Mocha · Кофе для всего города',
    }),
    opener: d({
      en: 'We’ll stock your coffee if nobody else in town can sell it.',
      sv: 'Vi tar in ert kaffe om ingen annan i stan får sälja det.',
      ru: 'Возьмём ваш кофе, если в городе его больше никто не будет продавать.',
    }),
    offer: d({
      en: 'Our coffee in your café is {{price}} a year.',
      sv: 'Vårt kaffe på ert kafé kostar {{price}} om året.',
      ru: 'Наш кофе в вашем кафе — {{price}} в год.',
    }),
    brief: d({
      en: 'Alex already sells coffee in several places in town.',
      sv: 'Alex säljer redan kaffe på flera ställen i stan.',
      ru: 'Алекс уже продаёт кофе в нескольких местах города.',
    }),
    value: d({
      en: 'People come back for a coffee they like.',
      sv: 'Folk kommer tillbaka för ett kaffe de gillar.',
      ru: 'За любимым кофе люди возвращаются.',
    }),
    goal: d({
      en: 'We want something people come to us for.',
      sv: 'Vi vill ha något som folk kommer just till oss för.',
      ru: 'Нам нужно то, за чем придут именно к нам.',
    }),
    proof: d({
      en: 'Let your guests try two blends and pick one.',
      sv: 'Låt era gäster prova två blandningar och välja en.',
      ru: 'Дайте гостям попробовать две смеси и выбрать одну.',
    }),
    answer: d({
      en: 'I’m glad you want our coffee.',
      sv: 'Kul att ni vill ha vårt kaffe.',
      ru: 'Рад, что вам нужен наш кофе.',
    }),
    warning: d({
      en: 'Did you just give away the whole town?',
      sv: 'Gav du bort hela stan nu?',
      ru: 'Вы отдали целый город?',
    }),
    lesson: d({
      en: 'Ask what she’s really afraid of. Then promise only that, and only for a while.',
      sv: 'Fråga vad hon egentligen är rädd för. Lova bara det, och bara en tid.',
      ru: 'Спросите, чего она на самом деле боится. Обещайте только это и только на время.',
    }),
  },
  69: {
    title: d({
      en: 'Nutmeg · The lowest price forever',
      sv: 'Nutmeg · Lägsta priset för alltid',
      ru: 'Nutmeg · Самая низкая цена навсегда',
    }),
    opener: d({
      en: 'If you ever sell for less, I want my price cut too.',
      sv: 'Om ni någonsin säljer billigare vill jag också få sänkt pris.',
      ru: 'Если вы когда-нибудь продадите дешевле, снизьте цену и мне.',
    }),
    offer: d({
      en: 'For the amount you order, it’s {{price}} a year.',
      sv: 'För den mängd ni beställer kostar det {{price}} om året.',
      ru: 'За такой объём выходит {{price}} в год.',
    }),
    brief: d({
      en: 'Every customer orders a different amount.',
      sv: 'Alla kunder beställer olika mycket.',
      ru: 'Все клиенты заказывают разное количество.',
    }),
    value: d({
      en: 'A steady price makes your year easy to plan.',
      sv: 'Ett fast pris gör det lätt att planera året.',
      ru: 'С твёрдой ценой легко планировать год.',
    }),
    goal: d({
      en: 'I have to know that our price is fair.',
      sv: 'Jag måste veta att vårt pris är rimligt.',
      ru: 'Мне нужно знать, что цена у нас честная.',
    }),
    proof: d({
      en: 'Here’s how we work out the price, step by step.',
      sv: 'Så här räknar vi ut priset, steg för steg.',
      ru: 'Вот как мы считаем цену, шаг за шагом.',
    }),
    answer: d({
      en: 'You want a fair price. So do I.',
      sv: 'Du vill ha ett rimligt pris. Det vill jag också.',
      ru: 'Вы хотите честную цену. Я тоже.',
    }),
    warning: d({
      en: 'That’s a promise about every future deal',
      sv: 'Då lovar du något om alla kommande affärer',
      ru: 'Это обещание про все будущие сделки',
    }),
    lesson: d({
      en: 'Don’t promise the lowest price forever. Offer to compare orders that are really alike.',
      sv: 'Lova inte lägsta pris för alltid. Föreslå att ni jämför beställningar som verkligen är lika.',
      ru: 'Не обещайте самую низкую цену навсегда. Предложите сравнивать только похожие заказы.',
    }),
  },
  70: {
    title: d({
      en: 'Marble · The famous architect',
      sv: 'Marble · Den kända arkitekten',
      ru: 'Marble · Знаменитый архитектор',
    }),
    opener: d({
      en: 'We chose you for your lead architect. We want her in every meeting.',
      sv: 'Vi valde er för er chefsarkitekt. Vi vill ha henne på varje möte.',
      ru: 'Мы выбрали вас из-за главного архитектора. Она нужна нам на каждой встрече.',
    }),
    offer: d({
      en: 'Our whole team will build this with you for {{price}} a year.',
      sv: 'Hela vårt team bygger det här med er för {{price}} om året.',
      ru: 'Вся наша команда построит это с вами за {{price}} в год.',
    }),
    brief: d({
      en: 'The lead architect showed the idea. Another architect runs the weekly meetings.',
      sv: 'Chefsarkitekten visade idén. En annan arkitekt håller i mötena varje vecka.',
      ru: 'Идею показала главный архитектор. Еженедельные встречи ведёт другой архитектор.',
    }),
    value: d({
      en: 'You get her ideas and a whole team to build them.',
      sv: 'Ni får hennes idéer och ett helt team som bygger dem.',
      ru: 'Вы получаете её идеи и целую команду, которая их построит.',
    }),
    goal: d({
      en: 'The building has to end up like the drawing.',
      sv: 'Huset måste bli som på ritningen.',
      ru: 'Здание должно получиться таким, как на чертеже.',
    }),
    proof: d({
      en: 'Come and see a building the same team finished.',
      sv: 'Kom och titta på ett hus som samma team har byggt.',
      ru: 'Приезжайте посмотреть дом, который построила та же команда.',
    }),
    answer: d({
      en: 'She’s good. I understand why you want her.',
      sv: 'Hon är duktig. Jag förstår att ni vill ha henne.',
      ru: 'Она мастер. Понимаю, почему вы хотите именно её.',
    }),
    warning: d({
      en: 'Can she really be at every meeting?',
      sv: 'Kan hon verkligen vara med på varje möte?',
      ru: 'Она правда сможет быть на каждой встрече?',
    }),
    lesson: d({
      en: 'Promise the moments that matter, not every minute. Then keep the promise.',
      sv: 'Lova de viktiga stunderna, inte varje minut. Och håll det du lovar.',
      ru: 'Обещайте главные моменты, а не каждую минуту. И сдержите слово.',
    }),
  },
  71: {
    title: d({
      en: 'Walnut · Who buys the wood?',
      sv: 'Walnut · Vem köper virket?',
      ru: 'Walnut · Кто купит дерево?',
    }),
    opener: d({
      en: 'Our accounts team pays 90 days after delivery. Everyone accepts that.',
      sv: 'Vår ekonomiavdelning betalar 90 dagar efter leverans. Alla går med på det.',
      ru: 'Наша бухгалтерия платит через 90 дней после доставки. Все соглашаются.',
    }),
    offer: d({
      en: 'The wood and the fitting are {{price}} a year.',
      sv: 'Virket och monteringen kostar {{price}} om året.',
      ru: 'Дерево и установка — {{price}} в год.',
    }),
    brief: d({
      en: 'The wood has to be bought before the work can start.',
      sv: 'Virket måste köpas innan jobbet kan börja.',
      ru: 'Дерево надо купить ещё до начала работы.',
    }),
    value: d({
      en: 'Good wood lasts, so you only build it once.',
      sv: 'Bra virke håller, så ni bygger bara en gång.',
      ru: 'Хорошее дерево служит долго, и строить дважды не придётся.',
    }),
    goal: d({
      en: 'We want rooms that feel warm.',
      sv: 'Vi vill ha rum som känns varma.',
      ru: 'Мы хотим, чтобы в комнатах было уютно.',
    }),
    proof: d({
      en: 'Feel this piece. It’s the wood we’d use.',
      sv: 'Känn på den här biten. Det är virket vi skulle använda.',
      ru: 'Потрогайте этот кусочек. Мы возьмём именно такое дерево.',
    }),
    answer: d({
      en: 'Ninety days is a long time for a small company.',
      sv: 'Nittio dagar är länge för ett litet företag.',
      ru: 'Для маленькой фирмы девяносто дней — это долго.',
    }),
    warning: d({
      en: 'You’re paying for their timber',
      sv: 'Nu betalar du deras virke',
      ru: 'Вы платите за их дерево',
    }),
    lesson: d({
      en: 'Don’t be your customer’s bank. Get the big costs paid first.',
      sv: 'Var inte kundens bank. Se till att de stora kostnaderna betalas först.',
      ru: 'Не будьте банком для клиента. Пусть сначала оплатят самые большие расходы.',
    }),
  },
  72: {
    title: d({
      en: 'Clover · Sixty guests or more',
      sv: 'Clover · Sextio gäster eller fler',
      ru: 'Clover · Шестьдесят гостей или больше',
    }),
    opener: d({
      en: 'It could be 60 guests or 140. Can I confirm on the morning of the event?',
      sv: 'Vi blir 60 gäster, eller 140. Kan jag säga till samma morgon?',
      ru: 'Будет 60 гостей. Или 140. Можно сказать точно утром в тот же день?',
    }),
    offer: d({
      en: 'Food for your outdoor parties is {{price}} a year.',
      sv: 'Mat till era fester utomhus kostar {{price}} om året.',
      ru: 'Еда для ваших праздников на улице — {{price}} в год.',
    }),
    brief: d({
      en: 'Nobody knows yet how many guests will come.',
      sv: 'Ingen vet än hur många gäster som kommer.',
      ru: 'Сколько придёт гостей, пока не знает никто.',
    }),
    value: d({
      en: 'Happy guests remember the food.',
      sv: 'Glada gäster minns maten.',
      ru: 'Довольные гости запоминают еду.',
    }),
    goal: d({
      en: 'Nobody should go home hungry.',
      sv: 'Ingen ska gå hem hungrig.',
      ru: 'Никто не должен уйти голодным.',
    }),
    proof: d({
      en: 'Taste both menus and tell me what you think.',
      sv: 'Smaka på båda menyerna och säg vad du tycker.',
      ru: 'Попробуйте оба меню и скажите, что думаете.',
    }),
    answer: d({
      en: 'That’s a big difference for a kitchen.',
      sv: 'Det är stor skillnad för ett kök.',
      ru: 'Для кухни это большая разница.',
    }),
    warning: d({
      en: 'Who pays for the empty plates?',
      sv: 'Vem betalar de tomma tallrikarna?',
      ru: 'Кто заплатит за пустые тарелки?',
    }),
    lesson: d({
      en: 'Get the sure part paid first. Then plan something simpler for the maybes.',
      sv: 'Se till att det säkra betalas först. Planera sedan något enklare för dem som kanske kommer.',
      ru: 'Пусть сначала оплатят то, что точно. А для тех, кто «может быть», придумайте вариант попроще.',
    }),
  },
  73: {
    title: d({
      en: 'Lantern · Photos that sell homes',
      sv: 'Lantern · Bilder som säljer hus',
      ru: 'Lantern · Фото, которые продают дома',
    }),
    opener: d({
      en: 'I’ll pay you for every house sold. Nothing for the photos upfront.',
      sv: 'Du får betalt för varje hus som säljs. Inget för bilderna i förväg.',
      ru: 'Буду платить за каждый проданный дом. А за сами фото вперёд ничего.',
    }),
    offer: d({
      en: 'Photos of all your houses are {{price}} a year.',
      sv: 'Bilder på alla era hus kostar {{price}} om året.',
      ru: 'Съёмка всех ваших домов — {{price}} в год.',
    }),
    brief: d({
      en: 'Alex takes the photos. Other people sell the houses.',
      sv: 'Alex tar bilderna. Andra säljer husen.',
      ru: 'Алекс делает фото. Продают дома другие.',
    }),
    value: d({
      en: 'With good photos, more people come and look.',
      sv: 'Med bra bilder kommer fler på visning.',
      ru: 'С хорошими фото посмотреть дом приходит больше людей.',
    }),
    goal: d({
      en: 'We want people to fall in love with the house.',
      sv: 'Vi vill att folk ska bli kära i huset.',
      ru: 'Мы хотим, чтобы люди влюблялись в дом.',
    }),
    proof: d({
      en: 'Look at these two photos of the same kitchen.',
      sv: 'Titta på de här två bilderna av samma kök.',
      ru: 'Посмотрите на два фото одной и той же кухни.',
    }),
    answer: d({
      en: 'I like that you believe in the photos.',
      sv: 'Kul att du tror på bilderna.',
      ru: 'Приятно, что вы верите в наши фото.',
    }),
    warning: d({
      en: 'You’ve worked, but who pays?',
      sv: 'Du har jobbat, men vem betalar?',
      ru: 'Вы поработали, а кто заплатит?',
    }),
    lesson: d({
      en: 'Get paid for what you control. Keep the rest as a bonus.',
      sv: 'Ta betalt för det du själv styr över. Resten kan bli en bonus.',
      ru: 'Берите деньги за то, что зависит от вас. Остальное пусть будет бонусом.',
    }),
  },
  74: {
    title: d({
      en: 'Raven · Two weeks in May',
      sv: 'Raven · Två veckor i maj',
      ru: 'Raven · Две недели мая',
    }),
    opener: d({
      en: 'Keep the first two weeks of May free. We’ll know in April if the film goes ahead.',
      sv: 'Håll de två första veckorna i maj lediga. I april vet vi om filmen blir av.',
      ru: 'Не занимайте первые две недели мая. В апреле узнаем, будет ли фильм.',
    }),
    offer: d({
      en: 'Filming with me is {{price}} a year.',
      sv: 'Att filma med mig kostar {{price}} om året.',
      ru: 'Съёмки со мной — {{price}} в год.',
    }),
    brief: d({
      en: 'It’s not sure that the film will happen.',
      sv: 'Det är inte säkert att filmen blir av.',
      ru: 'Будет ли фильм, ещё неизвестно.',
    }),
    value: d({
      en: 'With the same person behind the camera, the whole film looks right.',
      sv: 'Med samma person bakom kameran hänger hela filmen ihop.',
      ru: 'Когда снимает один человек, фильм получается цельным.',
    }),
    goal: d({
      en: 'We need someone we can count on.',
      sv: 'Vi behöver någon vi kan lita på.',
      ru: 'Нам нужен надёжный человек.',
    }),
    proof: d({
      en: 'Here’s a scene I filmed last year.',
      sv: 'Här är en scen som jag filmade förra året.',
      ru: 'Вот сцена, которую я снял в прошлом году.',
    }),
    answer: d({
      en: 'It sounds like a fun film.',
      sv: 'Det låter som en rolig film.',
      ru: 'Похоже, фильм будет интересный.',
    }),
    warning: d({
      en: 'You’re keeping those days for free',
      sv: 'Du håller dagarna gratis',
      ru: 'Вы держите эти дни бесплатно',
    }),
    lesson: d({
      en: 'Your time costs money, even when nothing happens. Ask for a fee, or set a date to let go.',
      sv: 'Din tid kostar även när inget händer. Ta en avgift eller bestäm ett datum då du släpper dagarna.',
      ru: 'Ваше время стоит денег, даже если ничего не происходит. Попросите плату или назначьте день, когда отпустите даты.',
    }),
  },
  75: {
    title: d({
      en: 'Copper · Machines that are almost new',
      sv: 'Copper · Maskiner som nästan är nya',
      ru: 'Copper · Почти новые станки',
    }),
    opener: d({
      en: 'I can’t tell the board we’re replacing machines we bought six months ago.',
      sv: 'Jag kan inte säga till styrelsen att vi ska byta maskiner som vi köpte för sex månader sedan.',
      ru: 'Не могу же я сказать совету директоров, что мы меняем станки, купленные полгода назад.',
    }),
    offer: d({
      en: 'A full set of new machines is {{price}} a year.',
      sv: 'En hel uppsättning nya maskiner kostar {{price}} om året.',
      ru: 'Полный набор новых станков — {{price}} в год.',
    }),
    brief: d({
      en: 'The factory bought its machines six months ago.',
      sv: 'Fabriken köpte sina maskiner för sex månader sedan.',
      ru: 'Фабрика купила станки шесть месяцев назад.',
    }),
    value: d({
      en: 'One new machine can take the jobs the others can’t.',
      sv: 'En ny maskin kan ta de jobb som de andra inte klarar.',
      ru: 'Один новый станок возьмёт то, с чем не справляются остальные.',
    }),
    goal: d({
      en: 'We have to get every order out of the door.',
      sv: 'Vi måste få ut varje beställning.',
      ru: 'Нам нужно выполнить каждый заказ.',
    }),
    proof: d({
      en: 'Let’s run one of your big orders on our machine.',
      sv: 'Vi kör en av era stora beställningar på vår maskin.',
      ru: 'Давайте сделаем один ваш большой заказ на нашем станке.',
    }),
    answer: d({
      en: 'Six months ago you made the best choice you could.',
      sv: 'För sex månader sedan gjorde ni det bästa valet ni kunde.',
      ru: 'Шесть месяцев назад вы сделали лучший выбор, какой могли.',
    }),
    warning: d({
      en: 'That throws out what still works',
      sv: 'Då kastar ni det som fungerar',
      ru: 'Так вы выбросите то, что работает',
    }),
    lesson: d({
      en: 'Keep what works and add one piece. A small step is easier to say yes to.',
      sv: 'Behåll det som fungerar och lägg till en sak. Ett litet steg är lättare att säga ja till.',
      ru: 'Оставьте то, что работает, и добавьте что-то одно. На маленький шаг легче согласиться.',
    }),
  },
  76: {
    title: d({
      en: 'Pine · Furniture in boxes',
      sv: 'Pine · Möbler i kartonger',
      ru: 'Pine · Мебель в коробках',
    }),
    opener: d({
      en: 'Wait, you’re delivering the furniture in boxes? Who’s putting it together?',
      sv: 'Vänta, kommer möblerna i kartonger? Vem ska skruva ihop dem?',
      ru: 'Подождите, мебель приедет в коробках? А кто её соберёт?',
    }),
    offer: d({
      en: 'Furniture for all your events is {{price}} a year, with delivery.',
      sv: 'Möbler till alla era evenemang kostar {{price}} om året, med leverans.',
      ru: 'Мебель на все ваши мероприятия — {{price}} в год, с доставкой.',
    }),
    brief: d({
      en: 'The price says delivery. It says nothing about building the furniture.',
      sv: 'I priset står det leverans. Det står inget om montering.',
      ru: 'В цене указана доставка. Про сборку ни слова.',
    }),
    value: d({
      en: 'With a clear plan, every chair is ready before the first guest.',
      sv: 'Med en tydlig plan står varje stol klar före första gästen.',
      ru: 'С понятным планом все стулья будут готовы до первого гостя.',
    }),
    goal: d({
      en: 'Everything has to be ready when the guests arrive.',
      sv: 'Allt måste vara klart när gästerna kommer.',
      ru: 'К приходу гостей всё должно быть готово.',
    }),
    proof: d({
      en: 'Let’s go through the day step by step.',
      sv: 'Vi går igenom dagen steg för steg.',
      ru: 'Давайте пройдём весь день по шагам.',
    }),
    answer: d({
      en: 'You’re right to ask.',
      sv: 'Bra att du frågar.',
      ru: 'Правильно, что спросили.',
    }),
    secret: d({
      en: 'You forgot to say that nobody builds the furniture. Say it first.',
      sv: 'Du glömde säga att ingen monterar möblerna. Säg det först.',
      ru: 'Вы забыли сказать, что мебель никто не соберёт. Начните с этого.',
    }),
    warning: d({
      en: 'She needs the whole plan first',
      sv: 'Hon behöver hela planen först',
      ru: 'Сначала ей нужен весь план',
    }),
    lesson: d({
      en: 'Say what you forgot while there’s still time to fix it. Later it costs much more.',
      sv: 'Säg vad du glömde medan det går att rätta till. Senare kostar det mycket mer.',
      ru: 'Скажите, что вы упустили, пока это ещё можно исправить. Потом выйдет намного дороже.',
    }),
  },
  77: {
    title: d({
      en: 'Thistle · Two bosses, one kitchen',
      sv: 'Thistle · Två chefer, ett kök',
      ru: 'Thistle · Два начальника, одна кухня',
    }),
    opener: d({
      en: 'Our owner wants every table full. Our chef says we can’t take another booking.',
      sv: 'Ägaren vill ha fullt vid varje bord. Kocken säger att vi inte klarar en enda bokning till.',
      ru: 'Хозяйка хочет, чтобы все столы были заняты. А повар говорит, что больше ни одной брони не потянет.',
    }),
    offer: d({
      en: 'Our booking service is {{price}} a year.',
      sv: 'Vårt bokningssystem kostar {{price}} om året.',
      ru: 'Наша система бронирования стоит {{price}} в год.',
    }),
    brief: d({
      en: 'The owner wants more guests. The chef wants fewer.',
      sv: 'Ägaren vill ha fler gäster. Kocken vill ha färre.',
      ru: 'Хозяйка хочет больше гостей. Повар — меньше.',
    }),
    value: d({
      en: 'Guests at the right time are better than guests all at once.',
      sv: 'Gäster i rätt tid är bättre än alla på en gång.',
      ru: 'Гости вовремя лучше, чем все сразу.',
    }),
    goal: d({
      en: 'It has to work for the owner and for the kitchen.',
      sv: 'Det måste funka för både ägaren och köket.',
      ru: 'Это должно подойти и хозяйке, и кухне.',
    }),
    proof: d({
      en: 'Let’s look at last Friday, hour by hour.',
      sv: 'Vi tittar på i fredags, timme för timme.',
      ru: 'Давайте разберём прошлую пятницу час за часом.',
    }),
    answer: d({
      en: 'It sounds like they’re both right.',
      sv: 'Det låter som att båda har rätt.',
      ru: 'Похоже, правы оба.',
    }),
    warning: d({
      en: 'You’ve only heard one of them',
      sv: 'Du har bara hört den ena',
      ru: 'Вы выслушали только одного',
    }),
    lesson: d({
      en: 'Two people, two questions. When you know what worries each of them, one plan can often fit both.',
      sv: 'Två personer, två frågor. När du vet vad som oroar var och en kan en plan ofta passa båda.',
      ru: 'Два человека — два вопроса. Когда знаешь, что волнует каждого, один план часто подходит обоим.',
    }),
  },
  78: {
    title: d({
      en: 'Sparrow · Rain, and now frost',
      sv: 'Sparrow · Regn, och nu kyla',
      ru: 'Sparrow · Дождь, а теперь мороз',
    }),
    opener: d({
      en: 'Yes, it survived the rain. Now we need to see it work in freezing weather.',
      sv: 'Ja, det klarade regnet. Nu måste vi se att det funkar när det är minusgrader.',
      ru: 'Да, дождь они выдержали. Теперь посмотрим, как они ведут себя в мороз.',
    }),
    offer: d({
      en: 'Covers for all your vans are {{price}} a year.',
      sv: 'Överdrag till alla era bilar kostar {{price}} om året.',
      ru: 'Чехлы на все ваши фургоны — {{price}} в год.',
    }),
    brief: d({
      en: 'The covers passed the rain test that both sides agreed on.',
      sv: 'Överdragen klarade regntestet som båda hade kommit överens om.',
      ru: 'Чехлы выдержали проверку дождём, о которой договорились обе стороны.',
    }),
    value: d({
      en: 'Dry boxes mean fewer angry calls.',
      sv: 'Torra paket ger färre arga samtal.',
      ru: 'Сухие коробки — меньше сердитых звонков.',
    }),
    goal: d({
      en: 'Our vans have to keep going in any weather.',
      sv: 'Våra bilar måste rulla i alla väder.',
      ru: 'Наши фургоны должны ездить в любую погоду.',
    }),
    proof: d({
      en: 'Let’s put one cover in the freezer overnight.',
      sv: 'Vi lägger ett överdrag i frysen över natten.',
      ru: 'Давайте на ночь положим один чехол в морозилку.',
    }),
    answer: d({
      en: 'Good, so the rain is sorted.',
      sv: 'Bra, då är regnet avklarat.',
      ru: 'Хорошо, с дождём разобрались.',
    }),
    warning: d({
      en: 'Which vans is this for?',
      sv: 'Vilka bilar gäller det?',
      ru: 'Для каких это фургонов?',
    }),
    lesson: d({
      en: 'Ask what the new test is for and what counts as a pass. Maybe only two vans need it.',
      sv: 'Fråga vad det nya testet är till för och vad som är godkänt. Det kanske bara gäller två bilar.',
      ru: 'Спросите, зачем нужна новая проверка и что считать успехом. Может, она нужна только двум фургонам.',
    }),
  },
  79: {
    title: d({
      en: 'Tundra · Faster than before?',
      sv: 'Tundra · Snabbare än förut?',
      ru: 'Tundra · Быстрее, чем раньше?',
    }),
    opener: d({
      en: 'You say it’s faster. My staff say it feels exactly the same.',
      sv: 'Du säger att det går snabbare. Mitt folk säger att det känns precis likadant.',
      ru: 'Вы говорите, что стало быстрее. А мои сотрудники разницы не чувствуют.',
    }),
    offer: d({
      en: 'You can keep the new way of handling orders for {{price}} a year.',
      sv: 'Ni kan behålla det nya sättet att ta hand om beställningar för {{price}} om året.',
      ru: 'Новый порядок работы с заказами останется у вас за {{price}} в год.',
    }),
    brief: d({
      en: 'Nobody measured how long orders took before.',
      sv: 'Ingen mätte hur lång tid beställningarna tog förut.',
      ru: 'Сколько времени уходило на заказ раньше, никто не засекал.',
    }),
    value: d({
      en: 'A few minutes saved on every order becomes whole days.',
      sv: 'Några minuter per beställning blir till hela dagar.',
      ru: 'Несколько минут на каждом заказе складываются в целые дни.',
    }),
    goal: d({
      en: 'My staff have to feel the difference.',
      sv: 'Mitt folk måste märka skillnaden.',
      ru: 'Мои сотрудники должны почувствовать разницу.',
    }),
    proof: d({
      en: 'Let’s time the old way and the new way.',
      sv: 'Vi tar tid på det gamla sättet och det nya.',
      ru: 'Давайте засечём время и по-старому, и по-новому.',
    }),
    answer: d({
      en: 'Your staff would know. Let’s find out.',
      sv: 'Ditt folk borde veta. Vi tar reda på det.',
      ru: 'Сотрудникам виднее. Давайте проверим.',
    }),
    warning: d({ en: 'Faster than what?', sv: 'Snabbare än vad?', ru: 'Быстрее, чем что?' }),
    lesson: d({
      en: 'Agree on what you’ll compare before you start the clock. Then the result belongs to both of you.',
      sv: 'Kom överens om vad ni jämför innan ni börjar ta tid. Då litar båda på resultatet.',
      ru: 'Договоритесь, что сравниваете, и только потом засекайте время. Тогда результату поверят оба.',
    }),
  },
  80: {
    title: d({
      en: 'Pepper · A till for everyone',
      sv: 'Pepper · En kassa för alla',
      ru: 'Pepper · Касса для всех',
    }),
    opener: d({
      en: 'Of course she made it look easy. She’s done it a thousand times.',
      sv: 'Klart att det såg lätt ut. Hon har gjort det tusen gånger.',
      ru: 'Конечно, у неё всё легко. Она делала это тысячу раз.',
    }),
    offer: d({
      en: 'The new till is {{price}} a year for the whole shop.',
      sv: 'Den nya kassan kostar {{price}} om året för hela butiken.',
      ru: 'Новая касса — {{price}} в год на весь магазин.',
    }),
    brief: d({
      en: 'Alex’s trainer has just shown the new till in a busy shop.',
      sv: 'Alex kollega har precis visat den nya kassan i en full butik.',
      ru: 'Коллега Алекса только что показала новую кассу в людном магазине.',
    }),
    value: d({
      en: 'Short queues keep customers happy.',
      sv: 'Korta köer gör kunderna glada.',
      ru: 'Короткие очереди радуют покупателей.',
    }),
    goal: d({
      en: 'Anyone on my team has to be able to use it.',
      sv: 'Vem som helst i mitt team måste klara den.',
      ru: 'С ней должен справиться любой из моей команды.',
    }),
    proof: d({
      en: 'Let someone who has never seen it try.',
      sv: 'Låt någon som aldrig har sett den prova.',
      ru: 'Пусть попробует тот, кто её никогда не видел.',
    }),
    answer: d({
      en: 'She’s had a lot of practice, that’s true.',
      sv: 'Hon har övat mycket, det är sant.',
      ru: 'Да, у неё большой опыт.',
    }),
    warning: d({
      en: 'Your star makes it look easy',
      sv: 'Din stjärna får det att se lätt ut',
      ru: 'У вашей звезды всё легко',
    }),
    lesson: d({
      en: 'Ask who will find it hardest, and let that person try. That’s the test people believe.',
      sv: 'Fråga vem som får det svårast och låt den personen prova. Det är ett sådant test man tror på.',
      ru: 'Спросите, кому будет труднее всего, и дайте попробовать этому человеку. Такой проверке верят.',
    }),
  },
  81: {
    title: d({ en: 'Hazel · Fixed again', sv: 'Hazel · Lagat igen', ru: 'Hazel · Снова починили' }),
    opener: d({
      en: 'Your engineer says it’s fixed again. Why should I reopen the shop this time?',
      sv: 'Er tekniker säger att det är lagat igen. Varför ska jag våga öppna den här gången?',
      ru: 'Ваш мастер говорит, что опять всё починил. Почему в этот раз мне стоит открываться?',
    }),
    offer: d({
      en: 'We can look after your till for {{price}} a year.',
      sv: 'Vi kan sköta er kassa för {{price}} om året.',
      ru: 'Мы готовы следить за вашей кассой за {{price}} в год.',
    }),
    brief: d({
      en: 'The till has stopped twice after a repair.',
      sv: 'Kassan har stannat två gånger efter lagning.',
      ru: 'После ремонта касса отказала дважды.',
    }),
    value: d({
      en: 'A till that keeps working means no lost lunches.',
      sv: 'En kassa som håller betyder att ni inte tappar någon lunch.',
      ru: 'Если касса работает, вы не теряете ни одного обеда.',
    }),
    goal: d({
      en: 'It has to keep working when the café is full.',
      sv: 'Den måste funka när kaféet är fullt.',
      ru: 'Она должна работать, когда в кафе полно людей.',
    }),
    proof: d({
      en: 'Let’s test it with a full café, not an empty one.',
      sv: 'Vi testar med fullt kafé, inte ett tomt.',
      ru: 'Давайте проверим при полном зале, а не при пустом.',
    }),
    answer: d({
      en: 'I wouldn’t trust it yet either.',
      sv: 'Jag skulle inte heller lita på den än.',
      ru: 'Я бы тоже пока не поверил.',
    }),
    warning: d({
      en: 'It passed that test last time too',
      sv: 'Det testet klarade den förra gången också',
      ru: 'Эту проверку она и раньше проходила',
    }),
    lesson: d({
      en: 'Ask when it breaks, and test exactly that moment. The same old test proves nothing.',
      sv: 'Fråga när det går sönder och testa just det läget. Samma gamla test bevisar ingenting.',
      ru: 'Спросите, когда всё ломается, и проверьте именно этот момент. Старая проверка ничего не докажет.',
    }),
  },
  82: {
    title: d({
      en: 'Quarry · Behind the wall',
      sv: 'Quarry · Bakom väggen',
      ru: 'Quarry · За стеной',
    }),
    opener: d({
      en: 'I need one price for the whole renovation. No surprises.',
      sv: 'Jag vill ha ett enda pris för hela renoveringen. Inga överraskningar.',
      ru: 'Мне нужна одна цена за весь ремонт. И никаких сюрпризов.',
    }),
    offer: d({
      en: 'The whole renovation is {{price}} a year.',
      sv: 'Hela renoveringen kostar {{price}} om året.',
      ru: 'Весь ремонт — {{price}} в год.',
    }),
    brief: d({
      en: 'It’s an old shop. Nobody has seen the pipes.',
      sv: 'Det är en gammal butik. Ingen har sett rören.',
      ru: 'Магазин старый. Труб никто не видел.',
    }),
    value: d({
      en: 'A small look now can save you a big bill later.',
      sv: 'En liten titt nu kan spara er en stor räkning sen.',
      ru: 'Небольшая проверка сейчас убережёт от большого счёта потом.',
    }),
    goal: d({
      en: 'We want to open again without any surprises.',
      sv: 'Vi vill öppna igen utan överraskningar.',
      ru: 'Мы хотим открыться снова и без сюрпризов.',
    }),
    proof: d({
      en: 'Let’s open one small piece of the wall.',
      sv: 'Vi öppnar en liten bit av väggen.',
      ru: 'Давайте вскроем маленький кусочек стены.',
    }),
    answer: d({
      en: 'I don’t like surprises either.',
      sv: 'Jag gillar inte heller överraskningar.',
      ru: 'Я тоже не люблю сюрпризы.',
    }),
    warning: d({
      en: 'Nobody has looked behind the wall',
      sv: 'Ingen har tittat bakom väggen',
      ru: 'За стену ещё никто не заглядывал',
    }),
    lesson: d({
      en: 'Sell a small look first. Then price the big job when you know what’s there.',
      sv: 'Sälj en liten kontroll först. Sätt pris på det stora jobbet när du vet vad som finns där.',
      ru: 'Сначала продайте небольшую проверку. А большую работу оцените, когда узнаете, что внутри.',
    }),
  },
  83: {
    title: d({
      en: 'Lagoon · Three weeks of towels',
      sv: 'Lagoon · Tre veckors tvätt',
      ru: 'Lagoon · Прачечная на три недели',
    }),
    opener: d({
      en: 'Our new laundry supplier’s building flooded. Can you take us back for three weeks at the old rate?',
      sv: 'Det är översvämning hos vår nya tvättfirma. Kan ni ta tillbaka oss i tre veckor för det gamla priset?',
      ru: 'У нашей новой прачечной затопило здание. Возьмёте нас обратно на три недели по старой цене?',
    }),
    offer: d({
      en: 'A full year of laundry with us is {{price}}.',
      sv: 'Ett helt år av tvätt hos oss kostar {{price}}.',
      ru: 'Целый год стирки у нас — {{price}}.',
    }),
    brief: d({
      en: 'Maya left for another laundry. Now that building has flooded.',
      sv: 'Maya bytte till en annan tvättfirma. Nu är det översvämning där.',
      ru: 'Майя ушла в другую прачечную. А теперь там потоп.',
    }),
    value: d({
      en: 'We can start tomorrow, so your guests notice nothing.',
      sv: 'Vi kan börja i morgon, så era gäster märker ingenting.',
      ru: 'Начнём завтра, и ваши гости ничего не заметят.',
    }),
    goal: d({
      en: 'We can’t be without clean laundry.',
      sv: 'Vi klarar oss inte utan ren tvätt.',
      ru: 'Без чистого белья нам никак.',
    }),
    proof: d({
      en: 'Send us one bag today and see how it comes back.',
      sv: 'Skicka en säck i dag och se hur den kommer tillbaka.',
      ru: 'Пришлите сегодня один мешок и посмотрите, каким он вернётся.',
    }),
    answer: d({
      en: 'I’m sorry about the flood. We’ll help.',
      sv: 'Tråkigt med översvämningen. Vi hjälper till.',
      ru: 'Жаль, что так вышло с потопом. Мы поможем.',
    }),
    warning: d({
      en: 'She needs three weeks, not a year',
      sv: 'Hon behöver tre veckor, inte ett år',
      ru: 'Ей нужны три недели, а не год',
    }),
    lesson: d({
      en: 'Help with the three weeks and set an end date. Don’t use her bad luck to sell a year.',
      sv: 'Hjälp till i tre veckor och bestäm ett slutdatum. Utnyttja inte hennes otur för att sälja ett helt år.',
      ru: 'Помогите на три недели и назначьте последний день. Не пользуйтесь её бедой, чтобы продать целый год.',
    }),
  },
};
