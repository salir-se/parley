// Texts of the fifty scenarios in src/engine/new-scenarios.ts. No page or screen uses them yet.
// The English is the owner's. Translate by meaning, and keep facts and numbers the same.
import type { NewRule, ScenarioId } from '../engine/new-scenarios';
import type { Localized, Talk } from './content';

export interface NewTalk {
  id: ScenarioId;
  title: Localized;
  question: Localized;
  /** What you sell, and what has happened so far. */
  setup: Localized;
  /** Maya's opening line. */
  opening: Localized;
  reply: Localized;
  /** What the buyer tells you after a good reply. */
  reveal: Localized;
  followUp: Localized;
  avoid: Localized;
  why: Localized;
  /** What a good ending looks like. */
  answer: Localized;
  /** Only for scenarios that can be played. */
  game?: {
    /** On the card, before the player makes the mistake. */
    warning: Localized;
    /** After the talk. */
    lesson: Localized;
  };
}

function quoted([en, sv, ru]: Localized): Localized {
  // Russian puts the full stop after the closing quotation mark.
  const russian = ru.endsWith('.') ? `«${ru.slice(0, -1)}».` : `«${ru}»`;
  return [`“${en}”`, `”${sv}”`, russian];
}

/** The scenario as a "what to say" page. A page also needs a situation to practise. */
export function toPage(talk: NewTalk, slug: string): Omit<Talk, 'kind'> {
  const reply = quoted(talk.reply);
  const followUp = quoted(talk.followUp);
  return {
    slug,
    question: talk.question,
    answer: talk.answer,
    say: [
      [reply[0], followUp[0]],
      [reply[1], followUp[1]],
      [reply[2], followUp[2]],
    ],
    avoid: quoted(talk.avoid),
    why: talk.why,
  };
}

/** What the player sees about each new rule before the talk starts. */
export const newRuleTexts: Record<NewRule, { name: Localized; hint: Localized }> = {
  askTwice: {
    name: ['Not the whole story', 'Inte hela sanningen', 'Это ещё не всё'],
    hint: [
      'The first answer is rarely the whole story. Ask twice before you name a price.',
      'Det första svaret är sällan hela sanningen. Fråga två gånger innan du nämner ett pris.',
      'Первый ответ редко говорит всё. Спросите дважды, а потом называйте цену.',
    ],
  },
  askThenProve: {
    name: ['Prove it here', 'Visa det här hos oss', 'Докажите у нас'],
    hint: [
      'Ask what the test must show before you show anything.',
      'Fråga vad testet måste visa innan du visar något.',
      'Сначала спросите, что должна показать проверка, а потом показывайте.',
    ],
  },
  startSmall: {
    name: ['Too big a bite', 'För mycket på en gång', 'Слишком много сразу'],
    hint: [
      'Offer to start small. All at once is too much for her.',
      'Föreslå att ni börjar smått. Allt på en gång är för mycket för henne.',
      'Предложите начать с малого. Всё сразу для неё слишком много.',
    ],
  },
  getPaidFirst: {
    name: ['Who pays until then?', 'Vem betalar så länge?', 'А пока платит кто?'],
    hint: [
      'Don’t carry her costs. Agree on payment now.',
      'Ligg inte ute med pengar åt henne. Kom överens om betalning nu.',
      'Не платите за неё. Договоритесь об оплате сразу.',
    ],
  },
  dontNodAlong: {
    name: ['Just one more thing', 'Bara en sak till', 'Ещё кое-что'],
    hint: [
      'When she asks for more, “I hear you” sounds like a yes. Push back or play it safe.',
      'När hon vill ha mer låter ”Jag hör dig” som ett ja. Säg emot eller ta det lugnt.',
      'Когда она просит больше, «Понимаю» звучит как «да». Возразите или ответьте осторожно.',
    ],
  },
  tellEarly: {
    name: ['Bad news first', 'Dåliga nyheter först', 'Сначала плохая новость'],
    hint: [
      'You know something she doesn’t. Show it in your first two turns.',
      'Du vet något som hon inte vet. Visa det i dina två första drag.',
      'Вы знаете то, чего не знает она. Покажите это в первые два хода.',
    ],
  },
};

