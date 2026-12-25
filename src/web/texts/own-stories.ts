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
};