export const newTalks: readonly NewTalk[] = [
  {
    id: 'P01',
    title: ['The third quote', 'Den tredje offerten', 'Третье предложение'],
    question: [
      'What do you say when a buyer asks for a quote after choosing someone else?',
      'Vad säger du när kunden vill ha en offert men redan har valt någon annan?',
      'Что ответить, если клиент просит расчёт, а сам уже выбрал другого?',
    ],
    setup: [
      'You cater events. The buyer needs three written prices.',
      'Du lagar mat till fester och möten. Kunden behöver tre skriftliga priser.',
      'Вы готовите еду для праздников и встреч. Клиенту нужны три цены на бумаге.',
    ],
    opening: [
      'We’ve chosen our caterer. Yours would be the third quote we need for the file.',
      'Vi har redan valt vem som ska laga maten. Vi behöver bara en tredje offert till pappren.',
      'Мы уже выбрали, кто будет готовить. От вас нужна третья цена, просто для отчёта.',
    ],
    reply: [
      'Before I price the whole event, is any part of the order still open?',
      'Innan jag räknar på alltihop: är det någon del som inte är bestämd än?',
      'Прежде чем считать всё целиком: осталось что-нибудь, что вы ещё не решили?',
    ],
    reveal: [
      'They can’t serve the evening shift. We haven’t decided what to do about that.',
      'De kan inte ta kvällspasset. Vi har inte bestämt hur vi löser det.',
      'Они не могут накормить вечернюю смену. Мы пока не придумали, что с этим делать.',
    ],
    followUp: [
      'Would you like a separate dinner quote? How many people finish after six?',
      'Vill ni ha en egen offert på middagen? Hur många slutar efter sex?',
      'Посчитать вам отдельно ужин? Сколько человек заканчивают после шести?',
    ],
    avoid: [
      'I’ll undercut them. How low do I need to go?',
      'Jag går under deras pris. Hur lågt måste jag gå?',
      'Я сделаю дешевле. До какой цены опуститься?',
    ],
    why: [
      'Find the part the buyer can still award. A full proposal wastes time when only one shift is open.',
      'Hitta den del som kunden fortfarande kan ge dig. Att räkna på allt är bortkastad tid när bara ett pass är ledigt.',
      'Найдите ту часть, которую клиент ещё может отдать вам. Если свободна одна смена, считать весь заказ — пустая трата времени.',
    ],
    answer: [
      'Get the headcount and a decision date for dinner, or decline the courtesy bid.',
      'Ta reda på hur många som ska äta middag och när de bestämmer sig. Annars tackar du nej till att lämna en offert bara för syns skull.',
      'Узнайте, на сколько человек нужен ужин и когда его выберут. Или вежливо откажитесь считать для галочки.',
    ],
    game: {
      warning: [
        'She only wants a third price',
        'Hon vill bara ha ett tredje pris',
        'Ей нужна только третья цена',
      ],
      lesson: [
        'Find the part that’s still open before you name a price. If nothing is open, don’t spend your evening on it.',
        'Hitta det som inte är bestämt än innan du nämner ett pris. Är allt redan klart ska du inte lägga kvällen på det.',
        'Прежде чем называть цену, найдите то, что ещё не решено. Если решено всё, не тратьте на это вечер.',
      ],
    },
  },
  {
    id: 'P02',
    title: ['Just send prices', 'Skicka bara priset', 'Просто пришлите цену'],
    question: [
      'How do you quote a job when the customer won’t take a call?',
      'Hur lämnar du ett pris när kunden inte vill prata i telefon?',
      'Как назвать цену, если клиент не хочет созваниваться?',
    ],
    setup: [
      'You ship boxes nationwide. Delivery is priced per stop.',
      'Du skickar paket i hela landet. Frakten kostar per stopp.',
      'Вы доставляете коробки по всей стране. Цена зависит от числа адресов.',
    ],
    opening: [
      'Please email a price. I’m in meetings all day.',
      'Mejla ett pris, tack. Jag sitter i möten hela dagen.',
      'Пришлите цену на почту. Я весь день на встречах.',
    ],
    reply: [
      'I can email that. Is it one delivery or several? That’s the biggest swing in the total.',
      'Det gör jag gärna. Är det en leverans eller flera? Det är det som påverkar priset mest.',
      'Конечно, пришлю. Доставка одна или несколько? От этого цена зависит сильнее всего.',
    ],
    reveal: [
      'It’s 600 boxes going to 40 addresses. Nobody ever includes the delivery costs.',
      'Det är 600 kartonger till 40 adresser. Ingen brukar räkna med frakten.',
      '600 коробок на 40 адресов. Про стоимость доставки все всегда забывают.',
    ],
    followUp: [
      'I’ll show freight separately for all 40 stops. Could you send the postcodes?',
      'Jag visar frakten för alla 40 stopp för sig. Kan du skicka postnumren?',
      'Покажу доставку отдельно по всем 40 адресам. Пришлёте индексы?',
    ],
    avoid: [
      'I’ll need half an hour with you before I can share any numbers.',
      'Jag behöver en halvtimme med dig innan jag kan säga något om priset.',
      'Сначала мне нужно полчаса вашего времени, а потом поговорим о цифрах.',
    ],
    why: [
      'Respect the buyer’s channel and ask the one question that changes the estimate most.',
      'Svara på det sätt kunden vill, och ställ den enda fråga som påverkar priset mest.',
      'Отвечайте так, как удобно клиенту, и задайте один вопрос, который сильнее всего меняет цену.',
    ],
    answer: [
      'Send a useful range with delivery assumptions without requiring a meeting.',
      'Skicka ett ungefärligt pris som går att använda och skriv hur du har räknat på frakten. Kräv inget möte.',
      'Пришлите понятную цену «от и до» и напишите, как посчитали доставку. Встречу не требуйте.',
    ],
  },
  {
    id: 'P03',
    title: ['A free blueprint', 'En gratis ritning', 'Чертёж бесплатно'],
    question: [
      'How much of your solution should you give away before the buyer hires you?',
      'Hur mycket av lösningen ska du ge bort innan kunden har anlitat dig?',
      'Сколько своей работы можно отдать, пока вас ещё не наняли?',
    ],
    setup: [
      'You sell kitchen design and installation separately.',
      'Du säljer köksritningar och montering var för sig.',
      'Вы продаёте проект кухни и установку по отдельности.',
    ],
    opening: [
      'Send the floor plan and the full shopping list. Then we’ll decide whether to hire you.',
      'Skicka ritningen och hela inköpslistan. Sen bestämmer vi om vi anlitar dig.',
      'Пришлите чертёж и полный список покупок. А потом мы решим, нанимать ли вас.',
    ],
    reply: [
      'Would a sample plan help you judge our work, or do you need a plan someone can build from?',
      'Räcker det med ett exempel så att ni ser hur jag jobbar, eller behöver ni en ritning som går att bygga efter?',
      'Вам хватит примера, чтобы оценить нашу работу, или нужен чертёж, по которому можно собирать?',
    ],
    reveal: [
      'My brother can do the fitting. What I really need is someone to design the kitchen.',
      'Min bror kan montera. Det jag egentligen behöver är någon som ritar köket.',
      'Собрать может мой брат. На самом деле мне нужен тот, кто придумает кухню.',
    ],
    followUp: [
      'Then the design package may be all you need. Shall I show you what your fitter would receive?',
      'Då kanske det räcker med ritningen. Ska jag visa vad din bror skulle få att jobba efter?',
      'Тогда, возможно, вам хватит одного проекта. Показать, что получит ваш брат?',
    ],
    avoid: [
      'I’ll draw it up tonight and hope we get the installation.',
      'Jag ritar det i kväll och hoppas att vi får monteringen.',
      'Нарисую сегодня вечером и буду надеяться, что установку закажут у нас.',
    ],
    why: [
      'Separate a sample that proves skill from a deliverable the buyer can use independently.',
      'Skilj på ett exempel som visar vad du kan och ett färdigt jobb som kunden kan använda utan dig.',
      'Пример показывает, что вы умеете. Готовый проект клиент может использовать и без вас. Не путайте одно с другим.',
    ],
    answer: [
      'Agree on a sample review or sell the design as its own job.',
      'Kom överens om att gå igenom ett exempel, eller sälj ritningen som ett eget jobb.',
      'Договоритесь посмотреть пример вместе или продайте проект как отдельную работу.',
    ],
    game: {
      warning: [
        'You’re about to work for free',
        'Nu är du på väg att jobba gratis',
        'Сейчас вы поработаете бесплатно',
      ],
      lesson: [
        'A sample shows what you can do. The finished plan is the thing you sell.',
        'Ett exempel visar vad du kan. Den färdiga ritningen är det du säljer.',
        'Пример показывает, что вы умеете. А готовый проект — это то, что вы продаёте.',
      ],
    },
  },
  {
    id: 'P04',
    title: ['We can build it', 'Det kan vi bygga själva', 'Сделаем сами'],
    question: [
      'What do you say when the buyer’s team has already built a working version?',
      'Vad säger du när kundens eget team redan har byggt något som fungerar?',
      'Что ответить, если у клиента уже есть своё рабочее решение?',
    ],
    setup: [
      'You sell software that imports suppliers’ files.',
      'Du säljer ett program som läser in filer från leverantörer.',
      'Вы продаёте программу, которая загружает файлы поставщиков.',
    ],
    opening: [
      'Our engineer made this in a weekend. Why would we pay you every month?',
      'Vår utvecklare byggde det här på en helg. Varför ska vi betala er varje månad?',
      'Наш программист сделал это за выходные. Зачем платить вам каждый месяц?',
    ],
    reply: [
      'Sounds like a good start. What’s taken the most work to keep running since then?',
      'Det låter som en bra början. Vad har tagit mest tid att hålla i gång sedan dess?',
      'Хорошее начало. А на что с тех пор уходит больше всего сил?',
    ],
    reveal: [
      'It works fine until a supplier changes their file format. Then we lose a day.',
      'Det funkar bra tills en leverantör ändrar sitt filformat. Då förlorar vi en hel dag.',
      'Всё работает, пока поставщик не поменяет формат файла. Тогда мы теряем целый день.',
    ],
    followUp: [
      'Let’s take the last file that broke and see how our importer handles it.',
      'Vi tar den senaste filen som krånglade och ser hur vårt program klarar den.',
      'Давайте возьмём последний файл, на котором всё сломалось, и посмотрим, как с ним справится наша программа.',
    ],
    avoid: [
      'A weekend project will never be as good as our product.',
      'Ett helgprojekt blir aldrig lika bra som vår produkt.',
      'Поделка за выходные никогда не сравнится с нашим продуктом.',
    ],
    why: [
      'Give the internal solution credit. Compare the work that continues after launch.',
      'Ge deras egen lösning beröm. Jämför sedan jobbet som fortsätter när allt är i gång.',
      'Похвалите их решение. А потом сравните, сколько работы остаётся после запуска.',
    ],
    answer: [
      'Identify one recurring maintenance burden worth outsourcing or agree to keep the current tool.',
      'Hitta ett återkommande krångel som är värt att lämna över, eller kom överens om att de behåller det de har.',
      'Найдите одну постоянную проблему, которую выгоднее отдать вам, или согласитесь, что им хватает своего.',
    ],
  },
  {
    id: 'P05',
    title: ['The wrong purchase', 'Fel sak att köpa', 'Не та покупка'],
    question: [
      'What if the customer is ready to buy something that won’t solve their problem?',
      'Vad gör du om kunden vill köpa något som inte löser problemet?',
      'Что делать, если клиент готов купить то, что ему не поможет?',
    ],
    setup: [
      'You sell bakery equipment. The customer is struggling to fill lunch orders.',
      'Du säljer utrustning till bagerier. Kunden hinner inte med lunchbeställningarna.',
      'Вы продаёте оборудование для пекарен. Клиент не успевает с заказами в обед.',
    ],
    opening: [
      'We need a second oven. Can you have it here next week?',
      'Vi behöver en ugn till. Kan den vara här nästa vecka?',
      'Нам нужна вторая печь. Привезёте на следующей неделе?',
    ],
    reply: [
      'Before you buy another oven, could we walk through what happened during yesterday’s lunch rush?',
      'Innan ni köper en ugn till, kan vi gå igenom vad som hände under gårdagens lunchrusning?',
      'Прежде чем покупать ещё одну печь, давайте разберём, что было вчера в обед, в самый наплыв?',
    ],
    reveal: [
      'The first oven sits empty for ten minutes between batches while we pack orders.',
      'Den första ugnen står tom i tio minuter mellan plåtarna medan vi packar beställningar.',
      'Первая печь по десять минут стоит пустая между партиями, пока мы собираем заказы.',
    ],
    followUp: [
      'Could we try a second packer tomorrow and see whether the oven stays busy?',
      'Kan vi testa med en person till i packningen i morgon och se om ugnen hålls i gång?',
      'Может, завтра поставим на сборку ещё одного человека и посмотрим, будет ли печь простаивать?',
    ],
    avoid: [
      'Absolutely. The bigger model will give you room to grow.',
      'Absolut. Med den större modellen har ni plats att växa.',
      'Конечно. Берите модель побольше, будет запас на будущее.',
    ],
    why: [
      'Trace the delay through one real order. Extra capacity only helps at the step that holds everything up.',
      'Följ en riktig beställning och se var det tar stopp. Att kunna göra mer hjälper bara där det faktiskt är trångt.',
      'Проследите путь одного настоящего заказа. Помогать нужно там, где всё застревает, иначе толку не будет.',
    ],
    answer: [
      'Locate the bottleneck and test a change at the packing station before quoting equipment.',
      'Hitta var det tar stopp och testa en ändring i packningen innan du ger pris på utrustning.',
      'Найдите, где всё застревает, и попробуйте что-то поменять на сборке. А цену на печь называйте потом.',
    ],
    game: {
      warning: ['Is it really the oven?', 'Är det verkligen ugnen?', 'Точно ли дело в печи?'],
      lesson: [
        'Follow one order from start to finish. Fix the spot where it gets stuck, even if you sell less today.',
        'Följ en beställning från början till slut. Lös det där det tar stopp, även om du säljer mindre i dag.',
        'Проследите один заказ от начала до конца. Исправьте то место, где он застревает, даже если сегодня продадите меньше.',
      ],
    },
  },
  {
    id: 'P06',
    title: ['The closed door', 'Den stängda dörren', 'Закрытая дверь'],
    question: [
      'What do you do when your contact won’t let you speak to the decision maker?',
      'Vad gör du när din kontakt inte låter dig prata med den som bestämmer?',
      'Что делать, если вас не пускают к тому, кто решает?',
    ],
    setup: [
      'Your contact is taking your proposal to the director on Friday.',
      'Din kontakt ska visa ditt förslag för chefen på fredag.',
      'В пятницу ваш собеседник понесёт ваше предложение директору.',
    ],
    opening: [
      'Please don’t call my director. I’ll present it myself.',
      'Ring inte min chef, snälla. Jag lägger fram det själv.',
      'Пожалуйста, не звоните моему директору. Я всё расскажу без вас.',
    ],
    reply: [
      'You lead it. What’s the toughest question you expect, and how can I help you prepare?',
      'Du håller i det. Vilken är den svåraste frågan du tror att du får, och hur kan jag hjälpa dig att förbereda dig?',
      'Хорошо, ведёте вы. Какой вопрос будет самым трудным и как помочь вам подготовиться?',
    ],
    reveal: [
      'Last time a supplier went around me, I was left out of the project.',
      'Förra gången gick en leverantör bakom ryggen på mig, och då hamnade jag utanför projektet.',
      'В прошлый раз поставщик пошёл в обход меня, и меня оставили за бортом проекта.',
    ],
    followUp: [
      'I’ll stay out of her inbox. Would it help to practise the price question together on Thursday?',
      'Jag hör inte av mig till henne. Vill du att vi övar på prisfrågan tillsammans på torsdag?',
      'Писать ей я не буду. Хотите, в четверг вместе потренируемся отвечать про цену?',
    ],
    avoid: [
      'I’ll just send your director a quick note and copy you in.',
      'Jag skickar bara ett kort mejl till din chef, med kopia till dig.',
      'Я просто напишу вашему директору пару строк, а вас поставлю в копию.',
    ],
    why: [
      'Help your contact make the case in their own voice. Going around them could cost you your strongest supporter.',
      'Hjälp din kontakt att berätta med egna ord. Går du bakom ryggen kan du förlora den som hejar mest på dig.',
      'Помогите собеседнику рассказать всё своими словами. Пойдёте в обход — потеряете того, кто за вас.',
    ],
    answer: [
      'Rehearse the director’s toughest question and agree when the contact will report back.',
      'Öva på chefens svåraste fråga och bestäm när din kontakt hör av sig igen.',
      'Отрепетируйте самый трудный вопрос директора и договоритесь, когда вам расскажут, как всё прошло.',
    ],
  },
  {
    id: 'P07',
    title: ['Two bosses, one order', 'Två chefer, en beställning', 'Два начальника, один заказ'],
    question: [
      'How do you respond when two buyers give opposite instructions?',
      'Vad gör du när två personer hos kunden vill ha motsatta saker?',
      'Что ответить, если два человека у клиента просят о противоположном?',
    ],
    setup: [
      'You sell a booking service to a restaurant with empty tables and a stretched kitchen.',
      'Du säljer ett bokningssystem till en restaurang med tomma bord och ett kök som går på knäna.',
      'Вы продаёте систему бронирования ресторану, где есть пустые столы, а кухня не справляется.',
    ],
    opening: [
      'Our owner wants every table full. Our chef says we can’t take another booking.',
      'Ägaren vill ha fullt vid varje bord. Kocken säger att vi inte klarar en enda bokning till.',
      'Хозяйка хочет, чтобы все столы были заняты. А повар говорит, что больше ни одной брони не потянет.',
    ],
    reply: [
      'Could we look at bookings by half hour with both of them? When is the kitchen under the most pressure?',
      'Kan vi titta på bokningarna halvtimme för halvtimme med båda två? När är det värst i köket?',
      'Давайте вместе с ними посмотрим брони по получасам? Когда кухне тяжелее всего?',
    ],
    reveal: [
      'The kitchen gets buried at seven. By eight thirty we’re turning people away from empty tables.',
      'Klockan sju drunknar köket i beställningar. Halv nio säger vi nej till gäster fast borden är tomma.',
      'В семь кухню заваливает заказами. А в полдевятого мы отказываем гостям, хотя столы пустые.',
    ],
    followUp: [
      'Would both of you try a cap at seven and an extra sitting at eight thirty this Friday?',
      'Kan ni båda tänka er att testa en gräns klockan sju och en extra sittning halv nio nu på fredag?',
      'Попробуете оба в эту пятницу: в семь ограничить брони, а в полдевятого добавить ещё одну посадку?',
    ],
    avoid: [
      'The owner signs the cheque. Let’s follow her plan.',
      'Det är ägaren som betalar. Vi gör som hon vill.',
      'Платит хозяйка. Делаем, как она сказала.',
    ],
    why: [
      'Find the constraint behind each demand. Timing can reconcile goals that look incompatible in total.',
      'Ta reda på vad som ligger bakom det var och en vill. Ofta går båda önskemålen ihop om man ändrar tiderna.',
      'Выясните, что стоит за каждым требованием. Часто хватает сдвинуть время, и подходит обоим.',
    ],
    answer: [
      'Agree on a bookings target and a kitchen limit for each time slot.',
      'Kom överens om hur många bokningar ni siktar på och hur mycket köket klarar, tid för tid.',
      'Договоритесь, сколько броней нужно и сколько потянет кухня в каждый час.',
    ],
    game: {
      warning: [
        'You’ve only heard one of them',
        'Du har bara hört den ena',
        'Вы выслушали только одного',
      ],
      lesson: [
        'Two people, two questions. When you know what worries each of them, one plan can often fit both.',
        'Två personer, två frågor. När du vet vad som oroar var och en kan en plan ofta passa båda.',
        'Два человека — два вопроса. Когда знаешь, что волнует каждого, один план часто подходит обоим.',
      ],
    },
  },
  {
    id: 'P08',
    title: ['The disappearing sponsor', 'Hon som sa ja har slutat', 'Кто сказал «да», тот ушёл'],
    question: [
      'What do you do when the person who approved the deal leaves before signature?',
      'Vad gör du när den som sa ja till affären slutar innan avtalet är påskrivet?',
      'Что делать, если человек, который одобрил сделку, ушёл до подписания?',
    ],
    setup: [
      'The director who chose your service has left. You have a meeting with the replacement.',
      'Chefen som valde er har slutat. Nu ska du träffa den som tog över.',
      'Директор, который вас выбрал, больше здесь не работает. У вас встреча с новым.',
    ],
    opening: [
      'I’ve inherited this project. Give me one reason I shouldn’t cancel it.',
      'Jag har fått ta över det här projektet. Ge mig ett skäl att inte lägga ner det.',
      'Мне этот проект достался по наследству. Назовите хоть одну причину его не закрывать.',
    ],
    reply: [
      'Before I defend the old proposal, what result will you be asked to show in your first three months?',
      'Innan jag försvarar det gamla förslaget: vad förväntas du visa upp efter dina första tre månader?',
      'Прежде чем защищать старое предложение, спрошу: какого результата от вас ждут за первые три месяца?',
    ],
    reveal: [
      'The old director wanted growth. My job is to cut overtime.',
      'Den förra chefen ville växa. Mitt jobb är att få ner övertiden.',
      'Прежний директор хотел роста. А моя задача — сократить переработки.',
    ],
    followUp: [
      'Let’s put the growth forecast aside. Could we check last month’s overtime against the shifts this would change?',
      'Då lägger vi tillväxtsiffrorna åt sidan. Kan vi jämföra förra månadens övertid med de pass som skulle ändras?',
      'Тогда забудем про прогноз роста. Сравним переработки за прошлый месяц со сменами, которые изменятся?',
    ],
    avoid: [
      'Your predecessor approved it. We just need your signature.',
      'Din företrädare har redan sagt ja. Vi behöver bara din underskrift.',
      'Ваш предшественник всё одобрил. Нам нужна только ваша подпись.',
    ],
    why: [
      'Give the new owner a real decision and revisit the case against their priorities.',
      'Låt den nya chefen fatta ett eget beslut, och räkna om allt utifrån vad som är viktigt nu.',
      'Дайте новому человеку решить самому и пересчитайте всё под его задачи.',
    ],
    answer: [
      'Recalculate the case using overtime or close the opportunity if it no longer fits.',
      'Räkna om med övertiden i centrum, eller avsluta om det inte passar längre.',
      'Пересчитайте выгоду через переработки. А если она больше не сходится, закройте сделку.',
    ],
    game: {
      warning: [
        'That was the old boss’s reason',
        'Det var förra chefens skäl',
        'Это было важно прежнему директору',
      ],
      lesson: [
        'A new boss has new goals. Ask what they are before you bring out the old offer.',
        'En ny chef har nya mål. Fråga vilka de är innan du tar fram det gamla förslaget.',
        'У нового директора новые цели. Спросите о них, а потом доставайте старое предложение.',
      ],
    },
  },
  {
    id: 'P09',
    title: ['The job at risk', 'Jobbet som kanske försvinner', 'А как же моя работа?'],
    question: [
      'How do you sell automation to the person whose job it might change?',
      'Hur säljer du ett smart system till den vars jobb kanske förändras?',
      'Как продать умную программу человеку, чью работу она может изменить?',
    ],
    setup: [
      'You’re showing scheduling software to the person who writes the rota.',
      'Du visar ett schemaprogram för den som lägger schemat.',
      'Вы показываете программу для графиков тому, кто составляет графики.',
    ],
    opening: [
      'If this does the scheduling, what exactly am I here for?',
      'Om det här lägger schemat, vad ska jag då göra här?',
      'Если это само составит график, зачем тогда здесь я?',
    ],
    reply: [
      'What’s the last change that took real judgement? Let’s see where you’d still need control.',
      'När behövde du senast tänka till ordentligt för att få ihop schemat? Vi tittar på var du fortfarande behöver bestämma.',
      'Когда вам в последний раз пришлось всерьёз поломать голову над графиком? Посмотрим, где решать всё равно вам.',
    ],
    reveal: [
      'I handle every exception. My boss thinks the rota takes me all week.',
      'Jag löser alla undantag. Min chef tror att schemat tar mig hela veckan.',
      'Все нестандартные случаи на мне. А начальник думает, что график занимает у меня всю неделю.',
    ],
    followUp: [
      'Would you show me how you cover a last-minute absence? We can mark the decisions that should stay with you.',
      'Kan du visa hur du gör när någon blir sjuk i sista minuten? Vi markerar de beslut som ska vara kvar hos dig.',
      'Покажете, как вы ищете замену, если кто-то не вышел в последний момент? Отметим решения, которые останутся за вами.',
    ],
    avoid: [
      'Don’t worry. Nobody’s going to lose their job.',
      'Ta det lugnt. Ingen kommer att bli av med jobbet.',
      'Не волнуйтесь. Никого не уволят.',
    ],
    why: [
      'Take the concern seriously. Make the buyer’s judgement visible without promising what their employer will do.',
      'Ta oron på allvar. Visa vad personen kan, men lova inget om vad arbetsgivaren kommer att göra.',
      'Отнеситесь к тревоге серьёзно. Покажите, что умеет этот человек, но не обещайте за его начальника.',
    ],
    answer: [
      'Map one exception and agree who decides it before any rollout.',
      'Gå igenom ett undantag och kom överens om vem som bestämmer innan ni börjar använda programmet.',
      'Разберите один нестандартный случай и до запуска договоритесь, кто в нём решает.',
    ],
  },
  {
    id: 'P10',
    title: ['Different pockets', 'Olika plånböcker', 'Разные карманы'],
    question: [
      'What do you say when one department pays and another gets all the savings?',
      'Vad säger du när en avdelning betalar men en annan får hela vinsten?',
      'Что ответить, если платит один отдел, а выгоду получает другой?',
    ],
    setup: [
      'Your packing checks could reduce returns. The warehouse manager holds the purchase request.',
      'Dina kontroller i packningen kan ge färre returer. Det är lagerchefen som ska köpa.',
      'Ваши проверки при упаковке могут сократить возвраты. Заявку на покупку оформляет начальник склада.',
    ],
    opening: [
      'Why should my warehouse pay for something that saves the sales team money?',
      'Varför ska mitt lager betala för något som sparar pengar åt säljarna?',
      'Почему мой склад должен платить за то, что экономит деньги отделу продаж?',
    ],
    reply: [
      'Could we take last month’s returns to the sales lead and ask what they’d fund to prevent them?',
      'Kan vi visa förra månadens returer för säljchefen och fråga vad de skulle betala för att slippa dem?',
      'Давайте покажем возвраты за прошлый месяц руководителю продаж и спросим, сколько они готовы платить, чтобы их не было?',
    ],
    reveal: [
      'Sales has a budget for cutting returns, but nobody has shown them the numbers.',
      'Sälj har en budget för att få ner returerna, men ingen har visat dem siffrorna.',
      'У продаж есть бюджет на борьбу с возвратами, но цифр им никто не показывал.',
    ],
    followUp: [
      'Could we ask Sales to join us on Tuesday and bring the cost of processing a return?',
      'Kan vi bjuda in Sälj på tisdag och ta med vad en retur kostar?',
      'Позовём продажи во вторник и принесём стоимость одного возврата?',
    ],
    avoid: [
      'It all comes out of the same company budget anyway.',
      'Det är ju ändå samma företags pengar.',
      'Да какая разница, бюджет-то у компании общий.',
    ],
    why: [
      'Follow the benefit to the person who can fund it. A company-wide gain can still be a bad deal for one team.',
      'Se vem som tjänar på det och prata med den som kan betala. Det som är bra för hela företaget kan ändå vara en dålig affär för ett team.',
      'Найдите того, кому это выгодно и кто может заплатить. Хорошее для всей компании бывает невыгодным для одной команды.',
    ],
    answer: [
      'Get the beneficiary into the funding decision with a specific cost to review.',
      'Få med dem som tjänar på det när ni pratar pengar, och visa en tydlig kostnad.',
      'Позовите тех, кому это выгодно, решать вопрос с деньгами и покажите им точную цифру.',
    ],
  },
  {
    id: 'P11',
    title: ['The endless trial', 'Testet som aldrig tar slut', 'Бесконечная проба'],
    question: [
      'What do you say when a customer asks for a third free trial?',
      'Vad säger du när kunden vill testa gratis en tredje gång?',
      'Что ответить, если клиент в третий раз просит попробовать бесплатно?',
    ],
    setup: [
      'A branch has already used up two trial periods for your ordering software.',
      'En butik har redan haft två testperioder med ditt beställningsprogram.',
      'У магазина уже было два пробных периода вашей программы для заказов.',
    ],
    opening: [
      'Can we have another month? We still haven’t had a proper look.',
      'Kan vi få en månad till? Vi har inte hunnit titta ordentligt.',
      'Можно ещё месяц? Мы так толком и не посмотрели.',
    ],
    reply: [
      'What got in the way last time? If we fix that today, who could run the first order with me?',
      'Vad kom emellan förra gången? Om vi löser det i dag, vem kan göra den första beställningen med mig?',
      'Что помешало в прошлый раз? Если решим это сегодня, кто сможет вместе со мной оформить первый заказ?',
    ],
    reveal: [
      'Nobody gave the branch manager access. We haven’t run a single order.',
      'Butikschefen fick aldrig någon inloggning. Vi har inte gjort en enda beställning.',
      'Директору магазина так и не дали доступ. Мы не оформили ни одного заказа.',
    ],
    followUp: [
      'Let’s get the manager in now. If the order goes through, could we review the result on Friday?',
      'Vi ordnar inloggningen nu. Om beställningen går igenom, kan vi titta på resultatet på fredag?',
      'Давайте откроем доступ прямо сейчас. Если заказ пройдёт, в пятницу посмотрим на результат?',
    ],
    avoid: [
      'Sure. I’ll reset the clock again.',
      'Visst. Jag startar om testet en gång till.',
      'Конечно. Запущу пробный период заново.',
    ],
    why: [
      'More time won’t fix a blocked test. Remove the obstacle before extending anything.',
      'Mer tid hjälper inte om testet har kört fast. Ta bort hindret innan du ger dem fler dagar.',
      'Если проба застряла, лишнее время не поможет. Сначала уберите помеху, а потом продлевайте.',
    ],
    answer: [
      'Run a first order with a named tester and set a decision date.',
      'Gör en första beställning med en person som ni har valt ut, och bestäm vilken dag de ska ge besked.',
      'Выберите, кто оформит первый заказ, сделайте его вместе и назначьте день решения.',
    ],
    game: {
      warning: ['What would this test show?', 'Vad ska testet visa?', 'А что покажет эта проба?'],
      lesson: [
        'More time won’t fix a stuck test. Ask what got in the way, then try one real order.',
        'Mer tid hjälper inte ett test som har kört fast. Fråga vad som kom emellan och testa sedan en riktig beställning.',
        'Лишнее время не спасёт застрявшую пробу. Спросите, что помешало, а потом попробуйте один настоящий заказ.',
      ],
    },
  },
  {
    id: 'P12',
    title: ['The moving finish line', 'Mållinjen som flyttar sig', 'Финиш, который убегает'],
    question: [
      'What if a buyer adds a new test after you pass the one you agreed on?',
      'Vad gör du om kunden hittar på ett nytt test när du redan har klarat det ni kom överens om?',
      'Что делать, если вы прошли проверку, а клиент придумал новую?',
    ],
    setup: [
      'You supply covers for a fleet of vans. Both sides agreed on a rain test.',
      'Du säljer överdrag till skåpbilar. Ni har kommit överens om ett regntest.',
      'Вы поставляете чехлы для фургонов. Вы договорились проверить их под дождём.',
    ],
    opening: [
      'Yes, it survived the rain. Now we need to see it work in freezing weather.',
      'Ja, det klarade regnet. Nu måste vi se att det funkar när det är minusgrader.',
      'Да, дождь они выдержали. Теперь посмотрим, как они ведут себя в мороз.',
    ],
    reply: [
      'Which vans need the winter test? Could we decide on the others using the rain results?',
      'Vilka bilar behöver vintertestet? Kan ni bestämma er för de andra utifrån regntestet?',
      'Каким фургонам нужна проверка холодом? По остальным можем решить уже сейчас, после дождя?',
    ],
    reveal: [
      'We’ve just won a winter contract. Only two vans will work that route.',
      'Vi har precis fått ett vinteruppdrag. Bara två bilar ska köra den rutten.',
      'Мы только что получили зимний заказ. По этому маршруту поедут всего два фургона.',
    ],
    followUp: [
      'Let’s set those two aside. What temperature and exposure time would count as a pass?',
      'Då tar vi de två för sig. Vilken temperatur och hur lång tid ute räknas som godkänt?',
      'Тогда эти два отложим отдельно. Какая температура и сколько времени на морозе будут считаться успехом?',
    ],
    avoid: [
      'You said rain was enough. You have to sign now.',
      'Ni sa att regn räckte. Nu måste ni skriva på.',
      'Вы говорили, что хватит дождя. Теперь подписывайте.',
    ],
    why: [
      'Check whether the new requirement changes the whole purchase or only one part.',
      'Kolla om det nya kravet gäller hela köpet eller bara en del.',
      'Проверьте, меняет ли новое требование всю покупку или только её часть.',
    ],
    answer: [
      'Separate the proven order from a winter test with a clear pass mark.',
      'Håll isär beställningen som redan är testad och ett vintertest där det är tydligt vad som är godkänt.',
      'Отделите то, что уже проверено, от зимней проверки и заранее решите, что в ней считать успехом.',
    ],
    game: {
      warning: ['Which vans is this for?', 'Vilka bilar gäller det?', 'Для каких это фургонов?'],
      lesson: [
        'Ask what the new test is for and what counts as a pass. Maybe only two vans need it.',
        'Fråga vad det nya testet är till för och vad som är godkänt. Det kanske bara gäller två bilar.',
        'Спросите, зачем нужна новая проверка и что считать успехом. Может, она нужна только двум фургонам.',
      ],
    },
  },
  {
    id: 'P13',
    title: ['The missing baseline', 'Ingen vet hur det var förut', 'А как было раньше?'],
    question: [
      'How do you prove a time saving when the customer never measured the old process?',
      'Hur visar du att något går snabbare när kunden aldrig mätte hur lång tid det tog förut?',
      'Как доказать, что стало быстрее, если раньше никто не засекал время?',
    ],
    setup: [
      'You’ve installed a new order process and have no reliable time records from before the change.',
      'Du har infört ett nytt sätt att hantera beställningar. Det finns inga säkra tider från det gamla.',
      'Вы запустили новый порядок работы с заказами. Точных данных о том, как было раньше, нет.',
    ],
    opening: [
      'You say it’s faster. My staff say it feels exactly the same.',
      'Du säger att det går snabbare. Mitt folk säger att det känns precis likadant.',
      'Вы говорите, что стало быстрее. А мои сотрудники разницы не чувствуют.',
    ],
    reply: [
      'Could we still put a few orders through the old way and time both methods, including corrections?',
      'Kan vi köra några beställningar på det gamla sättet och ta tid på båda, även när något måste rättas?',
      'Можем провести несколько заказов по-старому и засечь время в обоих случаях, вместе с исправлениями?',
    ],
    reveal: [
      'We can still process the Tuesday batch both ways.',
      'Vi kan fortfarande köra tisdagens beställningar på båda sätten.',
      'Заказы за вторник мы ещё можем провести и так и так.',
    ],
    followUp: [
      'Let’s time ten similar orders each way on Tuesday. How many minutes would you need to save per batch?',
      'Vi tar tid på tio liknande beställningar på varje sätt på tisdag. Hur många minuter behöver ni spara per omgång?',
      'Давайте во вторник засечём по десять похожих заказов каждым способом. Сколько минут на партии вам нужно сэкономить?',
    ],
    avoid: [
      'Our other customers save three hours a week. You probably do too.',
      'Våra andra kunder sparar tre timmar i veckan. Det gör ni säkert också.',
      'Другие наши клиенты экономят три часа в неделю. Вы, наверное, тоже.',
    ],
    why: [
      'Create a fair comparison using the buyer’s work. Count rework as part of the time.',
      'Gör en rättvis jämförelse med kundens eget jobb. Räkna med tiden det tar att rätta fel.',
      'Сравнивайте честно, на работе самого клиента. Время на исправления тоже считается.',
    ],
    answer: [
      'Agree on comparable orders, a timing method and a threshold before testing.',
      'Kom överens om vilka beställningar ni jämför, hur ni tar tid och vad som räcker, innan ni testar.',
      'До проверки договоритесь, какие заказы сравнивать, как засекать время и какая разница вас устроит.',
    ],
    game: {
      warning: ['Faster than what?', 'Snabbare än vad?', 'Быстрее, чем что?'],
      lesson: [
        'Agree on what you’ll compare before you start the clock. Then the result belongs to both of you.',
        'Kom överens om vad ni jämför innan ni börjar ta tid. Då litar båda på resultatet.',
        'Договоритесь, что сравниваете, и только потом засекайте время. Тогда результату поверят оба.',
      ],
    },
  },
  {
    id: 'P14',
    title: ['The star operator', 'Stjärnan i kassan', 'Звезда за кассой'],
    question: [
      'What do you say when a perfect demo depends on your best person?',
      'Vad säger du när en perfekt visning hänger på din bästa person?',
      'Что ответить, если идеальный показ держится на вашем лучшем сотруднике?',
    ],
    setup: [
      'Your trainer just demonstrated a new till at a busy shop.',
      'Din utbildare har precis visat en ny kassa i en butik med mycket folk.',
      'Ваша коллега, которая обучает клиентов, только что показала новую кассу в людном магазине.',
    ],
    opening: [
      'Of course she made it look easy. She’s done it a thousand times.',
      'Klart att det såg lätt ut. Hon har gjort det tusen gånger.',
      'Конечно, у неё всё легко. Она делала это тысячу раз.',
    ],
    reply: [
      'Who would have the hardest time using it on a normal shift? Could we let them try with just the guide?',
      'Vem skulle få det svårast med den på ett vanligt pass? Kan den personen få prova med bara guiden till hjälp?',
      'Кому в обычную смену с ней будет труднее всего? Дадим этому человеку попробовать только с инструкцией?',
    ],
    reveal: [
      'The Saturday shift is mostly new starters. They’re the ones who need it.',
      'På lördagar är det mest nya som jobbar. Det är de som behöver den.',
      'По субботам у нас в основном новички. Им она и нужна.',
    ],
    followUp: [
      'Could we include a return as well as a sale? I’ll watch and write down where they need help.',
      'Kan vi ta med en retur också, inte bara ett köp? Jag tittar på och skriver upp var de behöver hjälp.',
      'Проверим не только продажу, но и возврат? Я посмотрю и запишу, где нужна помощь.',
    ],
    avoid: [
      'We can bring our expert back for another demo.',
      'Vår expert kan komma tillbaka och visa en gång till.',
      'Наш специалист может прийти и показать ещё раз.',
    ],
    why: [
      'Test whether a typical user can repeat the result with normal support.',
      'Testa om en vanlig användare klarar samma sak med vanlig hjälp.',
      'Проверьте, справится ли обычный человек с обычной подсказкой.',
    ],
    answer: [
      'Have a new starter complete a representative task and record where help was needed.',
      'Låt en nyanställd göra en vanlig uppgift och skriv upp var det behövdes hjälp.',
      'Дайте новичку обычную задачу и запишите, где ему понадобилась помощь.',
    ],
    game: {
      warning: [
        'Your star makes it look easy',
        'Din stjärna får det att se lätt ut',
        'У вашей звезды всё легко',
      ],
      lesson: [
        'Ask who will find it hardest, and let that person try. That’s the test people believe.',
        'Fråga vem som får det svårast och låt den personen prova. Det är ett sådant test man tror på.',
        'Спросите, кому будет труднее всего, и дайте попробовать этому человеку. Такой проверке верят.',
      ],
    },
  },
  {
    id: 'P15',
    title: ['The misleading average', 'Snittet som lurar dig', 'Обманчивое среднее'],
    question: [
      'What if the average result is excellent but a few failures ruin the deal?',
      'Vad gör du om snittet är jättebra men några få missar förstör affären?',
      'Что делать, если в среднем всё отлично, но пара промахов губит сделку?',
    ],
    setup: [
      'You deliver for a bakery. Two of the last hundred orders arrived late.',
      'Du kör ut varor åt ett bageri. Två av de senaste hundra leveranserna kom för sent.',
      'Вы развозите заказы пекарни. Из последних ста два приехали поздно.',
    ],
    opening: [
      'You hit 98% on time. Both late deliveries were wedding cakes.',
      '98 % kom i tid. De två som var sena var bröllopstårtor.',
      'Вовремя пришло 98 %. А оба опоздания — свадебные торты.',
    ],
    reply: [
      'Could we pull out the fixed-time orders and check how many arrived before the venue cut-off?',
      'Kan vi plocka ut leveranserna med fast tid och se hur många som kom fram innan lokalen slutade ta emot?',
      'Давайте отдельно посмотрим заказы к точному времени: сколько из них успели, пока площадка ещё принимала доставку?',
    ],
    reveal: [
      'We can live with late samples. We can’t miss a ceremony.',
      'Vi klarar att smakprover blir sena. Vi får inte missa ett bröllop.',
      'Если опоздают пробники, переживём. А свадьбу пропустить нельзя.',
    ],
    followUp: [
      'Could we flag ceremony orders at booking and agree when to send a backup driver?',
      'Kan vi märka bröllopstårtorna redan vid beställningen och bestämma när vi skickar en reservförare?',
      'Давайте помечать свадебные заказы сразу при оформлении и решим, когда отправлять запасного водителя?',
    ],
    avoid: [
      'Ninety-eight percent beats our target. That’s a clear pass.',
      'Nittioåtta procent är bättre än vårt mål. Det är klart godkänt.',
      'Девяносто восемь процентов — это выше нашей цели. Отличный результат.',
    ],
    why: [
      'An average hides the cost of the worst misses. Judge critical orders separately.',
      'Ett snitt gömmer vad de värsta missarna kostar. Titta på de viktigaste leveranserna för sig.',
      'Среднее прячет цену самых тяжёлых промахов. Самые важные заказы оценивайте отдельно.',
    ],
    answer: [
      'Define a separate delivery promise and fallback for time-critical orders.',
      'Ge ett eget löfte och en reservplan för leveranser som måste komma i tid.',
      'Для заказов, которым нельзя опаздывать, дайте отдельное обещание и запасной план.',
    ],
    game: {
      warning: ['98% of what?', '98 % av vad?', '98 % чего?'],
      lesson: [
        'Ask which orders can never be late. Then show how you did on exactly those.',
        'Fråga vilka leveranser som aldrig får bli sena. Visa sedan hur det gick med just dem.',
        'Спросите, какие заказы никак не могут опоздать. И покажите, как вы справились именно с ними.',
      ],
    },
  },
  {
    id: 'P16',
    title: ['Savings nobody can spend', 'Tid som inte blir pengar', 'Время есть, а денег нет'],
    question: [
      'How do you respond when the buyer says saved hours won’t save them money?',
      'Vad svarar du när kunden säger att sparade timmar inte sparar några pengar?',
      'Что ответить, если клиент говорит, что сэкономленные часы не приносят денег?',
    ],
    setup: [
      'Your booking service saves a repair shop ten hours of admin each week.',
      'Ditt bokningssystem sparar tio timmars pappersjobb i veckan åt en verkstad.',
      'Ваша система записи экономит мастерской десять часов бумажной работы в неделю.',
    ],
    opening: [
      'You’ll save us ten hours a week. I’ll still pay exactly the same wages.',
      'Du sparar tio timmar i veckan åt oss. Jag betalar ändå exakt lika mycket i lön.',
      'Вы сэкономите нам десять часов в неделю. Но зарплаты-то останутся прежними.',
    ],
    reply: [
      'What work would you take on if you had those hours back?',
      'Vilka jobb skulle ni ta om ni fick tillbaka de timmarna?',
      'За какую работу вы бы взялись, если бы вернули эти часы?',
    ],
    reveal: [
      'We turn away repairs every Friday because nobody has time to book them in.',
      'Vi säger nej till reparationer varje fredag för att ingen hinner boka in dem.',
      'Каждую пятницу мы отказываем клиентам: записывать их на ремонт некому и некогда.',
    ],
    followUp: [
      'How many repairs did you turn away last Friday, and how many could the workshop actually finish?',
      'Hur många reparationer sa ni nej till i fredags, och hur många hade verkstaden faktiskt hunnit med?',
      'Сколько ремонтов вы упустили в прошлую пятницу и сколько из них мастерская реально успела бы?',
    ],
    avoid: [
      'Ten hours times your hourly rate is money in the bank.',
      'Tio timmar gånger er timlön är rena pengar.',
      'Десять часов умножить на вашу ставку — вот и живые деньги.',
    ],
    why: [
      'Freed time has value when someone can use it. Identify what the team could actually do with it.',
      'Ledig tid är värd något när någon kan använda den. Ta reda på vad teamet faktiskt skulle göra.',
      'Свободное время чего-то стоит, только если его есть куда потратить. Узнайте, что команда правда сможет сделать.',
    ],
    answer: [
      'Estimate extra repairs the team could accept and check whether demand exists.',
      'Räkna på hur många fler reparationer de hinner med och kolla att det finns kunder som vill ha dem.',
      'Прикиньте, сколько ещё ремонтов они потянут, и проверьте, есть ли на них клиенты.',
    ],
  },
  {
    id: 'P17',
    title: ['Already included', 'Det ingår redan', 'Уже входит'],
    question: [
      'What do you say when the buyer already gets a similar service in a bundle?',
      'Vad säger du när kunden redan får något liknande på köpet?',
      'Что ответить, если клиент уже получает похожую услугу в комплекте?',
    ],
    setup: [
      'You sell bookkeeping software to a shop with an online store.',
      'Du säljer ett bokföringsprogram till en butik som också säljer på nätet.',
      'Вы продаёте программу для бухгалтерии магазину, который торгует и в интернете.',
    ],
    opening: [
      'Our bank includes bookkeeping software for free.',
      'Vi får ett bokföringsprogram gratis av banken.',
      'Банк даёт нам программу для бухгалтерии бесплатно.',
    ],
    reply: [
      'If the bank covers everything, I’d stick with it. Is there anything you still do by hand?',
      'Om bankens program klarar allt skulle jag behålla det. Är det något ni fortfarande gör för hand?',
      'Если банковская программа делает всё, что нужно, лучше на ней и остаться. Что-нибудь ещё приходится делать вручную?',
    ],
    reveal: [
      'It handles the shop fine. I spend Sunday matching online refunds by hand.',
      'Det funkar bra för butiken. Men på söndagarna sitter jag och prickar av returer från nätbutiken för hand.',
      'С магазином она справляется. Но по воскресеньям я вручную сверяю возвраты из интернета.',
    ],
    followUp: [
      'Could you show me one refund from Sunday? Let’s check whether the bank’s tool can match it before you buy anything.',
      'Kan du visa mig en retur från i söndags? Vi kollar om bankens program klarar den innan du köper något.',
      'Покажете один возврат с воскресенья? Проверим, справится ли с ним программа банка, а потом уже решайте, покупать ли что-то.',
    ],
    avoid: [
      'Free software is usually worth what you pay for it.',
      'Gratisprogram är oftast värda precis vad de kostar.',
      'Бесплатные программы обычно столько и стоят.',
    ],
    why: [
      'Test the specific gap before proposing a second purchase. The included option may be enough.',
      'Testa just det som saknas innan du föreslår något nytt. Det de redan har kanske räcker.',
      'Сначала проверьте, чего именно не хватает, а потом предлагайте покупку. Может, хватит и того, что есть.',
    ],
    answer: [
      'Demonstrate a useful improvement on one refund or recommend the included service.',
      'Visa att det blir enklare med en riktig retur, eller säg åt kunden att behålla bankens program.',
      'Покажите на одном возврате, что станет удобнее, или посоветуйте остаться с программой банка.',
    ],
  },
  {
    id: 'P18',
    title: ['The sunk investment', 'Pengarna som redan är borta', 'Деньги уже потрачены'],
    question: [
      'How do you sell a replacement when the buyer just paid for the old equipment?',
      'Hur säljer du något nytt när kunden precis har betalat för det gamla?',
      'Как продать новое, если клиент только что заплатил за старое?',
    ],
    setup: [
      'You sell production equipment. The customer recently replaced their machines.',
      'Du säljer maskiner till fabriker. Kunden bytte nyligen ut sina.',
      'Вы продаёте оборудование для производства. Клиент недавно поменял станки.',
    ],
    opening: [
      'I can’t tell the board we’re replacing machines we bought six months ago.',
      'Jag kan inte säga till styrelsen att vi ska byta maskiner som vi köpte för sex månader sedan.',
      'Не могу же я сказать совету директоров, что мы меняем станки, купленные полгода назад.',
    ],
    reply: [
      'Which jobs would you happily keep on the current machines? Let’s price the rest separately.',
      'Vilka jobb kör ni gärna vidare på maskinerna ni har? Vi räknar på resten för sig.',
      'Какую работу вы с радостью оставите на нынешних станках? Остальное посчитаем отдельно.',
    ],
    reveal: [
      'The machines still work for small orders. Only large batches jam.',
      'Maskinerna funkar för små beställningar. Det är bara de stora som fastnar.',
      'С маленькими заказами станки справляются. Заедает только на больших партиях.',
    ],
    followUp: [
      'What would one large-batch machine cost to run alongside the ones you already own?',
      'Vad skulle det kosta att ha en maskin för stora beställningar bredvid dem ni redan har?',
      'Сколько будет стоить один станок для больших партий рядом с теми, что у вас уже есть?',
    ],
    avoid: [
      'You’ll have to admit the last purchase was a mistake.',
      'Du får helt enkelt erkänna att det förra köpet var ett misstag.',
      'Придётся признать, что прошлая покупка была ошибкой.',
    ],
    why: [
      'Preserve useful parts of a recent investment so the buyer can evaluate the next decision fairly.',
      'Behåll det som fungerar av det de nyss köpte. Då blir det lättare att tänka klart om nästa köp.',
      'Сохраните то, что работает из недавней покупки. Тогда о следующей легче думать спокойно.',
    ],
    answer: [
      'Compare a mixed setup against replacing everything and keeping everything.',
      'Jämför tre val: blanda gammalt och nytt, byta allt eller behålla allt.',
      'Сравните три варианта: добавить одно к другому, заменить всё или оставить всё как есть.',
    ],
    game: {
      warning: [
        'That throws out what still works',
        'Då kastar ni det som fungerar',
        'Так вы выбросите то, что работает',
      ],
      lesson: [
        'Keep what works and add one piece. A small step is easier to say yes to.',
        'Behåll det som fungerar och lägg till en sak. Ett litet steg är lättare att säga ja till.',
        'Оставьте то, что работает, и добавьте что-то одно. На маленький шаг легче согласиться.',
      ],
    },
  },
  {
    id: 'P19',
    title: ['The popularity contest', 'Samma som de stora har', 'Хочу как у них'],
    question: [
      'What do you say when a buyer wants the premium option just because another customer has it?',
      'Vad säger du när kunden vill ha det dyraste bara för att någon annan har det?',
      'Что ответить, если клиент хочет самое дорогое только потому, что оно есть у других?',
    ],
    setup: [
      'You install sound systems. Your prospect runs an eighty-seat venue and has visited your stadium installation.',
      'Du installerar ljudanläggningar. Kunden har en lokal med åttio platser och har besökt arenan där du satte in ljudet.',
      'Вы ставите звук. У клиента зал на восемьдесят мест, и он побывал на стадионе, где звук делали вы.',
    ],
    opening: [
      'Give us the same sound system you put in the stadium.',
      'Ge oss samma ljud som ni satte in på arenan.',
      'Поставьте нам такой же звук, как на стадионе.',
    ],
    reply: [
      'What did you like about the stadium sound? Let’s listen from the worst seat in your room.',
      'Vad gillade du med ljudet på arenan? Vi sätter oss på den sämsta platsen hos er och lyssnar.',
      'А что вам понравилось в звуке на стадионе? Давайте послушаем с самого неудобного места в вашем зале.',
    ],
    reveal: [
      'Our venue seats eighty. What I loved was hearing every word from the back row.',
      'Vi har åttio platser. Det jag älskade var att man hörde varje ord längst bak.',
      'У нас восемьдесят мест. А понравилось мне, что в последнем ряду слышно каждое слово.',
    ],
    followUp: [
      'Let’s try the smaller system first. If you miss a word in the back row, we’ll step up a size.',
      'Vi testar den mindre anläggningen först. Missar du ett ord på sista raden går vi upp en storlek.',
      'Сначала попробуем систему поменьше. Если в последнем ряду пропадёт хоть слово, возьмём побольше.',
    ],
    avoid: [
      'If it’s good enough for them, it’ll be perfect for you.',
      'Är det bra nog för dem blir det perfekt för er.',
      'Раз им подошло, вам подойдёт идеально.',
    ],
    why: [
      'Translate a prestigious reference into a result the buyer can judge in their own setting.',
      'Gör om det som imponerade till något kunden kan testa hemma hos sig.',
      'Превратите чужой красивый пример в результат, который клиент может проверить у себя.',
    ],
    answer: [
      'Agree on a listening test and recommend the smallest setup that passes.',
      'Kom överens om ett lyssningstest och föreslå den minsta anläggningen som klarar det.',
      'Договоритесь послушать звук в зале и предложите самую маленькую систему, которая справится.',
    ],
    game: {
      warning: [
        'A stadium for eighty seats?',
        'En arena för åttio platser?',
        'Стадион на восемьдесят мест?',
      ],
      lesson: [
        'Try the smallest thing that could work. You can always go up a size.',
        'Testa det minsta som kan räcka. Ni kan alltid gå upp en storlek.',
        'Попробуйте самое маленькое из того, что может подойти. Взять побольше всегда успеете.',
      ],
    },
  },
  {
    id: 'P20',
    title: ['The value of nothing happening', 'När inget har gått sönder', 'Ничего не сломалось'],
    question: [
      'How do you renew a preventive service when nothing has gone wrong?',
      'Hur förlänger du ett serviceavtal när inget har gått fel?',
      'Как продлить обслуживание, если всё это время ничего не ломалось?',
    ],
    setup: [
      'You maintain machinery and have four recent inspection reports available.',
      'Du sköter om maskiner och har fyra färska rapporter från dina kontroller.',
      'Вы обслуживаете станки. У вас есть отчёты о четырёх последних проверках.',
    ],
    opening: [
      'We’ve had no breakdowns in two years. What have we been paying you for?',
      'Inget har gått sönder på två år. Vad har vi egentligen betalat er för?',
      'За два года ни одной поломки. За что мы вам вообще платили?',
    ],
    reply: [
      'Let’s look at what the last four inspections found and which repairs you’d still want us to cover.',
      'Vi tittar på vad de fyra senaste kontrollerna hittade och vilka reparationer ni fortfarande vill att vi tar hand om.',
      'Давайте посмотрим, что нашли четыре последние проверки и какой ремонт вы хотите оставить за нами.',
    ],
    reveal: [
      'I’ve never seen the service logs. I only get the invoices.',
      'Jag har aldrig sett rapporterna. Jag får bara räkningarna.',
      'Я ни разу не видела этих отчётов. Мне приходят только счета.',
    ],
    followUp: [
      'I’ll bring the reports. Let’s separate repairs we actually made from checks that found nothing.',
      'Jag tar med dem. Vi delar upp dem i saker vi faktiskt lagade och kontroller där allt var bra.',
      'Я принесу отчёты. Отделим то, что мы правда починили, от проверок, где всё было в порядке.',
    ],
    avoid: [
      'That proves we prevented every breakdown.',
      'Det bevisar att vi har stoppat varenda maskin från att gå sönder.',
      'Вот вам и доказательство: все поломки предотвратили мы.',
    ],
    why: [
      'Use documented interventions and acknowledge uncertainty about what would have happened otherwise.',
      'Visa det ni faktiskt har gjort, och säg ärligt att ingen vet vad som annars hade hänt.',
      'Покажите, что вы сделали на самом деле, и честно скажите: никто не знает, что было бы без вас.',
    ],
    answer: [
      'Review actual findings and agree whether to keep, reduce or change inspection frequency.',
      'Gå igenom vad ni faktiskt hittade och kom överens om att behålla, minska eller ändra hur ofta ni kollar.',
      'Посмотрите, что нашли проверки, и решите вместе: оставить их как есть, делать реже или по-другому.',
    ],
  },
  {
    id: 'P21',
    title: ['One tiny extra', 'Bara en liten sak till', 'Ещё одна мелочь'],
    question: [
      'What do you say when a buyer adds one last thing just before signing?',
      'Vad säger du när kunden lägger till en sista sak precis innan ni skriver på?',
      'Что ответить, если перед самой подписью клиент просит добавить кое-что ещё?',
    ],
    setup: [
      'You’re making signs for a shop opening. The quoted menu board takes about as much work as window lettering.',
      'Du gör skyltar till en butik som ska öppna. Menytavlan i offerten är ungefär lika mycket jobb som text på fönstret.',
      'Вы делаете вывески к открытию магазина. Доска с меню из вашего расчёта — это примерно столько же работы, сколько надпись на витрине.',
    ],
    opening: [
      'We’re ready. You’ll throw in the window lettering too, right?',
      'Då kör vi. Du bjuder väl på texten på fönstret också?',
      'Мы готовы. Надпись на витрине сделаете в подарок?',
    ],
    reply: [
      'We can swap the menu board for the lettering, or I can price both. Which helps more for opening day?',
      'Vi kan byta menytavlan mot fönstertexten, eller så ger jag pris på båda. Vad hjälper er mest till öppningen?',
      'Можем заменить доску с меню на надпись, или я посчитаю и то и другое. Что важнее к открытию?',
    ],
    reveal: [
      'We need the opening date on the glass. The menu board can wait.',
      'Vi behöver öppningsdatumet på fönstret. Menytavlan kan vänta.',
      'Нам нужна дата открытия на стекле. Доска подождёт.',
    ],
    followUp: [
      'I’ll list the date on the glass in this order and leave the menu board for a separate quote.',
      'Jag skriver in datumet på fönstret i den här beställningen, så får menytavlan en egen offert.',
      'Впишу в этот заказ дату на стекле, а доску посчитаю отдельно.',
    ],
    avoid: [
      'Sure. It’s just a few letters.',
      'Visst. Det är ju bara några bokstäver.',
      'Конечно. Там всего пара букв.',
    ],
    why: [
      'Make the extra work visible while the buyer can still choose what matters most.',
      'Visa att det extra är riktigt jobb medan kunden fortfarande kan välja vad som är viktigast.',
      'Покажите, что это настоящая работа, пока клиент ещё может выбрать главное.',
    ],
    answer: [
      'Agree a written swap or a priced addition before signing.',
      'Kom överens skriftligt om ett byte eller ett pris för det extra innan ni skriver på.',
      'До подписи запишите, что на что меняете или сколько стоит добавка.',
    ],
    game: {
      warning: ['That sounded like a yes', 'Det lät som ett ja', 'Это прозвучало как «да»'],
      lesson: [
        'One more thing is still work. Swap it for something, or put a price on it.',
        'En sak till är också jobb. Byt den mot något eller sätt ett pris på den.',
        'Ещё одна мелочь — тоже работа. Обменяйте её на что-то или назовите цену.',
      ],
    },
  },
  {
    id: 'P22',
    title: ['What does “done” mean?', 'När är det klart?', 'Когда уже готово?'],
    question: [
      'How do you quote a creative job when the buyer wants revisions until everyone is happy?',
      'Hur sätter du pris på ett kreativt jobb när kunden vill ändra tills alla är nöjda?',
      'Как назвать цену за творческую работу, если правки будут, «пока всем не понравится»?',
    ],
    setup: [
      'You’re pricing a logo for a partnership. The brief doesn’t name an approver.',
      'Du ska ge pris på en logga till ett företag med flera ägare. Det står inte vem som säger ja.',
      'Вы считаете цену логотипа для фирмы с несколькими владельцами. Кто его утверждает, не написано.',
    ],
    opening: [
      'All five partners have to love the logo. Just keep going until we do.',
      'Alla fem ägarna måste älska loggan. Fortsätt bara tills vi gör det.',
      'Логотип должен понравиться всем пяти владельцам. Просто рисуйте, пока не понравится.',
    ],
    reply: [
      'Could you pick one person to bring the feedback together and sign off each round?',
      'Kan ni välja en person som samlar allas synpunkter och godkänner varje runda?',
      'Можете выбрать одного человека, который соберёт все замечания и будет утверждать каждый круг правок?',
    ],
    reveal: [
      'Five partners will send separate comments. None of us has the final say yet.',
      'Fem ägare kommer att skicka var sina kommentarer. Ingen av oss har sista ordet än.',
      'Пять владельцев пришлют пять разных писем. Последнего слова пока нет ни у кого.',
    ],
    followUp: [
      'Could the five of you choose a final approver before we start? I’ll price two rounds of consolidated changes.',
      'Kan ni fem välja vem som har sista ordet innan vi börjar? Jag ger pris på två rundor med samlade ändringar.',
      'Выберете впятером, за кем последнее слово, пока мы не начали? Я посчитаю два круга правок, собранных в один список.',
    ],
    avoid: [
      'We’ll keep revising until all five of you love it.',
      'Vi ändrar tills alla fem älskar den.',
      'Будем переделывать, пока не понравится всем пятерым.',
    ],
    why: [
      'Define how decisions get made before estimating an open-ended creative process.',
      'Bestäm hur besluten ska fattas innan du sätter pris på ett jobb som annars aldrig tar slut.',
      'Сначала решите, кто и как утверждает, а потом называйте цену. Иначе работа не кончится никогда.',
    ],
    answer: [
      'Name an approver, agree revision rounds and decide how extra rounds are handled.',
      'Skriv ner vem som godkänner, hur många rundor som ingår och vad som gäller för fler.',
      'Запишите, кто утверждает, сколько кругов правок входит в цену и что делать, если нужны ещё.',
    ],
    game: {
      warning: [
        'You just promised endless changes',
        'Nu lovade du att ändra för evigt',
        'Вы пообещали править вечно',
      ],
      lesson: [
        'Before you say yes, agree who decides and how many rounds are included.',
        'Bestäm vem som säger ja och hur många rundor som ingår innan du går med på något.',
        'Прежде чем соглашаться, решите, за кем последнее слово и сколько кругов правок входит в цену.',
      ],
    },
  },
  {
    id: 'P23',
    title: ['The missing handoff', 'Det ingen tänkte på', 'А кто будет собирать?'],
    question: [
      'What if both sides assumed the other would do part of the job?',
      'Vad gör du när båda trodde att den andra skulle ta hand om en del av jobbet?',
      'Что делать, если каждый думал, что часть работы сделает другой?',
    ],
    setup: [
      'You sell furniture for an event. Your quote didn’t specify assembly.',
      'Du säljer möbler till ett evenemang. I din offert stod det inget om montering.',
      'Вы продаёте мебель для мероприятия. В вашем расчёте ничего не сказано про сборку.',
    ],
    opening: [
      'Wait, you’re delivering the furniture in boxes? Who’s putting it together?',
      'Vänta, kommer möblerna i kartonger? Vem ska skruva ihop dem?',
      'Подождите, мебель приедет в коробках? А кто её соберёт?',
    ],
    reply: [
      'I should’ve checked that. Let’s list what needs doing between the loading bay and the first guest sitting down.',
      'Det borde jag ha kollat. Vi skriver en lista på allt som ska göras från lastkajen tills första gästen sätter sig.',
      'Это моя недоработка. Давайте запишем всё, что нужно сделать от разгрузки до первого гостя за столом.',
    ],
    reveal: [
      'The building crew leaves at noon. We thought your driver had tools.',
      'Husets personal går klockan tolv. Vi trodde att er förare hade verktyg.',
      'Рабочие здания уходят в полдень. Мы думали, у вашего водителя есть инструменты.',
    ],
    followUp: [
      'Can the crew meet our truck before noon? I’ll check what it would cost to add fitters if they can’t.',
      'Kan personalen möta vår lastbil före tolv? Jag kollar vad det kostar med montörer om de inte kan.',
      'Смогут рабочие встретить нашу машину до полудня? Если нет, я узнаю, сколько будут стоить сборщики.',
    ],
    avoid: [
      'It says delivery on the quote. Assembly is your problem.',
      'Det står leverans i offerten. Monteringen är ert problem.',
      'В расчёте написано „доставка“. Сборка — ваша проблема.',
    ],
    why: [
      'Own the ambiguity and walk through the handoff while there is still time to fix it.',
      'Ta ansvar för det som var otydligt och gå igenom varje steg medan det går att rätta till.',
      'Признайте, что написали неясно, и пройдите всё по шагам, пока ещё можно исправить.',
    ],
    answer: [
      'Assign unloading, assembly and packaging removal, with timing and costs agreed.',
      'Bestäm vem som lastar av, monterar och tar hand om kartongerna, och vad det kostar och när det sker.',
      'Решите, кто разгружает, собирает и увозит коробки, когда и за сколько.',
    ],
    game: {
      warning: [
        'She still doesn’t know what’s missing',
        'Hon vet fortfarande inte vad som saknas',
        'Она ещё не знает, чего не хватает',
      ],
      lesson: [
        'Say what you forgot while there’s still time to fix it. Later it costs much more.',
        'Säg vad du glömde medan det går att rätta till. Senare kostar det mycket mer.',
        'Скажите, что вы упустили, пока это ещё можно исправить. Потом выйдет намного дороже.',
      ],
    },
  },
  {
    id: 'P24',
    title: ['The unfinished feature', 'Funktionen som inte finns än', 'Этого пока нет'],
    question: [
      'What do you say when a sale depends on a feature your team hasn’t built yet?',
      'Vad säger du när affären hänger på något som ditt team inte har byggt än?',
      'Что ответить, если сделка зависит от того, чего ваша команда ещё не сделала?',
    ],
    setup: [
      'You sell invoicing software. Automatic translation has no confirmed release date.',
      'Du säljer ett fakturaprogram. Ingen vet när den automatiska översättningen är klar.',
      'Вы продаёте программу для счетов. Когда появится автоматический перевод, пока неизвестно.',
    ],
    opening: [
      'If you put automatic translation in the contract for June, we’ll sign today.',
      'Skriv in automatisk översättning till juni i avtalet, så skriver vi på i dag.',
      'Впишите в договор автоматический перевод к июню, и мы подпишем сегодня.',
    ],
    reply: [
      'I can’t promise a June release. What needs translating by then, and into which languages?',
      'Jag kan inte lova juni. Vad måste vara översatt då, och till vilka språk?',
      'Июнь обещать не могу. Что к этому времени должно быть переведено и на какие языки?',
    ],
    reveal: [
      'We only need Swedish invoices in June. The rest can wait.',
      'Vi behöver bara svenska fakturor i juni. Resten kan vänta.',
      'К июню нужны только счета на шведском. Остальное подождёт.',
    ],
    followUp: [
      'Could we try a Swedish invoice template using one of your orders before either of us commits?',
      'Kan vi testa en svensk fakturamall med en av era beställningar innan någon av oss bestämmer sig?',
      'Попробуем шведский шаблон счёта на одном из ваших заказов, пока никто из нас ничего не подписал?',
    ],
    avoid: [
      'It’s on our roadmap, so June should be fine.',
      'Det är på gång, så juni borde gå bra.',
      'Это у нас в планах, так что к июню должно быть.',
    ],
    why: [
      'Separate the dated need from the requested feature. Offer only a workaround you can verify.',
      'Skilj på vad som måste vara klart till ett datum och allt kunden önskar sig. Föreslå bara en lösning som du kan testa.',
      'Отделите то, что нужно к дате, от всего, что хочется. Предлагайте только то, что можете проверить.',
    ],
    answer: [
      'Test a Swedish invoice today or make the purchase conditional on a working release.',
      'Testa en svensk faktura i dag, eller skriv att köpet bara gäller om funktionen verkligen fungerar.',
      'Проверьте счёт на шведском сегодня или запишите, что покупка состоится, только когда перевод заработает.',
    ],
    game: {
      warning: [
        'Did you just promise June?',
        'Lovade du juni nu?',
        'Вы только что пообещали июнь?',
      ],
      lesson: [
        'Don’t promise what isn’t built. Find the small part they need and test that.',
        'Lova inte det som inte finns än. Hitta den lilla del de behöver och testa den.',
        'Не обещайте того, чего ещё нет. Найдите маленькую часть, которая правда нужна, и проверьте её.',
      ],
    },
  },
  {
    id: 'P25',
    title: ['The blank cheque', 'Vad finns bakom väggen?', 'Что там за стеной?'],
    question: [
      'How do you offer a fixed price when nobody knows what’s behind the wall?',
      'Hur ger du ett fast pris när ingen vet vad som finns bakom väggen?',
      'Как назвать точную цену, если никто не знает, что за стеной?',
    ],
    setup: [
      'You renovate older shops. The condition of the pipes is unknown.',
      'Du renoverar gamla butiker. Ingen vet hur rören ser ut.',
      'Вы ремонтируете старые магазины. В каком состоянии трубы, неизвестно.',
    ],
    opening: [
      'I need one price for the whole renovation. No surprises.',
      'Jag vill ha ett enda pris för hela renoveringen. Inga överraskningar.',
      'Мне нужна одна цена за весь ремонт. И никаких сюрпризов.',
    ],
    reply: [
      'Could we inspect behind one panel first? Then I can tell you what I can fix the price on.',
      'Kan vi titta bakom en vägg först? Då vet jag vad jag kan ge ett fast pris på.',
      'Давайте сначала заглянем за одну панель? Тогда я скажу, на что могу дать точную цену.',
    ],
    reveal: [
      'The landlord will allow a small inspection before we commit.',
      'Hyresvärden låter oss titta på ett litet ställe innan vi bestämmer oss.',
      'Владелец здания разрешит небольшую проверку, пока мы не решили.',
    ],
    followUp: [
      'I’ll quote the inspection first. If we find damage later, work stops there until you approve the extra cost.',
      'Jag ger pris på kontrollen först. Hittar vi skador senare stannar jobbet där tills du har sagt ja till den extra kostnaden.',
      'Сначала посчитаю проверку. Если потом найдём повреждения, остановимся, пока вы не согласитесь на доплату.',
    ],
    avoid: [
      'I’ll put in a big cushion and call it fixed.',
      'Jag lägger på en rejäl marginal och kallar det fast pris.',
      'Накину побольше про запас и назову это точной ценой.',
    ],
    why: [
      'Reduce the unknown before pricing it. Define what happens if the inspection misses something.',
      'Ta reda på mer innan du sätter pris. Bestäm också vad som händer om kontrollen missar något.',
      'Сначала узнайте больше, а потом называйте цену. И решите, что делать, если проверка что-то пропустит.',
    ],
    answer: [
      'Agree on an inspection and a stop point for approval if hidden damage appears.',
      'Kom överens om en kontroll, och om att jobbet pausas för ett ja om ni hittar dolda skador.',
      'Договоритесь о проверке и о том, что при скрытых повреждениях работа встаёт, пока клиент не скажет «да».',
    ],
    game: {
      warning: [
        'Nobody has looked behind the wall',
        'Ingen har tittat bakom väggen',
        'За стену ещё никто не заглядывал',
      ],
      lesson: [
        'Sell a small look first. Then price the big job when you know what’s there.',
        'Sälj en liten kontroll först. Sätt pris på det stora jobbet när du vet vad som finns där.',
        'Сначала продайте небольшую проверку. А большую работу оцените, когда узнаете, что внутри.',
      ],
    },
  },
  {
    id: 'P26',
    title: ['The 90-day wait', '90 dagars väntan', 'Деньги через 90 дней'],
    question: [
      'What do you say when a buyer’s payment terms leave you funding the whole job?',
      'Vad säger du när kunden betalar så sent att du får ligga ute med pengar för hela jobbet?',
      'Что ответить, если клиент платит так поздно, что вся работа идёт за ваш счёт?',
    ],
    setup: [
      'You fit timber interiors. Buying the timber upfront would tie up most of your cash.',
      'Du bygger inredning i trä. Om du köper allt virke själv går nästan alla dina pengar åt.',
      'Вы делаете отделку из дерева. Если купить всё дерево самому, на счету почти ничего не останется.',
    ],
    opening: [
      'Our accounts team pays 90 days after delivery. Everyone accepts that.',
      'Vår ekonomiavdelning betalar 90 dagar efter leverans. Alla går med på det.',
      'Наша бухгалтерия платит через 90 дней после доставки. Все соглашаются.',
    ],
    reply: [
      'The timber is the big upfront cost. Could you buy it directly while we invoice the fitting separately?',
      'Det är virket som kostar mest i början. Kan ni köpa det direkt, så fakturerar vi monteringen för sig?',
      'В начале больше всего стоит дерево. Может, вы купите его напрямую, а мы выставим счёт только за установку?',
    ],
    reveal: [
      'We can pay material suppliers directly. It’s service invoices that take 90 days.',
      'Vi kan betala den som säljer material direkt. Det är fakturor för arbete som tar 90 dagar.',
      'За материалы мы можем платить поставщику сразу. 90 дней ждут только счета за работу.',
    ],
    followUp: [
      'I’ll get a supplier quote in your name for approval. Can we confirm when the fitting invoice becomes due?',
      'Jag tar fram en offert på virket i ert namn som ni får godkänna. Kan vi bestämma när monteringen ska betalas?',
      'Я возьму у поставщика расчёт на ваше имя, а вы его утвердите. Договоримся, когда оплачивается установка?',
    ],
    avoid: [
      'Fine. I’ll figure out how to cover payroll.',
      'Okej. Jag löser lönerna på något sätt.',
      'Ладно. Как-нибудь наскребу на зарплаты.',
    ],
    why: [
      'Break the order into costs with different payment routes before accepting the cash gap.',
      'Dela upp kostnaderna efter hur de kan betalas innan du går med på att ligga ute med pengar.',
      'Разделите расходы по тому, как их можно оплатить, а уже потом соглашайтесь ждать.',
    ],
    answer: [
      'Confirm who buys the materials and when labour will be paid.',
      'Bestäm vem som köper materialet och när arbetet ska betalas.',
      'Решите, кто покупает материалы и когда вам заплатят за работу.',
    ],
    game: {
      warning: [
        'You’re paying for their timber',
        'Nu betalar du deras virke',
        'Вы платите за их дерево',
      ],
      lesson: [
        'Don’t be your customer’s bank. Get the big costs paid first.',
        'Var inte kundens bank. Se till att de stora kostnaderna betalas först.',
        'Не будьте банком для клиента. Пусть сначала оплатят самые большие расходы.',
      ],
    },
  },
  {
    id: 'P27',
    title: ['Paid only on results', 'Betalt bara om det säljer', 'Плата только за результат'],
    question: [
      'How do you answer a buyer who wants to pay only when they make a sale?',
      'Vad svarar du en kund som bara vill betala när något blir sålt?',
      'Что ответить клиенту, который готов платить, только если что-то продастся?',
    ],
    setup: [
      'You photograph homes for an estate agent.',
      'Du fotar hus åt en mäklare.',
      'Вы фотографируете дома для агентства недвижимости.',
    ],
    opening: [
      'I’ll pay you for every house sold. Nothing for the photos upfront.',
      'Du får betalt för varje hus som säljs. Inget för bilderna i förväg.',
      'Буду платить за каждый проданный дом. А за сами фото вперёд ничего.',
    ],
    reply: [
      'Who sets the asking price, and what happens if an owner takes the house off the market?',
      'Vem bestämmer priset på huset, och vad händer om ägaren ångrar sig och inte vill sälja?',
      'А кто назначает цену дома? И что будет, если хозяин передумает продавать?',
    ],
    reveal: [
      'Some owners pull their listings, and the agent sets the asking price.',
      'Vissa ägare drar tillbaka huset, och det är mäklaren som sätter priset.',
      'Бывает, что хозяева передумывают. А цену назначает агент.',
    ],
    followUp: [
      'How about a fee for each approved shoot, with a bonus if the house sells? We can agree how to track a relisting.',
      'Vad sägs om en avgift för varje godkänd fotografering och en bonus om huset säljs? Vi bestämmer hur vi gör om det läggs ut igen.',
      'Давайте так: оплата за каждую принятую съёмку и бонус, если дом продан? И решим, как считать, если дом выставят снова.',
    ],
    avoid: [
      'If my photos are good enough, every house will sell.',
      'Är mina bilder tillräckligt bra säljs varje hus.',
      'Если фото хорошие, продастся каждый дом.',
    ],
    why: [
      'Tie the base fee to work the seller controls and limit how much depends on other people’s choices.',
      'Ta betalt för det du själv styr över, och låt så lite som möjligt hänga på vad andra bestämmer.',
      'Берите деньги за то, что зависит от вас. Пусть чужие решения влияют на оплату как можно меньше.',
    ],
    answer: [
      'Define the accepted deliverable and how any sale bonus is earned and verified.',
      'Bestäm vad som räknas som ett godkänt jobb, och hur en bonus tjänas in och kontrolleras.',
      'Решите, какая съёмка считается принятой, за что платят бонус и как это проверить.',
    ],
    game: {
      warning: [
        'You’ve worked, but who pays?',
        'Du har jobbat, men vem betalar?',
        'Вы поработали, а кто заплатит?',
      ],
      lesson: [
        'Get paid for what you control. Keep the rest as a bonus.',
        'Ta betalt för det du själv styr över. Resten kan bli en bonus.',
        'Берите деньги за то, что зависит от вас. Остальное пусть будет бонусом.',
      ],
    },
  },
  {
    id: 'P28',
    title: ['The uncertain guest list', 'Hur många kommer egentligen?', 'Сколько будет гостей?'],
    question: [
      'How do you price an order that could double or halve at the last minute?',
      'Hur sätter du pris på en beställning som kan bli dubbelt så stor eller hälften så stor i sista minuten?',
      'Как назвать цену, если заказ в последний момент может удвоиться или стать вдвое меньше?',
    ],
    setup: [
      'You cater outdoor events. You can prepare a simpler second menu at short notice.',
      'Du lagar mat till fester utomhus. Du kan ordna en enklare andra meny med kort varsel.',
      'Вы готовите еду для праздников на улице. Меню попроще можете собрать быстро.',
    ],
    opening: [
      'It could be 60 guests or 140. Can I confirm on the morning of the event?',
      'Vi blir 60 gäster, eller 140. Kan jag säga till samma morgon?',
      'Будет 60 гостей. Или 140. Можно сказать точно утром в тот же день?',
    ],
    reply: [
      'How many meals can you commit to by Wednesday? We could plan a second menu for walk-ins.',
      'Hur många måltider kan ni lova på onsdag? Vi kan planera en andra meny för dem som bara dyker upp.',
      'Сколько обедов вы точно подтвердите к среде? Для тех, кто просто зайдёт, придумаем второе меню.',
    ],
    reveal: [
      'We know 70 are coming. The rest are weather-dependent walk-ins.',
      'Vi vet att 70 kommer. Resten dyker upp om vädret är fint.',
      'Точно придут 70. Остальные заглянут, если будет хорошая погода.',
    ],
    followUp: [
      'Shall we book 70 hot meals and agree how many extra cold lunches we can hold in reserve?',
      'Ska vi boka 70 varma måltider och bestämma hur många kalla luncher vi kan ha i reserv?',
      'Запишем 70 горячих обедов и решим, сколько холодных держать про запас?',
    ],
    avoid: [
      'I’ll prepare for 140 and charge you for whoever shows up.',
      'Jag lagar mat till 140 och tar betalt för dem som kommer.',
      'Приготовлю на 140, а возьму только за тех, кто придёт.',
    ],
    why: [
      'Separate committed demand from flexible demand. Give the uncertain portion a different service level.',
      'Skilj på det som är säkert och det som är kanske. Det osäkra kan få en enklare lösning.',
      'Отделите то, что точно, от того, что «может быть». Для второго подойдёт вариант попроще.',
    ],
    answer: [
      'Set a guaranteed count, a cut-off and a realistic limit for extra meals.',
      'Bestäm ett säkert antal, en sista tid att ändra och hur många extra måltider du faktiskt klarar.',
      'Назначьте точное число, последний срок для изменений и сколько лишних обедов вы правда потянете.',
    ],
    game: {
      warning: [
        'Who pays for the empty plates?',
        'Vem betalar de tomma tallrikarna?',
        'Кто заплатит за пустые тарелки?',
      ],
      lesson: [
        'Get the sure part paid first. Then plan something simpler for the maybes.',
        'Se till att det säkra betalas först. Planera sedan något enklare för dem som kanske kommer.',
        'Пусть сначала оплатят то, что точно. А для тех, кто «может быть», придумайте вариант попроще.',
      ],
    },
  },
  {
    id: 'P29',
    title: ['The empty calendar', 'Den tomma kalendern', 'Пустой календарь'],
    question: [
      'What do you say when a buyer wants you on standby without booking you?',
      'Vad säger du när kunden vill att du håller dig ledig men inte bokar dig?',
      'Что ответить, если клиент просит держать дни свободными, но не бронирует?',
    ],
    setup: [
      'You’re a freelance camera operator. Another client is asking about May.',
      'Du är frilansande filmfotograf. En annan kund frågar om maj.',
      'Вы оператор и работаете на себя. Про май спрашивает ещё один клиент.',
    ],
    opening: [
      'Keep the first two weeks of May free. We’ll know in April if the film goes ahead.',
      'Håll de två första veckorna i maj lediga. I april vet vi om filmen blir av.',
      'Не занимайте первые две недели мая. В апреле узнаем, будет ли фильм.',
    ],
    reply: [
      'Do you need every day, or are there a few likely dates? I can give you first refusal or reserve them for a fee.',
      'Behöver ni alla dagar, eller finns det några troliga datum? Ni kan få välja först, eller så håller jag dagarna mot en avgift.',
      'Нужны все дни или есть самые вероятные? Могу первым делом спрашивать вас или держать дни за плату.',
    ],
    reveal: [
      'The location is booked for three possible dates. We only need you on one.',
      'Platsen är bokad tre möjliga dagar. Vi behöver dig bara en av dem.',
      'Площадка забронирована на три возможные даты. Вы нужны только в одну из них.',
    ],
    followUp: [
      'If another job comes in for one of those dates, could you confirm within a day or release it?',
      'Om jag får ett annat jobb en av de dagarna, kan ni svara inom en dag eller släppa den?',
      'Если на одну из этих дат позовут в другое место, сможете за день подтвердить её или отпустить?',
    ],
    avoid: [
      'I’ll turn down other jobs until you decide.',
      'Jag tackar nej till andra jobb tills ni har bestämt er.',
      'Буду всем отказывать, пока вы не решите.',
    ],
    why: [
      'Distinguish a chance to confirm from a guaranteed reservation. Holding time has a cost even if no work happens.',
      'Skilj på att få svara först och att ha en säker bokning. Det kostar att hålla tid ledig även om det inte blir något jobb.',
      'Право ответить первым и точная бронь — разные вещи. Держать время свободным стоит денег, даже если работы не будет.',
    ],
    answer: [
      'Choose a paid hold or a first-refusal window with a release date.',
      'Välj mellan att de betalar för att du håller dagarna eller att de får svara först fram till ett visst datum.',
      'Выберите: клиент платит за бронь или до назначенного дня отвечает первым.',
    ],
    game: {
      warning: [
        'You’re keeping those days for free',
        'Du håller dagarna gratis',
        'Вы держите эти дни бесплатно',
      ],
      lesson: [
        'Your time costs money, even when nothing happens. Ask for a fee, or set a date to let go.',
        'Din tid kostar även när inget händer. Ta en avgift eller bestäm ett datum då du släpper dagarna.',
        'Ваше время стоит денег, даже если ничего не происходит. Попросите плату или назначьте день, когда отпустите даты.',
      ],
    },
  },
  {
    id: 'P30',
    title: ['The runaway bill', 'Räkningen som sticker i väg', 'Счёт, который убежал'],
    question: [
      'How do you sell usage-based pricing to a buyer who needs a hard spending limit?',
      'Hur säljer du något som kostar mer ju mer det används till en kund som har ett hårt tak?',
      'Как продать услугу «платишь за то, что потратил» клиенту с жёстким пределом?',
    ],
    setup: [
      'You manage ad spend. A buyer asks for a monthly maximum and you need to check the platform controls.',
      'Du sköter annonser åt kunder. Kunden vill ha ett högsta belopp per månad, och du måste kolla om plattformen klarar det.',
      'Вы ведёте рекламу. Клиент просит предел на месяц, а вам надо проверить, умеет ли так площадка.',
    ],
    opening: [
      'If one video goes viral, can you promise my bill won’t go over $500?',
      'Om en video blir viral, kan du lova att min räkning inte går över 500 dollar?',
      'Если ролик вдруг выстрелит, обещаете, что счёт не превысит 500 долларов?',
    ],
    reply: [
      'At $500, would you want the ads to stop even if they’re bringing in orders?',
      'Vill ni att annonserna stannar vid 500 dollar även om de ger beställningar?',
      'Остановить рекламу на 500 долларах, даже если она приносит заказы?',
    ],
    reveal: [
      'We’d rather pause the ads than explain an overspend.',
      'Vi pausar hellre annonserna än förklarar varför vi gjort av med för mycket.',
      'Лучше поставить рекламу на паузу, чем объяснять перерасход.',
    ],
    followUp: [
      'Let me verify whether spending can actually stop at $500. If it can’t, we’ll look at a fixed prepaid package.',
      'Jag ska kolla att det verkligen går att stoppa vid 500 dollar. Går det inte tittar vi på ett paket med fast pris som ni betalar i förväg.',
      'Проверю, можно ли правда остановиться на 500 долларах. Если нельзя, посмотрим пакет с твёрдой ценой и оплатой вперёд.',
    ],
    avoid: [
      'I’ll email you at $450. That should keep you under.',
      'Jag mejlar dig vid 450 dollar. Då borde det hålla sig under.',
      'Напишу вам, когда будет 450 долларов. Должны уложиться.',
    ],
    why: [
      'An alert still leaves a decision and a delay. Confirm what must happen at the limit and whether it can be enforced.',
      'En varning stoppar inget. Någon måste ändå hinna läsa den och bestämma sig. Kolla vad som ska hända vid gränsen och om det verkligen går att stoppa.',
      'Предупреждение ничего не останавливает: его ещё надо прочитать и что-то решить. Узнайте, что должно случиться на пределе и можно ли это сделать.',
    ],
    answer: [
      'Verify a working cap and restart rules or offer a prepaid alternative with a firm limit.',
      'Kolla att taket fungerar och hur annonserna startas igen, eller erbjud ett förbetalt paket med en fast gräns.',
      'Проверьте, что предел работает и как запустить рекламу снова. Или предложите пакет с оплатой вперёд и твёрдым пределом.',
    ],
  },
  {
    id: 'P31',
    title: ['Exclusive in town', 'Ensam i stan', 'Единственный в городе'],
    question: [
      'How do you respond when one shop wants exclusive rights to your product?',
      'Vad svarar du när en butik vill vara den enda som får sälja din produkt?',
      'Что ответить, если магазин хочет продавать ваш товар один на весь город?',
    ],
    setup: [
      'You roast coffee and sell through several channels in the same town.',
      'Du rostar kaffe och säljer på flera olika ställen i samma stad.',
      'Вы обжариваете кофе и продаёте его в одном городе в разных местах.',
    ],
    opening: [
      'We’ll stock your coffee if nobody else in town can sell it.',
      'Vi tar in ert kaffe om ingen annan i stan får sälja det.',
      'Возьмём ваш кофе, если в городе его больше никто не будет продавать.',
    ],
    reply: [
      'Which sales would actually hurt your launch?',
      'Vilken försäljning skulle egentligen störa er när ni börjar?',
      'А чьи продажи правда помешают вам на старте?',
    ],
    reveal: [
      'It’s the café across the street I’m worried about. Supermarket sales don’t bother me.',
      'Det är kaféet tvärs över gatan jag oroar mig för. Mataffärerna gör mig inget.',
      'Меня беспокоит кафе напротив. Супермаркеты не мешают.',
    ],
    followUp: [
      'Would one café-only blend for three months work if we agree a minimum monthly order?',
      'Vad sägs om en egen blandning som inget annat kafé får i tre månader, om vi bestämmer en minsta beställning per månad?',
      'Давайте сделаем смесь, которой три месяца не будет ни в одном другом кафе, а вы пообещаете брать не меньше определённого количества в месяц?',
    ],
    avoid: [
      'Of course. The whole town is yours.',
      'Självklart. Hela stan är din.',
      'Конечно. Весь город ваш.',
    ],
    why: [
      'Narrow exclusivity to the competition the buyer actually fears. Broad promises can quietly close valuable channels.',
      'Lova bara bort det kunden faktiskt är rädd för. Stora löften kan stänga dörrar som du tjänar pengar på.',
      'Обещайте только то, чего клиент на самом деле опасается. Большие обещания закрывают места, где вы зарабатываете.',
    ],
    answer: [
      'Set the product, area, duration and minimum purchase for a limited exclusive.',
      'Bestäm vilken produkt det gäller, var, hur länge och hur mycket de minst ska köpa.',
      'Решите, какой это товар, где, на какой срок и сколько клиент точно купит.',
    ],
    game: {
      warning: [
        'Did you just give away the whole town?',
        'Gav du bort hela stan nu?',
        'Вы отдали целый город?',
      ],
      lesson: [
        'Ask what she’s really afraid of. Then promise only that, and only for a while.',
        'Fråga vad hon egentligen är rädd för. Lova bara det, och bara en tid.',
        'Спросите, чего она на самом деле боится. Обещайте только это и только на время.',
      ],
    },
  },
  {
    id: 'P32',
    title: ['The price promise', 'Alltid lägsta priset', 'Всегда лучшая цена'],
    question: [
      'What do you say when a buyer wants every future customer’s best price?',
      'Vad säger du när kunden vill ha det bästa priset som någon framtida kund får?',
      'Что ответить, если клиент требует самую низкую цену из всех, что вы дадите другим?',
    ],
    setup: [
      'Your order sizes and delivery costs vary considerably between customers.',
      'Dina kunder beställer olika mycket, och det kostar olika mycket att leverera till dem.',
      'Ваши клиенты заказывают разное количество, и доставка каждому стоит по-разному.',
    ],
    opening: [
      'If you ever sell for less, I want my price cut too.',
      'Om ni någonsin säljer billigare vill jag också få sänkt pris.',
      'Если вы когда-нибудь продадите дешевле, снизьте цену и мне.',
    ],
    reply: [
      'What do you need to show when you compare our rate with another order?',
      'Vad behöver du kunna visa när du jämför vårt pris med en annan beställning?',
      'Что вам нужно показать, когда вы сравниваете нашу цену с чужим заказом?',
    ],
    reveal: [
      'Our board compares rates once a year. I need to explain any gap.',
      'Vår styrelse jämför priser en gång om året. Jag måste kunna förklara skillnader.',
      'Наш совет директоров раз в год сравнивает цены. Мне надо объяснить, откуда разница.',
    ],
    followUp: [
      'Would an annual summary comparing orders with the same volume, delivery and payment terms give your board what it needs?',
      'Skulle det räcka för styrelsen med en översikt en gång om året som jämför beställningar med samma mängd, leverans och betalning?',
      'Подойдёт совету сводка раз в год, где мы сравним заказы с одинаковым количеством, доставкой и оплатой?',
    ],
    avoid: [
      'You’ll always have our lowest price, whatever the order.',
      'Du får alltid vårt lägsta pris, vad de andra än beställer.',
      'У вас всегда будет самая низкая цена, что бы ни заказали другие.',
    ],
    why: [
      'Make comparisons meaningful. A bulk pickup order and a small delivered order have different costs.',
      'Jämför bara sådant som är lika. En stor beställning som kunden hämtar själv kostar inte lika mycket som en liten som du kör ut.',
      'Сравнивайте похожее с похожим. Большой заказ, который забирают сами, и маленький с доставкой стоят по-разному.',
    ],
    answer: [
      'Define comparable terms and a review process without disclosing other customers’ deals.',
      'Bestäm vad som får jämföras och hur ni går igenom det, utan att berätta om andra kunders avtal.',
      'Решите, что с чем сравнивать и как это проверять, не раскрывая чужих договоров.',
    ],
    game: {
      warning: [
        'That’s a promise about every future deal',
        'Då lovar du något om alla kommande affärer',
        'Это обещание про все будущие сделки',
      ],
      lesson: [
        'Don’t promise the lowest price forever. Offer to compare orders that are really alike.',
        'Lova inte lägsta pris för alltid. Föreslå att ni jämför beställningar som verkligen är lika.',
        'Не обещайте самую низкую цену навсегда. Предложите сравнивать только похожие заказы.',
      ],
    },
  },
  {
    id: 'P33',
    title: ['Who owns the recipe?', 'Vem äger receptet?', 'Чей это рецепт?'],
    question: [
      'What do you say when the customer wants to own everything you use to make their product?',
      'Vad säger du när kunden vill äga allt du använder för att göra deras produkt?',
      'Что ответить, если клиент хочет владеть всем, чем вы пользуетесь для его заказа?',
    ],
    setup: [
      'You develop scents using a method shared across several product lines.',
      'Du tar fram dofter med en metod som du använder till flera produkter.',
      'Вы создаёте ароматы. Один и тот же способ работает у вас для нескольких товаров.',
    ],
    opening: [
      'We’re paying for the new scent. We want the formula and your entire production method.',
      'Det är vi som betalar för den nya doften. Vi vill ha receptet och hela er metod.',
      'Мы платим за новый аромат. Нам нужны рецепт и весь ваш способ производства.',
    ],
    reply: [
      'What would owning the production method let you do that owning the scent alone wouldn’t?',
      'Vad skulle ni kunna göra om ni ägde metoden som ni inte kan om ni bara äger doften?',
      'Что вам даст владение способом, чего не даст сам аромат?',
    ],
    reveal: [
      'If you stop supplying us, we need another factory to be able to make it.',
      'Om ni slutar leverera måste en annan fabrik kunna göra den.',
      'Если вы перестанете поставлять, его должна суметь сделать другая фабрика.',
    ],
    followUp: [
      'Could we bring both teams together to define when a backup can take over and which instructions it would need?',
      'Kan vi samla båda teamen och bestämma när en reservfabrik får ta över och vilka instruktioner den behöver?',
      'Давайте соберём обе команды и решим, когда подключается запасная фабрика и какие инструкции ей нужны?',
    ],
    avoid: [
      'Sure, you can have all our methods once the invoice clears.',
      'Visst, ni får alla våra metoder när räkningen är betald.',
      'Конечно, забирайте все наши секреты, как только придёт оплата.',
    ],
    why: [
      'Find out whether the buyer needs continuity, exclusivity or ownership. Each calls for a different arrangement.',
      'Ta reda på om kunden vill vara säker på att få varor, vara ensam om doften eller äga den. Det är tre olika avtal.',
      'Узнайте, что нужно клиенту: чтобы товар не пропал, чтобы его не было у других или чтобы он принадлежал ему. Это три разных договора.',
    ],
    answer: [
      'Identify the custom work, existing methods and backup rights for both sides to review.',
      'Skriv ner vad som är nytt för kunden, vad du hade sedan tidigare och när en reserv får ta över. Låt båda sidor läsa igenom det.',
      'Запишите, что сделано для клиента, что было у вас и раньше и когда можно подключить запасную фабрику. Пусть обе стороны это проверят.',
    ],
  },
  {
    id: 'P34',
    title: ['The surprise endorsement', 'Sponsor utan att veta om det', 'Спонсор поневоле'],
    question: [
      'What do you say when a buyer calls you a sponsor after one small order?',
      'Vad säger du när kunden kallar dig sponsor efter en enda liten beställning?',
      'Что ответить, если после одного маленького заказа вас уже называют спонсором?',
    ],
    setup: [
      'You run Oak Street Cycles and supplied bikes to a local team. There is no sponsorship agreement.',
      'Du driver Oak Street Cycles och har sålt cyklar till ett lokalt lag. Ni har inget sponsoravtal.',
      'У вас магазин Oak Street Cycles, и местная команда купила у вас велосипеды. О спонсорстве вы не договаривались.',
    ],
    opening: [
      'We’ve ordered two bikes. Can we call you our official race sponsor tomorrow?',
      'Vi har beställt två cyklar. Kan vi kalla er loppets officiella sponsor i morgon?',
      'Мы заказали два велосипеда. Можно завтра назвать вас официальным спонсором гонки?',
    ],
    reply: [
      'We haven’t agreed to sponsor the race. Where will the announcement appear, and what do you need it to say?',
      'Vi har inte kommit överens om att sponsra loppet. Var ska det stå, och vad behöver ni säga?',
      'Мы не договаривались быть спонсором гонки. Где это будет написано и что вам нужно сказать?',
    ],
    reveal: [
      'The poster goes to print tonight. All I need is a credible line about the equipment.',
      'Affischen ska tryckas i kväll. Jag behöver bara en trovärdig rad om cyklarna.',
      'Афиша уходит в печать сегодня вечером. Нужна всего одна честная строчка о велосипедах.',
    ],
    followUp: [
      'How about ‘Our riders bought their race bikes from Oak Street Cycles’? I’ll check the wording with our team now.',
      'Vad sägs om ’Våra cyklister köpte sina tävlingscyklar hos Oak Street Cycles’? Jag stämmer av texten med vårt team nu.',
      'Как вам: „Наши гонщики купили велосипеды в Oak Street Cycles“? Сейчас сверю текст с командой.',
    ],
    avoid: [
      'Call us whatever you like. Publicity is publicity.',
      'Kalla oss vad ni vill. All reklam är bra reklam.',
      'Называйте как хотите. Реклама есть реклама.',
    ],
    why: [
      'Help the buyer describe the real relationship accurately. An endorsement carries a separate commitment.',
      'Hjälp kunden att berätta precis som det är. Att vara sponsor är ett helt eget löfte.',
      'Помогите клиенту написать всё как есть. Стать спонсором — это отдельное обещание.',
    ],
    answer: [
      'Agree on accurate wording and keep sponsorship subject to separate approval.',
      'Kom överens om en text som stämmer. Om ni ska bli sponsor får ni bestämma det för sig.',
      'Договоритесь о честной фразе. А о спонсорстве решайте отдельно.',
    ],
  },
  {
    id: 'P35',
    title: ['The architect they came for', 'Arkitekten de kom för', 'Нам нужна именно она'],
    question: [
      'How do you respond when a buyer insists the person who pitched must do all the work?',
      'Vad svarar du när kunden kräver att den som höll presentationen ska göra allt jobb?',
      'Что ответить, если клиент требует, чтобы всю работу делал тот, кто выступал на презентации?',
    ],
    setup: [
      'Your lead architect presented the concept. A project architect would handle weekly meetings.',
      'Er chefsarkitekt visade upp idén. En annan arkitekt skulle ta mötena varje vecka.',
      'Идею представила ваш главный архитектор. На еженедельные встречи должен ходить другой архитектор.',
    ],
    opening: [
      'We chose you for your lead architect. We want her in every meeting.',
      'Vi valde er för er chefsarkitekt. Vi vill ha henne på varje möte.',
      'Мы выбрали вас из-за главного архитектора. Она нужна нам на каждой встрече.',
    ],
    reply: [
      'Which decisions do you need her to make personally? I can show you who would handle the rest.',
      'Vilka beslut behöver ni att hon tar själv? Jag kan visa vem som tar resten.',
      'Какие решения она должна принимать лично? Покажу, кто займётся остальным.',
    ],
    reveal: [
      'Our last design fell apart when junior staff changed details without review.',
      'Vårt förra bygge spårade ur när nyare medarbetare ändrade detaljer utan att någon kollade.',
      'Наш прошлый проект развалился, когда новички меняли детали, а их никто не проверял.',
    ],
    followUp: [
      'Could we name her as the reviewer at concept, drawings and final changes, and confirm those dates with her?',
      'Kan vi skriva att hon granskar idén, ritningarna och de sista ändringarna, och stämma av de datumen med henne?',
      'Давайте запишем, что она проверяет идею, чертежи и последние правки, и согласуем с ней даты?',
    ],
    avoid: [
      'She’ll be involved throughout. You don’t need to worry about the details.',
      'Hon är med hela vägen. Ni behöver inte tänka på detaljerna.',
      'Она будет с вами всё время. О деталях не беспокойтесь.',
    ],
    why: [
      'Turn a request for constant presence into explicit accountability at the decisions that matter.',
      'Hon behöver inte vara med jämt. Det viktiga är att det är tydligt vem som ansvarar för de stora besluten.',
      'Ей не нужно быть везде. Важно, чтобы было ясно, кто отвечает за главные решения.',
    ],
    answer: [
      'Name the project lead, review points and substitution process the team can actually honour.',
      'Skriv ner vem som leder projektet, när hon granskar och vem som hoppar in om hon inte kan. Lova bara det ni klarar.',
      'Запишите, кто ведёт проект, что и когда она проверяет и кто её заменит. Обещайте только то, что сможете выполнить.',
    ],
    game: {
      warning: [
        'Can she really be at every meeting?',
        'Kan hon verkligen vara med på varje möte?',
        'Она правда сможет быть на каждой встрече?',
      ],
      lesson: [
        'Promise the moments that matter, not every minute. Then keep the promise.',
        'Lova de viktiga stunderna, inte varje minut. Och håll det du lovar.',
        'Обещайте главные моменты, а не каждую минуту. И сдержите слово.',
      ],
    },
  },
  {
    id: 'P36',
    title: ['Off the record', 'Mellan oss', 'Только между нами'],
    question: [
      'What do you say when a prospect asks for another customer’s private figures?',
      'Vad säger du när en kund frågar om en annan kunds hemliga siffror?',
      'Что ответить, если клиент спрашивает о закрытых цифрах другого клиента?',
    ],
    setup: [
      'You ran a campaign for a neighbouring shop. Its figures are private.',
      'Du gjorde en kampanj åt butiken bredvid. Deras siffror är privata.',
      'Вы делали рекламу для соседнего магазина. Его цифры — тайна.',
    ],
    opening: [
      'Between us, how much did the shop next door sell last month after your campaign?',
      'Mellan oss, hur mycket sålde butiken bredvid förra månaden efter er kampanj?',
      'Между нами, сколько продал соседний магазин за прошлый месяц после вашей рекламы?',
    ],
    reply: [
      'I keep their figures private, just as I would yours. What decision would their numbers help you make?',
      'Jag håller deras siffror för mig själv, precis som jag skulle göra med dina. Vad skulle de hjälpa dig att bestämma?',
      'Их цифры я никому не говорю, и ваши тоже не скажу. Что они помогли бы вам решить?',
    ],
    reveal: [
      'I want to know whether a shop this small can break even on the campaign.',
      'Jag vill veta om en så här liten butik kan gå jämnt ut på kampanjen.',
      'Хочу понять, окупится ли реклама у такого маленького магазина.',
    ],
    followUp: [
      'What do you earn after costs on a typical sale? We can work out how many extra sales would cover the campaign.',
      'Vad tjänar du på ett vanligt köp när allt är betalt? Då kan vi räkna ut hur många fler köp som täcker kampanjen.',
      'Сколько вам остаётся с обычной покупки после всех расходов? Посчитаем, сколько ещё продаж окупят рекламу.',
    ],
    avoid: [
      'I can tell you roughly if you promise to keep it between us.',
      'Jag kan säga ungefär om du lovar att det stannar mellan oss.',
      'Могу сказать примерно, если это останется между нами.',
    ],
    why: [
      'Answer the business question without leaking identifiable information about another customer.',
      'Svara på det kunden egentligen undrar, utan att avslöja något om en annan kund.',
      'Ответьте на то, что клиента правда волнует, и не выдавайте чужих секретов.',
    ],
    answer: [
      'Build a break-even estimate from the prospect’s own figures or use an approved public example.',
      'Räkna ut när kampanjen går jämnt ut med kundens egna siffror, eller visa ett exempel som ni får berätta om.',
      'Посчитайте, когда реклама окупится, по цифрам самого клиента. Или покажите пример, о котором можно рассказывать.',
    ],
  },
  {
    id: 'P37',
    title: ['The uncomfortable reference', 'Den jobbiga referensen', 'Неудобный отзыв'],
    question: [
      'How do you answer when a prospect asks to speak to someone who stopped buying?',
      'Vad svarar du när kunden vill prata med någon som har slutat köpa av dig?',
      'Что ответить, если клиент хочет поговорить с тем, кто от вас ушёл?',
    ],
    setup: [
      'You’re discussing references with a buyer who would store business records in your product.',
      'Kunden vill höra vad andra tycker om er. De ska spara viktiga papper i ert program.',
      'Клиент хочет узнать о вас от других. Он будет хранить в вашей программе важные документы.',
    ],
    opening: [
      'Your happy customers sound great. Can I speak to one who left?',
      'Era nöjda kunder låter jättebra. Kan jag få prata med någon som har slutat?',
      'Довольные клиенты — это прекрасно. А можно поговорить с тем, кто ушёл?',
    ],
    reply: [
      'I can ask a former customer if they’d be willing to talk. What would you most want to ask them?',
      'Jag kan fråga en tidigare kund om de vill prata. Vad vill du helst fråga om?',
      'Могу спросить бывшего клиента, согласится ли он поговорить. Что вы хотите узнать в первую очередь?',
    ],
    reveal: [
      'We need to know what getting our records back looks like if we leave.',
      'Vi måste veta hur det går till att få tillbaka våra papper om vi slutar.',
      'Нам важно понять, как мы заберём свои документы, если уйдём.',
    ],
    followUp: [
      'Let’s export a sample account together and check whether your team can open the files elsewhere.',
      'Vi hämtar ut allt från ett testkonto tillsammans, så ser ni om ert team kan öppna filerna någon annanstans.',
      'Давайте вместе выгрузим пробный аккаунт и проверим, откроет ли ваша команда эти файлы в другой программе.',
    ],
    avoid: [
      'Here’s the mobile number of someone who cancelled last week.',
      'Här är mobilnumret till någon som sa upp sig förra veckan.',
      'Вот мобильный человека, который ушёл от нас на прошлой неделе.',
    ],
    why: [
      'Respect the former customer’s choice while giving the buyer a way to investigate the downside.',
      'Låt den tidigare kunden välja själv, och ge kunden ett annat sätt att kolla det som oroar.',
      'Пусть бывший клиент сам решит, говорить ли. А новому дайте другой способ проверить то, что его тревожит.',
    ],
    answer: [
      'Demonstrate the exit process and arrange a conversation only if the former customer opts in.',
      'Visa hur det går till att lämna er, och ordna ett samtal bara om den tidigare kunden säger ja.',
      'Покажите, как от вас уйти, а разговор устраивайте, только если бывший клиент согласен.',
    ],
  },
  {
    id: 'P38',
    title: ['A better number', 'En snyggare siffra', 'Цифра покрасивее'],
    question: [
      'What do you say when your own supporter asks you to exaggerate the results?',
      'Vad säger du när den som hejar på dig ber dig överdriva resultatet?',
      'Что ответить, если ваш же сторонник просит приукрасить результат?',
    ],
    setup: [
      'Your pilot delivered a measured 12% improvement. Your contact is preparing a board presentation.',
      'Ert test gav 12 % bättre resultat, och det är uppmätt. Din kontakt ska visa det för styrelsen.',
      'Проба показала улучшение на 12 %, это измерено. Ваш собеседник готовит доклад совету директоров.',
    ],
    opening: [
      'Can we round the 12% improvement up to 20%? That’s the number the board wants.',
      'Kan vi avrunda 12 % till 20 %? Det är den siffran styrelsen vill se.',
      'Давайте округлим 12 % до 20 %? Совет хочет видеть именно эту цифру.',
    ],
    reply: [
      'We measured 12%, so that’s what I can stand behind. Where does the 20% figure come from?',
      'Vi mätte upp 12 %, så det är den siffran jag kan stå för. Var kommer 20 % ifrån?',
      'Мы намерили 12 %, и за эту цифру я отвечаю. А откуда взялись 20 %?',
    ],
    reveal: [
      'Twenty percent is our target for next year. The board wants a plan to get there.',
      'Tjugo procent är vårt mål för nästa år. Styrelsen vill ha en plan för att nå dit.',
      'Двадцать процентов — наша цель на следующий год. Совету нужен план, как её достичь.',
    ],
    followUp: [
      'Let’s show 12% as measured and 20% as next year’s target. What could we test first to close the gap?',
      'Vi visar 12 % som resultat och 20 % som mål för nästa år. Vad kan vi testa först för att komma närmare?',
      'Покажем 12 % как результат, а 20 % как цель на следующий год. Что попробуем первым, чтобы к ней приблизиться?',
    ],
    avoid: [
      'Put 20% in the headline. We’ll explain the details if anyone asks.',
      'Skriv 20 % i rubriken. Vi förklarar om någon frågar.',
      'Пишите в заголовке 20 %. Спросят — объясним.',
    ],
    why: [
      'Protect your supporter’s credibility by separating a measured result from an ambition.',
      'Se till att folk kan lita på din kontakt. Håll isär det ni har mätt och det ni hoppas på.',
      'Берегите доброе имя того, кто за вас. Отделяйте то, что измерили, от того, на что надеетесь.',
    ],
    answer: [
      'Keep the observed result intact and identify one testable step toward the target.',
      'Låt den uppmätta siffran vara som den är, och hitta en sak att testa på vägen mot målet.',
      'Измеренную цифру не трогайте и найдите один шаг к цели, который можно проверить.',
    ],
  },
  {
    id: 'P39',
    title: ['The inconvenient finding', 'Felet som bara du har sett', 'Неприятная находка'],
    question: [
      'What do you do when you discover a problem the buyer hasn’t noticed yet?',
      'Vad gör du när du hittar ett fel som kunden inte har sett än?',
      'Что делать, если вы нашли проблему, а клиент её ещё не заметил?',
    ],
    setup: [
      'You print labels. You’ve just seen ink run on two wet samples. The buyer has only seen the dry ones.',
      'Du trycker etiketter. Du har precis sett färgen rinna på två blöta prov. Kunden har bara sett de torra.',
      'Вы печатаете этикетки. Только что на двух мокрых образцах потекла краска. Клиент видел только сухие.',
    ],
    opening: [
      'The samples look perfect. Can we approve the whole print run now?',
      'Proverna ser perfekta ut. Kan vi godkänna hela tryckningen nu?',
      'Образцы идеальные. Можно запускать весь тираж?',
    ],
    reply: [
      'Before you approve, there’s something you should see. The ink ran on two wet samples. Where will the labels be used?',
      'Innan ni godkänner måste jag visa en sak. Färgen rann på två blöta prov. Var ska etiketterna användas?',
      'Прежде чем запускать, посмотрите. На двух мокрых образцах потекла краска. Где будут использовать этикетки?',
    ],
    reveal: [
      'The launch is outdoors. We’d trade a day’s delay for labels that survive the rain.',
      'Vi har premiär utomhus. Vi väntar hellre en dag och får etiketter som tål regn.',
      'Праздник запуска будет на улице. Лучше подождём день, но пусть этикетки выдержат дождь.',
    ],
    followUp: [
      'I’ll hold the run. Can we test a different finish overnight and look at the wet samples together tomorrow?',
      'Jag stoppar tryckningen. Kan vi testa en annan yta i natt och titta på de blöta proven tillsammans i morgon?',
      'Останавливаю печать. Проверим за ночь другое покрытие, а завтра вместе посмотрим на мокрые образцы?',
    ],
    avoid: [
      'Let’s sign while everyone’s happy. We can sort out the ink later.',
      'Vi skriver på medan alla är glada. Färgen kan vi lösa sen.',
      'Давайте подпишем, пока все довольны. С краской разберёмся потом.',
    ],
    why: [
      'Disclose a material limitation while the buyer can still change course. Here the seller holds the missing information.',
      'Berätta om felet medan kunden fortfarande kan ändra sig. Här är det bara du som vet.',
      'Скажите о проблеме, пока клиент ещё может передумать. Сейчас о ней знаете только вы.',
    ],
    answer: [
      'Show the failed samples and agree on a wet test or another finish before approval.',
      'Visa proverna som inte höll och kom överens om ett nytt test med vatten eller en annan yta innan de godkänner.',
      'Покажите испорченные образцы и до запуска договоритесь проверить их водой или взять другое покрытие.',
    ],
    game: {
      warning: [
        'She hasn’t seen the wet ones',
        'Hon har inte sett de blöta',
        'Мокрых она ещё не видела',
      ],
      lesson: [
        'Bad news gets worse the longer you wait. Tell her early, and bring a plan.',
        'Dåliga nyheter blir värre ju längre du väntar. Berätta tidigt och ha en plan med dig.',
        'Чем дольше тянуть, тем хуже плохая новость. Скажите сразу и предложите план.',
      ],
    },
  },
  {
    id: 'P40',
    title: ['The review bargain', 'Byta bort en recension', 'Отзыв в обмен на номер'],
    question: [
      'What do you say when someone offers to delete a bad review in exchange for an upgrade?',
      'Vad säger du när någon vill ta bort en dålig recension i utbyte mot ett bättre rum?',
      'Что ответить, если за номер получше вам обещают удалить плохой отзыв?',
    ],
    setup: [
      'You manage a hotel. A guest posted a review about noise by the lift.',
      'Du är chef på ett hotell. En gäst har skrivit en recension om oljud från hissen.',
      'Вы управляете отелем. Гость написал отзыв о шуме у лифта.',
    ],
    opening: [
      'Give me the premium room and I’ll take down my review.',
      'Ge mig det finaste rummet, så tar jag bort min recension.',
      'Дайте мне лучший номер, и я уберу отзыв.',
    ],
    reply: [
      'I’m sorry about the noise. What would help tonight? Your review is entirely up to you.',
      'Jag är ledsen för oljudet. Vad skulle hjälpa i kväll? Din recension bestämmer du helt själv över.',
      'Простите за шум. Что поможет вам сегодня ночью? А отзыв — полностью ваше дело.',
    ],
    reveal: [
      'The lift kept me awake. I’d be happy with a quiet room on the same floor.',
      'Hissen höll mig vaken. Jag är nöjd med ett tyst rum på samma våning.',
      'Лифт не давал мне спать. Мне хватит тихого номера на том же этаже.',
    ],
    followUp: [
      'Let me check for a room away from the lift on this floor. Would you like to see it before moving?',
      'Jag kollar om det finns ett rum längre från hissen på den här våningen. Vill du se det innan du flyttar?',
      'Поищу на этом этаже номер подальше от лифта. Хотите посмотреть его до переезда?',
    ],
    avoid: [
      'Delete it first, then I’ll see what rooms are free.',
      'Ta bort den först, så ser jag sen vilka rum som är lediga.',
      'Сначала удалите, а потом посмотрю, что свободно.',
    ],
    why: [
      'Resolve the service problem on its merits and leave the customer free to describe their experience.',
      'Lös problemet för att det är rätt, och låt gästen skriva vad den vill.',
      'Решите проблему, потому что так правильно. А гость пусть пишет то, что думает.',
    ],
    answer: [
      'Offer a fair remedy without making it conditional on a review change.',
      'Erbjud en rimlig lösning utan att kräva att recensionen ändras.',
      'Предложите честное решение и не просите за него менять отзыв.',
    ],
  },
  {
    id: 'P41',
    title: ['Your mistake on the quote', 'Ditt fel i offerten', 'Ошибка в вашем расчёте'],
    question: [
      'How do you correct a quote that accidentally left out a major cost?',
      'Hur rättar du en offert där du råkade glömma en stor kostnad?',
      'Как исправить расчёт, в котором вы забыли большую статью расходов?',
    ],
    setup: [
      'You just discovered you omitted freight from a quote your reseller has already passed on.',
      'Du har precis upptäckt att frakten saknas i en offert. Din återförsäljare har redan skickat den vidare.',
      'Вы только что заметили, что забыли в расчёте доставку. А ваш партнёр уже отправил его дальше.',
    ],
    opening: [
      'I’ve already shown your price to my client. You can’t add freight now.',
      'Jag har redan visat ert pris för min kund. Du kan inte lägga på frakt nu.',
      'Клиент уже видел вашу цену. Нельзя теперь добавить доставку.',
    ],
    reply: [
      'I left freight off the quote. That was my mistake. Can we check what you’ve committed to before I bring you options?',
      'Jag glömde frakten i offerten. Det var mitt fel. Kan vi kolla vad du har lovat innan jag kommer med förslag?',
      'В расчёте нет доставки. Это моя ошибка. Давайте посмотрим, что вы уже пообещали, а потом я предложу варианты?',
    ],
    reveal: [
      'I haven’t signed with them yet, but I need a credible explanation by noon.',
      'Jag har inte skrivit på med dem än, men jag behöver en bra förklaring före tolv.',
      'Мы с ними ещё не подписали, но к полудню мне нужно внятное объяснение.',
    ],
    followUp: [
      'I’ll call by eleven with what we can cover and a corrected breakdown you can share before noon.',
      'Jag ringer senast elva och berättar vad vi kan stå för. Du får också en rättad lista som du kan visa före tolv.',
      'Позвоню до одиннадцати: скажу, что мы возьмём на себя, и пришлю исправленный расчёт. До полудня успеете его показать.',
    ],
    avoid: [
      'You should’ve realised that price couldn’t include shipping.',
      'Du borde ha fattat att frakten inte kunde ingå i det priset.',
      'Могли бы и сами догадаться, что за такую цену доставки не бывает.',
    ],
    why: [
      'Own the error promptly and check how far the buyer relied on it. Review existing commitments before proposing changes.',
      'Säg snabbt att felet är ditt, och kolla vad kunden redan har lovat andra. Titta på det innan du föreslår ändringar.',
      'Сразу признайте ошибку и узнайте, что клиент уже успел пообещать другим. Только потом предлагайте изменения.',
    ],
    answer: [
      'Agree when the buyer will receive an approved remedy and an explanation they can share.',
      'Bestäm när kunden får en lösning som är godkänd hos er och en förklaring att visa vidare.',
      'Договоритесь, когда клиент получит решение, одобренное у вас, и объяснение, которое можно показать.',
    ],
    game: {
      warning: [
        'She still doesn’t know about the freight',
        'Hon vet fortfarande inte om frakten',
        'Она ещё не знает про доставку',
      ],
      lesson: [
        'Say “my mistake” early. Then there’s still time to fix it together.',
        'Säg ”mitt fel” tidigt. Då hinner ni lösa det tillsammans.',
        'Скажите «моя ошибка» сразу. Тогда ещё есть время всё исправить вместе.',
      ],
    },
  },
  {
    id: 'P42',
    title: ['The promise you inherited', 'Löftet du fick ärva', 'Чужое обещание'],
    question: [
      'What do you do when a buyer says your former colleague promised something extra?',
      'Vad gör du när kunden säger att din tidigare kollega lovade något extra?',
      'Что делать, если клиент говорит, что ваш бывший коллега пообещал лишнее?',
    ],
    setup: [
      'You took over an account. The file says weekday support, and your old colleague has left.',
      'Du har tagit över en kund. I pappren står det hjälp på vardagar, och din gamla kollega har slutat.',
      'Вам передали клиента. По документам помощь только в будни, а прежний коллега ушёл.',
    ],
    opening: [
      'Your old rep promised weekend support for the whole year. Ask anyone.',
      'Er förra säljare lovade hjälp på helgerna hela året. Fråga vem som helst.',
      'Ваш прежний менеджер обещал помощь по выходным весь год. Спросите кого угодно.',
    ],
    reply: [
      'Do you have anything we can check together? While I look into it, which weekend do you need help with first?',
      'Har ni något vi kan titta på tillsammans? Vilken helg behöver ni hjälp först, medan jag tar reda på mer?',
      'Есть что-нибудь, что мы можем посмотреть вместе? Пока я разбираюсь, в какие выходные помощь нужна раньше всего?',
    ],
    reveal: [
      'I have a message saying they’d cover our launch weekend. I thought that meant every weekend.',
      'Jag har ett meddelande där det står att ni hjälper till på vår premiärhelg. Jag trodde att det gällde alla helger.',
      'У меня есть сообщение, что вы поможете в выходные, когда мы открываемся. Мне казалось, это про все выходные.',
    ],
    followUp: [
      'Let’s confirm launch cover now. I’ll check the rest of the correspondence and come back tomorrow about the year.',
      'Då bestämmer vi premiärhelgen nu. Jag går igenom resten av meddelandena och hör av mig i morgon om resten av året.',
      'Давайте сейчас закрепим выходные открытия. Остальную переписку я проверю и завтра вернусь с ответом про весь год.',
    ],
    avoid: [
      'That rep has left. Anything they said went with them.',
      'Den säljaren har slutat. Då gäller inget av det som sades.',
      'Тот менеджер ушёл. И все его обещания ушли вместе с ним.',
    ],
    why: [
      'Take the claim seriously. Reconstruct the promise and address the immediate service need separately.',
      'Ta det kunden säger på allvar. Ta reda på vad som lovades, och lös det som är bråttom för sig.',
      'Отнеситесь к этим словам серьёзно. Выясните, что было обещано, а срочное решите отдельно.',
    ],
    answer: [
      'Verify what was promised, handle the urgent date and confirm future coverage in writing.',
      'Kolla vad som lovades, fixa det datum som är bråttom och skriv ner vad som gäller framöver.',
      'Проверьте, что обещали, помогите в срочный день и запишите, что будет дальше.',
    ],
  },
  {
    id: 'P43',
    title: ['Their delay, your deadline', 'De är sena, du ska hinna', 'Они опоздали, а успеть вам'],
    question: [
      'What do you say when the customer misses a deadline but expects yours to stay fixed?',
      'Vad säger du när kunden missar sin tid men räknar med att du håller din?',
      'Что ответить, если клиент сорвал свой срок, а от вас ждёт точности?',
    ],
    setup: [
      'You’re printing materials for a conference. The customer has just sent the final artwork.',
      'Du trycker material till en konferens. Kunden har precis skickat de färdiga bilderna.',
      'Вы печатаете материалы для конференции. Клиент только что прислал готовые макеты.',
    ],
    opening: [
      'Yes, the artwork is a week late. The conference still starts on Monday.',
      'Ja, bilderna är en vecka sena. Men konferensen börjar fortfarande på måndag.',
      'Да, макеты опоздали на неделю. Но конференция всё равно начинается в понедельник.',
    ],
    reply: [
      'What has to be in the room when the doors open? Let me check what we can still deliver first.',
      'Vad måste finnas på plats när dörrarna öppnas? Jag kollar vad vi hinner först.',
      'Что должно быть в зале, когда откроются двери? Проверю, что мы успеем первым.',
    ],
    reveal: [
      'Only the banners are needed on Monday. The brochures go into the post next week.',
      'Det är bara banderollerna som behövs på måndag. Broschyrerna ska postas veckan efter.',
      'К понедельнику нужны только баннеры. Брошюры отправим по почте на следующей неделе.',
    ],
    followUp: [
      'I’ll check the banner slot first. Can you approve the final proof today if we move brochures to next week?',
      'Jag kollar tiden för banderollerna först. Kan ni godkänna sista korrekturet i dag om vi tar broschyrerna nästa vecka?',
      'Сначала проверю время для баннеров. Утвердите последний макет сегодня, если брошюры перенесём на следующую неделю?',
    ],
    avoid: [
      'You missed your deadline, so we’ll miss ours.',
      'Ni missade er tid, så vi missar vår.',
      'Вы сорвали свой срок, значит, и мы сорвём свой.',
    ],
    why: [
      'Rebuild the schedule around the buyer’s critical event and confirm feasible trade-offs before committing.',
      'Gör en ny plan utifrån det som måste vara klart till kundens stora dag. Kolla vad ni hinner innan du lovar.',
      'Составьте новый план от главного дня клиента. Сначала проверьте, что успеете, а потом обещайте.',
    ],
    answer: [
      'Agree on a split delivery, revised costs and the final artwork cut-off.',
      'Kom överens om att leverera i två omgångar, vad det kostar nu och när bilderna senast måste vara klara.',
      'Договоритесь о доставке в два приёма, новой цене и последнем сроке для макетов.',
    ],
  },
  {
    id: 'P44',
    title: ['The public blame game', 'Vems fel var det?', 'Кто виноват?'],
    question: [
      'What do you say when a buyer asks you to take the blame for a shared failure?',
      'Vad säger du när någon vill att du tar på dig hela skulden för något ni båda gjorde fel?',
      'Что ответить, если вас просят взять на себя всю вину за общую ошибку?',
    ],
    setup: [
      'You and a distributor owe a client a replacement. Your shipment and the distributor’s approval were both late.',
      'Du och en återförsäljare är skyldiga en kund en ny vara. Din leverans var sen, och deras godkännande också.',
      'Вы с партнёром должны клиенту замену. Опоздали и ваша отправка, и его согласование.',
    ],
    opening: [
      'Tell the client the delay was all on your side. We’ll sort out the details privately.',
      'Säg till kunden att hela förseningen var ert fel. Vi gör upp om resten sen.',
      'Скажите клиенту, что задержка целиком на вас. А между собой потом разберёмся.',
    ],
    reply: [
      'I’ll own our late shipment. Could we give them one timeline and lead with when they’ll have the replacement?',
      'Jag tar på mig att vår leverans var sen. Kan vi visa en gemensam tidslinje och börja med när de får den nya varan?',
      'За нашу позднюю отправку отвечу я. Давайте покажем одну общую хронологию и начнём с того, когда придёт замена?',
    ],
    reveal: [
      'I’m worried we’ll spend the whole meeting arguing over who approved what.',
      'Jag är rädd att hela mötet blir ett bråk om vem som godkände vad.',
      'Боюсь, всю встречу проспорим, кто что утвердил.',
    ],
    followUp: [
      'Let’s open with the replacement date, give both dates in the timeline and name one person for updates.',
      'Vi börjar med när den nya varan kommer, visar båda datumen i tidslinjen och väljer en person som håller kunden uppdaterad.',
      'Начнём с даты замены, покажем в хронологии обе задержки и выберем одного человека, который будет держать клиента в курсе.',
    ],
    avoid: [
      'Fine. We’ll take the blame this time if you remember it at renewal.',
      'Okej. Vi tar på oss skulden den här gången om ni kommer ihåg det när avtalet ska förlängas.',
      'Ладно. В этот раз возьмём вину на себя, а вы вспомните об этом при продлении.',
    ],
    why: [
      'Accept responsibility for your part and give the end customer an accurate recovery plan.',
      'Ta ansvar för din del, och ge kunden en sann bild av hur det ska lösas.',
      'Отвечайте за свою часть и дайте клиенту честный план, как всё исправить.',
    ],
    answer: [
      'Agree on verified facts, a named recovery owner and the next update without a false admission.',
      'Kom överens om vad som faktiskt hände, vem som ser till att det löser sig och när kunden får veta mer. Ta inte på dig fel du inte har gjort.',
      'Договоритесь, что было на самом деле, кто всё исправляет и когда клиент узнает новости. Чужую вину на себя не берите.',
    ],
  },
  {
    id: 'P45',
    title: ['The fix that failed', 'Lagat, igen', 'Починили. Опять'],
    question: [
      'How do you respond when the customer has heard “it’s fixed” twice already?',
      'Vad svarar du när kunden redan har hört ”nu är det lagat” två gånger?',
      'Что ответить, если клиент уже дважды слышал «всё починили»?',
    ],
    setup: [
      'You service a café’s till system. It failed twice after a repair and passed both earlier checks.',
      'Du sköter kassan på ett kafé. Den har slutat fungera två gånger efter lagning, fast den klarade kontrollen båda gångerna.',
      'Вы обслуживаете кассу в кафе. После ремонта она отказала дважды, хотя обе проверки прошла.',
    ],
    opening: [
      'Your engineer says it’s fixed again. Why should I reopen the shop this time?',
      'Er tekniker säger att det är lagat igen. Varför ska jag våga öppna den här gången?',
      'Ваш мастер говорит, что опять всё починил. Почему в этот раз мне стоит открываться?',
    ],
    reply: [
      'What was running when it failed? Let’s recreate that load together before you decide to reopen.',
      'Vad var i gång när den stannade? Vi gör om samma läge tillsammans innan du bestämmer om du ska öppna.',
      'Что работало, когда она отказала? Давайте вместе повторим ту же нагрузку, а потом решите, открываться ли.',
    ],
    reveal: [
      'Both failures happened under a full lunch load. Every test so far was before opening.',
      'Båda gångerna hände det mitt i lunchrusningen. Alla tester har gjorts innan vi öppnade.',
      'Оба раза это случилось в обед, при полном зале. А проверяли всегда до открытия.',
    ],
    followUp: [
      'Could we replay a lunch rush on the test setup and check the backup till before you decide?',
      'Kan vi köra en låtsasrusning på testkassan och kolla reservkassan innan du bestämmer dig?',
      'Давайте устроим на пробной кассе обеденный наплыв и проверим запасную, а потом решите?',
    ],
    avoid: [
      'It’s a different engineer this time. Trust me.',
      'Det är en annan tekniker den här gången. Lita på mig.',
      'В этот раз мастер другой. Поверьте мне.',
    ],
    why: [
      'After a repeated failure, change the verification method and let the buyer observe the result.',
      'Har det gått fel flera gånger måste du testa på ett nytt sätt och låta kunden se resultatet själv.',
      'Если сломалось не в первый раз, проверяйте по-новому и дайте клиенту увидеть результат самому.',
    ],
    answer: [
      'Agree on a realistic test, a pass condition and a fallback if it fails.',
      'Kom överens om ett test som liknar verkligheten, vad som är godkänt och vad ni gör om det går fel.',
      'Договоритесь о проверке, похожей на жизнь, что считать успехом и что делать, если снова не выйдет.',
    ],
    game: {
      warning: [
        'It passed that test last time too',
        'Det testet klarade den förra gången också',
        'Эту проверку она и раньше проходила',
      ],
      lesson: [
        'Ask when it breaks, and test exactly that moment. The same old test proves nothing.',
        'Fråga när det går sönder och testa just det läget. Samma gamla test bevisar ingenting.',
        'Спросите, когда всё ломается, и проверьте именно этот момент. Старая проверка ничего не докажет.',
      ],
    },
  },
  {
    id: 'P46',
    title: ['The honest downgrade', 'Ärligt talat, köp mindre', 'Честно: берите меньше'],
    question: [
      'What do you say when a loyal buyer is paying for far more than they use?',
      'Vad säger du när en trogen kund betalar för mycket mer än den använder?',
      'Что сказать верному клиенту, который платит за то, чем почти не пользуется?',
    ],
    setup: [
      'You run a gym. A corporate customer is reviewing a block of memberships.',
      'Du driver ett gym. Ett företag funderar på om det ska behålla sina gymkort.',
      'У вас спортзал. Компания решает, что делать со своими абонементами.',
    ],
    opening: [
      'We have 80 memberships. Only 23 people showed up last month. Should we cancel?',
      'Vi har 80 kort. Bara 23 personer var där förra månaden. Ska vi säga upp dem?',
      'У нас 80 абонементов. В прошлом месяце пришли всего 23 человека. Может, отказаться?',
    ],
    reply: [
      'Can we split regular members from occasional visitors and compare a smaller plan plus day passes?',
      'Kan vi dela upp dem som kommer ofta och dem som kommer ibland, och jämföra med färre kort plus dagsbiljetter?',
      'Давайте отделим тех, кто ходит постоянно, от тех, кто заглядывает, и сравним: меньше абонементов плюс разовые билеты?',
    ],
    reveal: [
      'We have a core of twenty regulars. Most of the others only come for the quarterly team day.',
      'Vi har ungefär tjugo som alltid kommer. De flesta andra är bara med på vår teamdag en gång i kvartalet.',
      'Постоянно ходят человек двадцать. Остальные в основном бывают только на командном дне раз в квартал.',
    ],
    followUp: [
      'Let’s price twenty regular memberships plus passes for the team days and compare the annual total.',
      'Vi räknar på tjugo vanliga kort plus biljetter till teamdagarna och jämför vad det kostar på ett år.',
      'Посчитаем двадцать абонементов плюс билеты на командные дни и сравним, сколько выйдет за год.',
    ],
    avoid: [
      'You might need all 80 again. I’d renew as usual.',
      'Ni kanske behöver alla 80 igen. Jag hade förlängt som vanligt.',
      'Вдруг вам снова понадобятся все 80. Лучше продлить как обычно.',
    ],
    why: [
      'Match the plan to actual use. A smaller sustainable order may serve both sides better.',
      'Låt avtalet följa hur mycket de faktiskt använder. En mindre beställning som håller kan vara bäst för båda.',
      'Продавайте столько, сколько клиенту правда нужно. Заказ поменьше, но надолго, бывает лучше для обоих.',
    ],
    answer: [
      'Compare total costs for normal and peak months and recommend an appropriate plan, including cancellation if appropriate.',
      'Jämför kostnaden för vanliga månader och månader med mycket folk. Föreslå det som passar, även om det är att säga upp.',
      'Сравните расходы в обычный месяц и в самый людный. Посоветуйте то, что подходит, даже если это отказ.',
    ],
    game: {
      warning: [
        'That’s more than they use',
        'Det är mer än de använder',
        'Это больше, чем им нужно',
      ],
      lesson: [
        'Sell what they’ll really use. A smaller deal that fits can last for years.',
        'Sälj det de verkligen använder. En mindre affär som passar kan hålla i många år.',
        'Продавайте то, чем правда будут пользоваться. Маленькая, но подходящая сделка может жить годами.',
      ],
    },
  },
  {
    id: 'P47',
    title: ['The nationwide rollout', 'Till alla på en gång', 'Сразу во все филиалы'],
    question: [
      'What do you do when head office wants a rollout the local teams oppose?',
      'Vad gör du när huvudkontoret vill köra i gång överallt men de lokala teamen är emot det?',
      'Что делать, если главный офис хочет запустить всё везде, а люди на местах против?',
    ],
    setup: [
      'You tested a new check-in process at a branch with a receptionist. Staffing elsewhere is unclear.',
      'Du har testat ett nytt sätt att checka in på ett kontor med receptionist. Du vet inte hur det är på de andra.',
      'Вы проверили новый порядок регистрации гостей в филиале, где есть администратор. Как с людьми в других филиалах, неясно.',
    ],
    opening: [
      'The pilot worked. Send me a quote for all 40 branches. The managers object, but they’ll use it if I tell them to.',
      'Testet gick bra. Skicka pris för alla 40 kontor. Cheferna där är emot, men de använder det om jag säger till.',
      'Проба удалась. Посчитайте на все 40 филиалов. Директора против, но если я скажу, будут пользоваться.',
    ],
    reply: [
      'Who would do the check-ins at the other branches? Our pilot relied on the receptionist.',
      'Vem skulle ta hand om incheckningen på de andra kontoren? I vårt test var det receptionisten.',
      'А кто будет регистрировать гостей в других филиалах? У нас это делал администратор.',
    ],
    reveal: [
      'The pilot branch has a receptionist. Most branches would have to pull someone off the shop floor.',
      'Kontoret i testet har en receptionist. De flesta andra skulle behöva ta någon från kunderna.',
      'В том филиале есть администратор. В большинстве других придётся забирать человека из зала.',
    ],
    followUp: [
      'Which branch has the least spare time? Let’s count the minutes staff spend away from customers there.',
      'Vilket kontor har minst tid över? Vi räknar hur många minuter personalen försvinner från kunderna där.',
      'В каком филиале меньше всего свободного времени? Посчитаем там, на сколько минут сотрудники уходят от клиентов.',
    ],
    avoid: [
      'Great. I’ll book the full rollout for next month.',
      'Toppen. Jag bokar in alla till nästa månad.',
      'Отлично. Записываю все филиалы на следующий месяц.',
    ],
    why: [
      'Check the local cost of adoption before scaling a successful pilot. A mandate can hide extra work.',
      'Kolla vad det kostar på plats innan ett bra test blir stort. När chefen säger ”gör så här” kan extra jobb gömma sig bakom.',
      'Прежде чем расширять удачную пробу, узнайте, чего она стоит людям на местах. За приказом может прятаться лишняя работа.',
    ],
    answer: [
      'Validate staffing at a representative branch and set a rollout condition with local input.',
      'Testa bemanningen på ett kontor som liknar de flesta, och bestäm med dem som jobbar där vad som måste stämma innan alla börjar.',
      'Проверьте в обычном филиале, хватает ли людей, и вместе с ними решите, при каком условии запускать везде.',
    ],
    game: {
      warning: ['All 40 at once?', 'Alla 40 på en gång?', 'Все 40 сразу?'],
      lesson: [
        'One good test isn’t forty. Try the hardest branch next.',
        'Ett bra test är inte fyrtio. Testa det svåraste kontoret härnäst.',
        'Одна удачная проба — это ещё не сорок. Теперь попробуйте в самом трудном филиале.',
      ],
    },
  },
  {
    id: 'P48',
    title: ['Same rooms, higher bill', 'Samma rum, högre räkning', 'Комнаты те же, счёт больше'],
    question: [
      'How do you explain a price rise when the customer is getting the same service?',
      'Hur förklarar du ett högre pris när kunden får samma sak som förut?',
      'Как объяснить повышение цены, если клиент получает то же самое?',
    ],
    setup: [
      'You run a cleaning service. Evening staffing costs have risen. The contract is up for renewal.',
      'Du driver ett städföretag. Det har blivit dyrare med personal på kvällarna. Avtalet ska förlängas.',
      'У вас клининговая компания. Вечерние смены подорожали. Договор пора продлевать.',
    ],
    opening: [
      'You’re still cleaning the same five rooms. Why is next year’s bill higher?',
      'Ni städar samma fem rum. Varför blir räkningen högre nästa år?',
      'Вы убираете те же пять комнат. Почему в следующем году счёт больше?',
    ],
    reply: [
      'Evening staffing costs have gone up. Are there rooms you’d be comfortable having cleaned less often?',
      'Det har blivit dyrare med personal på kvällarna. Finns det rum som kan städas lite mer sällan?',
      'Подорожали вечерние смены. Есть комнаты, которые можно убирать реже?',
    ],
    reveal: [
      'We don’t need daily cleaning in the two meeting rooms anymore.',
      'Vi behöver inte städning varje dag i de två mötesrummen längre.',
      'Две переговорные больше не нужно убирать каждый день.',
    ],
    followUp: [
      'I’ll price both schedules, with the meeting rooms cleaned daily in one and weekly in the other. Would that help?',
      'Jag räknar på två scheman: ett där mötesrummen städas varje dag och ett där de städas en gång i veckan. Hjälper det?',
      'Посчитаю два графика: в одном переговорные убираем каждый день, в другом раз в неделю. Так будет удобно?',
    ],
    avoid: [
      'Everything costs more. You’re lucky it’s only going up this much.',
      'Allt blir dyrare. Var glad att det inte blev mer.',
      'Всё дорожает. Радуйтесь, что не больше.',
    ],
    why: [
      'Explain the actual cost change plainly and offer a choice the customer can control.',
      'Säg rakt ut vad som har blivit dyrare, och ge kunden ett val som den själv styr över.',
      'Прямо скажите, что подорожало, и дайте выбор, который зависит от самого клиента.',
    ],
    answer: [
      'Give advance notice with a like-for-like comparison and a clearly scoped alternative.',
      'Säg till i god tid, visa priset för samma städning som nu och ge ett tydligt alternativ.',
      'Предупредите заранее, покажите цену за ту же уборку, что сейчас, и предложите понятную замену.',
    ],
  },
  {
    id: 'P49',
    title: ['The customer who wants to leave', 'Kunden som ska byta', 'Клиент уходит'],
    question: [
      'How do you respond when a departing customer asks for help switching to a rival?',
      'Vad svarar du när en kund som lämnar dig vill ha hjälp att byta till en konkurrent?',
      'Что ответить, если клиент уходит и просит помочь ему перейти к конкуренту?',
    ],
    setup: [
      'Your customer has chosen another provider. Your agreed handover includes files and a guide.',
      'Kunden har valt någon annan. Ni har lovat att lämna över filer och en guide.',
      'Клиент выбрал другую компанию. По договору вы передаёте файлы и инструкцию.',
    ],
    opening: [
      'We’ve signed with someone else. Will you help train them before we leave?',
      'Vi har skrivit på med någon annan. Kan ni lära upp dem innan vi slutar?',
      'Мы подписали договор с другими. Обучите их, пока мы не ушли?',
    ],
    reply: [
      'Let’s make sure you get your files and the handover we agreed. What would the new team need beyond that?',
      'Vi ser till att ni får era filer och allt vi har lovat. Vad behöver det nya teamet utöver det?',
      'Вы точно получите свои файлы и всё, о чём мы договорились. Что ещё понадобится новой команде?',
    ],
    reveal: [
      'We can do the training. We mostly need the files explained so nothing gets lost.',
      'Utbildningen kan vi ta själva. Vi behöver mest hjälp att förstå filerna så att inget försvinner.',
      'Обучим мы сами. Главное — объясните файлы, чтобы ничего не потерялось.',
    ],
    followUp: [
      'Let’s walk through the guide with one sample file. If that covers it, you won’t need to buy training.',
      'Vi går igenom guiden med en fil som exempel. Räcker det behöver ni inte köpa någon utbildning.',
      'Давайте пройдём инструкцию на одном файле. Если этого хватит, платить за обучение не придётся.',
    ],
    avoid: [
      'We’ll help with the transfer if you give us one last chance to match their offer.',
      'Vi hjälper till med flytten om vi får en sista chans att matcha deras bud.',
      'Поможем с переходом, если дадите нам последний шанс предложить ту же цену.',
    ],
    why: [
      'Honour the agreed exit support and define any additional work separately. The buyer has already decided.',
      'Gör det ni har lovat och ta extra jobb för sig. Kunden har redan bestämt sig.',
      'Сделайте то, что обещали, а лишнюю работу обсудите отдельно. Клиент уже всё решил.',
    ],
    answer: [
      'Confirm the handover date, included materials and any optional training without obstructing the exit.',
      'Bestäm vilken dag ni lämnar över, vad som ingår och om de vill ha utbildning. Gör det inte svårt att lämna.',
      'Назовите день передачи, что в неё входит и нужно ли обучение. И не мешайте уйти.',
    ],
  },
  {
    id: 'P50',
    title: ['The comeback call', 'Kunden som ringer igen', 'Звонок от бывшего клиента'],
    question: [
      'What do you say when a former customer needs you only until their new supplier recovers?',
      'Vad säger du när en tidigare kund bara behöver dig tills den nya leverantören är på banan igen?',
      'Что ответить, если бывшему клиенту вы нужны, только пока не оправится его новый поставщик?',
    ],
    setup: [
      'You supply laundry services. A former customer has called after a flood at its new supplier.',
      'Du tvättar åt företag. En tidigare kund ringer efter en översvämning hos den nya leverantören.',
      'У вас прачечная для компаний. Бывший клиент звонит: у его нового поставщика потоп.',
    ],
    opening: [
      'Our new laundry supplier’s building flooded. Can you take us back for three weeks at the old rate?',
      'Det är översvämning hos vår nya tvättfirma. Kan ni ta tillbaka oss i tre veckor för det gamla priset?',
      'У нашей новой прачечной затопило здание. Возьмёте нас обратно на три недели по старой цене?',
    ],
    reply: [
      'Which items need emergency cover, and when will you know the normal service is back? I can price a short run around that.',
      'Vad behöver ni akut hjälp med, och när vet ni att allt är som vanligt igen? Jag kan räkna på en kort period.',
      'Что нужно стирать срочно и когда станет ясно, что у них всё наладилось? Посчитаю короткий заказ.',
    ],
    reveal: [
      'We only need towels. The replacement supplier can still handle bedding.',
      'Vi behöver bara handdukar. Den nya firman klarar fortfarande sänglinnet.',
      'Нужны только полотенца. С постельным бельём новая прачечная справляется.',
    ],
    followUp: [
      'How many towels a day? I’ll quote three weeks and include a date to review any extension.',
      'Hur många handdukar om dagen? Jag räknar på tre veckor och sätter ett datum då vi ser om ni behöver mer tid.',
      'Сколько полотенец в день? Посчитаю три недели и назначу день, когда решим, продлевать ли.',
    ],
    avoid: [
      'We’ll rescue you if you sign another full year today.',
      'Vi räddar er om ni skriver på ett helt år i dag.',
      'Спасём вас, если сегодня подпишете договор на целый год.',
    ],
    why: [
      'Treat temporary cover as a separate purchase. The buyer needs a bridge and the seller needs a clear end point.',
      'Se den tillfälliga hjälpen som ett eget köp. Kunden behöver en bro, och du behöver veta var den slutar.',
      'Временная помощь — это отдельная покупка. Клиенту нужен мостик, а вам — знать, где он кончается.',
    ],
    answer: [
      'Agree on the temporary volume, rate, end date and what happens if recovery takes longer.',
      'Bestäm hur mycket, till vilket pris, till vilket datum och vad som händer om det tar längre tid.',
      'Договоритесь о количестве, цене, последнем дне и о том, что делать, если всё затянется.',
    ],
    game: {
      warning: [
        'She needs three weeks, not a year',
        'Hon behöver tre veckor, inte ett år',
        'Ей нужны три недели, а не год',
      ],
      lesson: [
        'Help with the three weeks and set an end date. Don’t use her bad luck to sell a year.',
        'Hjälp till i tre veckor och bestäm ett slutdatum. Utnyttja inte hennes otur för att sälja ett helt år.',
        'Помогите на три недели и назначьте последний день. Не пользуйтесь её бедой, чтобы продать целый год.',
      ],
    },
  },
];
