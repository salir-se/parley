// The words on every card, by side (seller, buyer) and card number. The numbers and effects of
// the same cards are in src/engine/card-table.ts.
// Lines and replies must fit together, also in replays.
import type { Side } from '../../engine';
import { d } from '../../i18n';
import type { Text } from '../../i18n';
import type { BySide } from './common';

/** Lines that depend on the story. dialogue.ts puts them together. */
export type StoryLine = 'savings' | 'goal' | 'proof';

export interface CardWords {
  name: Text;
  /** What the player says. {{price}} stands for the price. */
  line: Text | StoryLine;
  /**
   * What the other player can answer: push back, I hear you, play it safe.
   * Price and Sign cards share their replies, in dialogue.ts.
   */
  replies?: readonly (Text | StoryLine)[];
  /** How a luck card turned out. */
  good?: Text;
  bad?: Text;
}

const cardWords: BySide<Readonly<Record<number, CardWords>>> = [
  {
    // Ask
    0: {
      name: d({ en: 'What would it take?', sv: 'Vad krävs?', ru: 'Что убедит?' }),
      line: d({
        en: 'What would convince your team?',
        sv: 'Vad skulle övertyga ditt team?',
        ru: 'Что убедит вашу команду?',
      }),
      replies: [
        d({
          en: 'Show us it works outside the test.',
          sv: 'Visa att det fungerar utanför testet.',
          ru: 'Покажите, что это работает и вне теста.',
        }),
        d({
          en: 'We need to see the same result twice.',
          sv: 'Vi vill se samma resultat två gånger.',
          ru: 'Нам нужно повторить результат.',
        }),
        d({
          en: 'One good test won’t convince everyone.',
          sv: 'Ett bra test räcker inte för alla.',
          ru: 'Одного теста мало.',
        }),
      ],
    },
    1: {
      name: d({ en: 'Where does it hurt?', sv: 'Var skaver det?', ru: 'Где болит?' }),
      line: d({
        en: 'Where does it go wrong today?',
        sv: 'Var går det fel i dag?',
        ru: 'Где сейчас возникают проблемы?',
      }),
      replies: [
        d({
          en: 'You saw our numbers. Can you beat them?',
          sv: 'Ni har sett siffrorna. Kan ni slå dem?',
          ru: 'Вы видели наши цифры. Сможете лучше?',
        }),
        d({
          en: 'We keep fixing the same mistakes.',
          sv: 'Vi tappar tid på samma fel.',
          ru: 'Каждый раз теряем время на одних и тех же ошибках.',
        }),
        d({
          en: 'I’d rather show you one real example.',
          sv: 'Jag visar hellre ett riktigt exempel.',
          ru: 'Лучше покажу на примере.',
        }),
      ],
    },
    2: {
      name: d({
        en: 'How much can you spend?',
        sv: 'Hur mycket kan ni lägga?',
        ru: 'Какой у вас бюджет?',
      }),
      line: d({
        en: 'How much can you spend?',
        sv: 'Hur mycket kan ni lägga?',
        ru: 'На какую сумму вы рассчитываете?',
      }),
      replies: [
        d({
          en: 'What’s the best price you can give us?',
          sv: 'Vilket är ert bästa pris?',
          ru: 'А какую скидку вы готовы дать?',
        }),
        d({
          en: 'We have a limit, but I need to check it.',
          sv: 'Vi har en gräns. Jag måste kolla den.',
          ru: 'У нас есть лимит, я уточню сумму.',
        }),
        d({
          en: 'I’m keeping that number to myself for now.',
          sv: 'Den siffran behåller jag för mig själv än så länge.',
          ru: 'Пока не готова назвать сумму.',
        }),
      ],
    },
    3: {
      name: d({ en: 'Who says yes?', sv: 'Vem säger ja?', ru: 'Кто решает?' }),
      line: d({
        en: 'Who else needs to say yes?',
        sv: 'Vem mer behöver säga ja?',
        ru: 'Кто ещё должен дать добро?',
      }),
      replies: [
        d({
          en: 'Our director will want proof.',
          sv: 'Vår chef vill se bevis.',
          ru: 'Директор захочет увидеть доказательства.',
        }),
        d({
          en: 'The team that pays the bills.',
          sv: 'De som betalar fakturorna.',
          ru: 'Наш финансовый отдел.',
        }),
        d({
          en: 'I need to ask the team first.',
          sv: 'Jag måste fråga teamet först.',
          ru: 'Сначала надо спросить команду.',
        }),
      ],
    },
    4: {
      name: d({ en: 'Discount first', sv: 'Rabatt direkt', ru: 'Сразу скидка' }),
      line: d({
        en: 'Would a lower price help?',
        sv: 'Skulle ett lägre pris hjälpa?',
        ru: 'Скидка поможет?',
      }),
      replies: [
        d({
          en: 'Yes. How far can you go?',
          sv: 'Ja. Hur lågt kan ni gå?',
          ru: 'Да. Сколько готовы уступить?',
        }),
        d({
          en: 'It would, if the results hold up.',
          sv: 'Ja, om resultaten håller.',
          ru: 'Да, если результат повторится.',
        }),
        d({
          en: 'The price isn’t my only worry.',
          sv: 'En rabatt löser inte allt.',
          ru: 'Одна скидка дело не спасёт.',
        }),
      ],
    },
    5: {
      name: d({ en: 'What if we’re late?', sv: 'Om vi blir sena?', ru: 'А если опоздаем?' }),
      line: d({
        en: 'What happens if we start late?',
        sv: 'Vad händer om vi börjar sent?',
        ru: 'Что будет, если мы опоздаем?',
      }),
      replies: [
        d({
          en: 'We’ll have to look elsewhere.',
          sv: 'Då får vi leta vidare.',
          ru: 'Придётся искать другого поставщика.',
        }),
        d({
          en: 'We’ll have to keep the old setup longer.',
          sv: 'Då får vi behålla det gamla längre.',
          ru: 'Ещё какое-то время будем работать по-старому.',
        }),
        d({
          en: 'We can’t risk a gap between the two.',
          sv: 'Vi kan inte stå utan en lösning.',
          ru: 'Нельзя остаться без замены.',
        }),
      ],
    },
    6: {
      name: d({
        en: 'What if you do nothing?',
        sv: 'Om ni inte gör något?',
        ru: 'А если ничего не менять?',
      }),
      line: d({
        en: 'What happens if you change nothing?',
        sv: 'Vad händer om ni inte ändrar något?',
        ru: 'Что будет, если оставить всё как есть?',
      }),
      replies: [
        d({
          en: 'We’ve managed so far.',
          sv: 'Det har gått bra hittills.',
          ru: 'До сих пор справлялись.',
        }),
        d({
          en: 'Then we’ll have the same mess next year.',
          sv: 'Då har vi samma röra nästa år.',
          ru: 'Через год будет та же неразбериха.',
        }),
        d({
          en: 'I’d have to think about that.',
          sv: 'Det måste jag fundera på.',
          ru: 'Надо подумать.',
        }),
      ],
    },
    7: {
      name: d({ en: 'Stay silent', sv: 'Var tyst', ru: 'Помолчать' }),
      line: d({
        en: '… (Alex smiles and waits.)',
        sv: '… (Alex ler och väntar.)',
        ru: '… (Алекс улыбается и ждёт.)',
      }),
      replies: [
        d({
          en: 'Are you going to say something?',
          sv: 'Tänker du säga något?',
          ru: 'Вы что-нибудь скажете?',
        }),
        d({
          en: 'Okay, I’ll tell you what really bothers us.',
          sv: 'Okej, jag berättar vad som stör oss på riktigt.',
          ru: 'Ладно, скажу, что нас на самом деле беспокоит.',
        }),
        d({ en: 'Quiet, aren’t we?', sv: 'Tyst det blev.', ru: 'Что-то тихо стало.' }),
      ],
    },
    8: {
      name: d({ en: 'I’ll go first', sv: 'Jag börjar', ru: 'Начну с себя' }),
      line: d({
        en: 'I’ll be open with you first. Then you tell me what matters.',
        sv: 'Jag är öppen först. Sen berättar du vad som är viktigt.',
        ru: 'Сначала честно скажу о себе. А потом вы о главном для вас.',
      }),
      replies: [
        d({
          en: 'Nice. So what are you hiding?',
          sv: 'Snyggt. Vad är det du döljer?',
          ru: 'Красиво. А что скрываете?',
        }),
        d({
          en: 'Thank you. I’ll be open too.',
          sv: 'Tack. Då är jag också öppen.',
          ru: 'Спасибо. Тогда и я начистоту.',
        }),
        d({ en: 'I’ll tell you a little.', sv: 'Jag kan berätta lite.', ru: 'Немного расскажу.' }),
      ],
    },
    9: {
      name: d({
        en: 'So you’re ready to buy?',
        sv: 'Så ni är redo att köpa?',
        ru: 'Значит, берёте?',
      }),
      line: d({
        en: 'So you’re ready to buy, right?',
        sv: 'Så ni är redo att köpa, eller hur?',
        ru: 'Значит, вы готовы купить, верно?',
      }),
      replies: [
        d({
          en: 'I never said that.',
          sv: 'Det har jag aldrig sagt.',
          ru: 'Я такого не говорила.',
        }),
        d({
          en: 'We’re interested. Slow down a little.',
          sv: 'Vi är intresserade. Men ta det lite lugnt.',
          ru: 'Нам интересно. Только не торопите.',
        }),
        d({ en: 'Not so fast.', sv: 'Inte så fort.', ru: 'Не так быстро.' }),
      ],
    },
    // Benefit
    10: {
      name: d({ en: 'What you’d win', sv: 'Det här vinner ni', ru: 'Что вы выиграете' }),
      line: 'savings',
      replies: [
        d({
          en: 'Show me how you got that number.',
          sv: 'Visa hur du räknade.',
          ru: 'Покажите, откуда эта цифра.',
        }),
        d({ en: 'That sounds promising.', sv: 'Det låter lovande.', ru: 'Звучит неплохо.' }),
        d({
          en: 'That’s still a guess.',
          sv: 'Det är ännu en gissning.',
          ru: 'Пока это только прогноз.',
        }),
      ],
    },
    11: {
      name: d({ en: 'The cost of waiting', sv: 'Vad väntan kostar', ru: 'Цена ожидания' }),
      line: d({
        en: 'What would it cost to wait three months?',
        sv: 'Vad kostar det att vänta tre månader?',
        ru: 'А если подождать три месяца, сколько потеряете?',
      }),
      replies: [
        d({
          en: 'Rushing could cost us more.',
          sv: 'Det kan bli dyrare att stressa.',
          ru: 'Спешка может обойтись дороже.',
        }),
        d({
          en: 'We’d lose three months of savings.',
          sv: 'Vi missar tre månaders besparingar.',
          ru: 'Не сэкономим за эти три месяца.',
        }),
        d({
          en: 'We haven’t worked that out yet.',
          sv: 'Det har vi inte räknat på än.',
          ru: 'Пока не считали.',
        }),
      ],
    },
    12: {
      name: d({ en: 'Worth it?', sv: 'Är det värt det?', ru: 'Стоит того?' }),
      line: d({
        en: 'If it pays for itself this year, is the price fair?',
        sv: 'Är priset rimligt om det lönar sig i år?',
        ru: 'Если за год всё окупится, цена подойдёт?',
      }),
      replies: [
        d({
          en: 'Only if that includes every cost.',
          sv: 'Bara om alla kostnader räknas med.',
          ru: 'Только если вы учли все расходы.',
        }),
        d({
          en: 'Yes, if you can prove it.',
          sv: 'Ja, om ni kan visa det.',
          ru: 'Да, если докажете.',
        }),
        d({
          en: 'We still have a spending limit.',
          sv: 'Vi har ändå ett tak.',
          ru: 'У нас всё равно есть лимит.',
        }),
      ],
    },
    13: {
      name: d({ en: 'Count the hours', sv: 'Räkna timmar', ru: 'Посчитать часы' }),
      line: d({
        en: 'How many hours could your team save?',
        sv: 'Hur många timmar kan ni spara?',
        ru: 'Сколько часов вы сэкономите?',
      }),
      replies: [
        d({
          en: 'How many did your test save?',
          sv: 'Hur många sparade ni i testet?',
          ru: 'А сколько сэкономили на тесте?',
        }),
        d({
          en: 'We could time one job and see.',
          sv: 'Vi kan ta tid på ett jobb.',
          ru: 'Давайте замерим на одной задаче.',
        }),
        d({ en: 'I don’t want to guess.', sv: 'Jag vill inte gissa.', ru: 'Не хочу гадать.' }),
      ],
    },
    14: {
      name: d({ en: 'Count every cost', sv: 'Räkna med allt', ru: 'Учесть все расходы' }),
      line: d({
        en: 'Let’s take the setup cost out of the savings.',
        sv: 'Vi drar av startkostnaden.',
        ru: 'Вычтем из экономии расходы на запуск.',
      }),
      replies: [
        d({ en: 'Count training too.', sv: 'Räkna med utbildning också.', ru: 'И обучение тоже.' }),
        d({
          en: 'Good, that’s what we’d really save.',
          sv: 'Bra, då ser vi vad vi sparar.',
          ru: 'Так увидим реальную экономию.',
        }),
        d({
          en: 'We need the setup bill first.',
          sv: 'Vi behöver veta vad starten kostar först.',
          ru: 'Сначала нужна смета.',
        }),
      ],
    },
    15: {
      name: d({ en: 'Your key number', sv: 'Din viktigaste siffra', ru: 'Ваша главная цифра' }),
      line: d({
        en: 'Which number matters most to you?',
        sv: 'Vilken siffra betyder mest?',
        ru: 'Какая цифра для вас главная?',
      }),
      replies: [
        d({
          en: 'The money left after all fees.',
          sv: 'Pengarna som blir kvar efter alla avgifter.',
          ru: 'Сколько останется после всех выплат.',
        }),
        'goal',
        d({
          en: 'One number won’t tell us enough.',
          sv: 'En siffra räcker inte.',
          ru: 'Одной цифры мало.',
        }),
      ],
    },
    16: {
      name: d({ en: 'Picture your Monday', sv: 'Tänk dig måndag', ru: 'Представьте понедельник' }),
      line: d({
        en: 'Picture Monday morning, and this just works. What would you do with the time?',
        sv: 'Tänk dig måndag morgon, och allt bara fungerar. Vad gör du med tiden?',
        ru: 'Представьте: утро понедельника, и всё просто работает. Куда денете свободное время?',
      }),
      replies: [
        d({
          en: 'Mondays never just work.',
          sv: 'Måndagar bara fungerar aldrig.',
          ru: 'По понедельникам ничего не работает.',
        }),
        d({
          en: 'Honestly? I’d finally drink my coffee hot.',
          sv: 'Ärligt? Jag skulle äntligen dricka kaffet varmt.',
          ru: 'Честно? Наконец выпью кофе горячим.',
        }),
        d({
          en: 'Nice picture. Will it be true?',
          sv: 'Fin bild. Blir det så på riktigt?',
          ru: 'Красиво. А так и будет?',
        }),
      ],
    },
    17: {
      name: d({ en: 'Bold promise', sv: 'Modigt löfte', ru: 'Смелое обещание' }),
      line: d({
        en: 'You’ll see the difference in the first week. I promise.',
        sv: 'Ni märker skillnaden redan första veckan. Jag lovar.',
        ru: 'Разницу заметите уже в первую неделю. Обещаю.',
      }),
      replies: [
        d({ en: 'And if we don’t?', sv: 'Och om vi inte gör det?', ru: 'А если нет?' }),
        d({
          en: 'Now that’s what I like to hear!',
          sv: 'Så ska det låta!',
          ru: 'Вот это я понимаю!',
        }),
        d({ en: 'That’s a big promise.', sv: 'Det är ett stort löfte.', ru: 'Громкое обещание.' }),
      ],
    },
    18: {
      name: d({ en: 'Small win first', sv: 'En liten vinst först', ru: 'Сначала малое' }),
      line: d({
        en: 'Let’s fix one small thing first. You’ll see it work.',
        sv: 'Vi fixar en liten sak först. Då ser ni att det fungerar.',
        ru: 'Давайте сначала исправим одну мелочь. Увидите, что это работает.',
      }),
      replies: [
        d({
          en: 'Small things don’t pay the bills.',
          sv: 'Småsaker betalar inga räkningar.',
          ru: 'На мелочах далеко не уедешь.',
        }),
        d({
          en: 'I like that. Start with the worst one.',
          sv: 'Det gillar jag. Börja med den värsta.',
          ru: 'Мне нравится. Начните с самой больной.',
        }),
        d({
          en: 'One thing. Then we’ll see.',
          sv: 'En sak. Sen får vi se.',
          ru: 'Одну вещь. А там посмотрим.',
        }),
      ],
    },
    19: {
      name: d({ en: 'Everyone’s buying it', sv: 'Alla köper det', ru: 'Все уже берут' }),
      line: d({
        en: 'Everyone in your business is buying this now.',
        sv: 'Alla i er bransch köper det här nu.',
        ru: 'Сейчас это берут все в вашей отрасли.',
      }),
      replies: [
        d({
          en: 'Everyone? Give me three names.',
          sv: 'Alla? Säg tre namn.',
          ru: 'Все? Назовите троих.',
        }),
        d({
          en: 'Really? We don’t want to be last.',
          sv: 'Jaså? Vi vill inte bli sist.',
          ru: 'Правда? Не хотелось бы оказаться последними.',
        }),
        d({ en: 'We’re not everyone.', sv: 'Vi är inte alla.', ru: 'Мы — не все.' }),
      ],
    },
    // Proof
    20: {
      name: d({ en: 'Show the result', sv: 'Visa resultatet', ru: 'Показать результат' }),
      line: 'proof',
      replies: [
        d({
          en: 'Can we repeat that with our team?',
          sv: 'Kan vi upprepa det med vårt team?',
          ru: 'А наша команда сможет это повторить?',
        }),
        d({
          en: 'That’s the kind of proof we need.',
          sv: 'Sådana bevis behöver vi.',
          ru: 'Вот такие доказательства нам нужны.',
        }),
        d({
          en: 'One test might be lucky.',
          sv: 'Ett test kan vara en lyckträff.',
          ru: 'Может, просто повезло.',
        }),
      ],
    },
    21: {
      name: d({ en: 'You pick the test', sv: 'Ni väljer testet', ru: 'Тест выбираете вы' }),
      line: d({
        en: 'Pick a target. Can we try it on your own numbers?',
        sv: 'Välj ett mål. Ska vi testa med era siffror?',
        ru: 'Выберите цель. Проверим на ваших данных?',
      }),
      replies: [
        d({
          en: 'Use our toughest week.',
          sv: 'Ta vår tuffaste vecka.',
          ru: 'Возьмите нашу самую сложную неделю.',
        }),
        d({
          en: 'Yes, let’s pick a test together.',
          sv: 'Ja, vi väljer ett test ihop.',
          ru: 'Да, давайте составим тест вместе.',
        }),
        d({
          en: 'Only with names removed.',
          sv: 'Bara utan namn.',
          ru: 'Только без личных данных.',
        }),
      ],
    },
    22: {
      name: d({ en: 'Check your records', sv: 'Kolla era siffror', ru: 'Сверить записи' }),
      line: d({
        en: 'Can we check the test against your records?',
        sv: 'Vi jämför testet med era siffror.',
        ru: 'Сверим результаты с вашими записями.',
      }),
      replies: [
        d({
          en: 'Include the days it went wrong.',
          sv: 'Ta med dåliga dagar också.',
          ru: 'Возьмём и неудачные дни.',
        }),
        d({
          en: 'Yes, we’ll bring our numbers.',
          sv: 'Ja, vi tar med siffrorna.',
          ru: 'Да, принесём наши цифры.',
        }),
        d({
          en: 'Let’s check a small sample first.',
          sv: 'Vi börjar med ett litet urval.',
          ru: 'Начнём с небольшой выборки.',
        }),
      ],
    },
    23: {
      name: d({ en: 'Show the test', sv: 'Visa testet', ru: 'Показать тест' }),
      line: d({
        en: 'I can show you exactly what we tested.',
        sv: 'Jag kan visa precis vad vi testade.',
        ru: 'Покажу, что именно мы проверяли.',
      }),
      replies: [
        d({
          en: 'Show me what failed too.',
          sv: 'Visa felen också.',
          ru: 'И ошибки тоже покажите.',
        }),
        d({ en: 'I’d like to see that.', sv: 'Det vill jag gärna se.', ru: 'Хочу посмотреть.' }),
        d({
          en: 'Leave out any customer names.',
          sv: 'Ta bort alla kundnamn.',
          ru: 'Только уберите имена клиентов.',
        }),
      ],
    },
    24: {
      name: d({ en: 'Ask a customer', sv: 'Fråga en kund', ru: 'Спросить клиента' }),
      line: d({
        en: 'Want to talk to a team that already switched?',
        sv: 'Vill du prata med ett team som redan bytt?',
        ru: 'Хотите поговорить с теми, кто уже перешёл?',
      }),
      replies: [
        d({
          en: 'Pick one that had a rocky start.',
          sv: 'Ta ett som hade en tuff start.',
          ru: 'Выберите тех, у кого были трудности.',
        }),
        d({
          en: 'Yes, let’s set up a call.',
          sv: 'Ja, vi bokar ett samtal.',
          ru: 'Да, давайте созвонимся.',
        }),
        d({
          en: 'Only if their work is like ours.',
          sv: 'Bara om de jobbar som vi.',
          ru: 'Только если они работают как мы.',
        }),
      ],
    },
    25: {
      name: d({ en: 'Try it live', sv: 'Testa direkt', ru: 'Проверить сейчас' }),
      line: d({
        en: 'Give me a tricky example. Let’s try it right now.',
        sv: 'Ge mig ett svårt exempel så testar vi nu.',
        ru: 'Дайте сложный пример. Проверим прямо сейчас.',
      }),
      replies: [
        d({ en: 'Try our worst day.', sv: 'Ta vår värsta dag.', ru: 'Возьмём наш худший день.' }),
        d({
          en: 'Sure, let’s watch it together.',
          sv: 'Ja, vi tittar ihop.',
          ru: 'Давайте посмотрим вместе.',
        }),
        d({
          en: 'Let’s use made-up names first.',
          sv: 'Vi börjar med påhittade namn.',
          ru: 'Сначала заменим имена.',
        }),
      ],
    },
    26: {
      name: d({ en: 'Bring the expert', sv: 'Ta med experten', ru: 'Позвать эксперта' }),
      line: d({
        en: 'I’ll bring the person who built it. Ask them anything.',
        sv: 'Jag tar med den som byggde det. Fråga vad ni vill.',
        ru: 'Приведу того, кто это создал. Спрашивайте что угодно.',
      }),
      replies: [
        d({
          en: 'Good. I have a long list.',
          sv: 'Bra. Jag har en lång lista.',
          ru: 'Отлично. Список у меня длинный.',
        }),
        d({
          en: 'That would make me feel much better.',
          sv: 'Då skulle jag känna mig mycket lugnare.',
          ru: 'Мне бы стало намного спокойнее.',
        }),
        d({
          en: 'Let’s keep it to half an hour.',
          sv: 'Vi håller det till en halvtimme.',
          ru: 'Давайте уложимся в полчаса.',
        }),
      ],
    },
    27: {
      name: d({ en: 'Live demo', sv: 'Visa live', ru: 'Показать вживую' }),
      line: d({
        en: 'Let me show you right now. Live. No safety net.',
        sv: 'Jag visar er nu direkt. Live. Utan skyddsnät.',
        ru: 'Покажу прямо сейчас. Вживую и без подготовки.',
      }),
      replies: [
        d({
          en: 'Go on, then. Impress me.',
          sv: 'Kör då. Imponera på mig.',
          ru: 'Ну давайте, удивите.',
        }),
        d({
          en: 'Oh, this will be fun!',
          sv: 'Åh, det här blir kul!',
          ru: 'О, это будет интересно!',
        }),
        d({
          en: 'Fine, but just the basics.',
          sv: 'Okej, men bara grunderna.',
          ru: 'Хорошо, но только основное.',
        }),
      ],
    },
    28: {
      name: d({ en: 'Show what failed', sv: 'Visa det som gick fel', ru: 'Показать ошибки' }),
      line: d({
        en: 'Here’s what went wrong in our test, and how we fixed it.',
        sv: 'Det här gick fel i testet, och så här löste vi det.',
        ru: 'Вот что пошло не так на тесте и как мы это исправили.',
      }),
      replies: [
        d({ en: 'So it does break!', sv: 'Så det går sönder!', ru: 'Значит, всё-таки ломается!' }),
        d({
          en: 'Thank you. Nobody ever shows me that.',
          sv: 'Tack. Det visar ingen annars.',
          ru: 'Спасибо. Обычно такое не показывают.',
        }),
        d({
          en: 'Could it happen to us?',
          sv: 'Kan det hända oss?',
          ru: 'А у нас так может случиться?',
        }),
      ],
    },
    29: {
      name: d({ en: 'Trust me', sv: 'Lita på mig', ru: 'Поверьте мне' }),
      line: d({
        en: 'Trust me, it works.',
        sv: 'Lita på mig, det funkar.',
        ru: 'Поверьте мне, это работает.',
      }),
      replies: [
        d({ en: 'That’s not proof.', sv: 'Det är inget bevis.', ru: 'Это не доказательство.' }),
        d({
          en: 'I’d like to. But show me something.',
          sv: 'Gärna. Men visa mig något.',
          ru: 'Хотелось бы. Но покажите хоть что-нибудь.',
        }),
        d({ en: 'I need more than that.', sv: 'Jag behöver mer än så.', ru: 'Этого мало.' }),
      ],
    },
    // Price
    30: {
      name: d({ en: 'How about this?', sv: 'Vad sägs om det här?', ru: 'Как насчёт такого?' }),
      line: d({
        en: 'How about {{price}} a year?',
        sv: 'Vad sägs om {{price}} om året?',
        ru: 'Как насчёт {{price}} в год?',
      }),
    },
    31: {
      name: d({ en: 'I can offer', sv: 'Jag kan erbjuda', ru: 'Могу предложить' }),
      line: d({
        en: 'I can offer {{price}} a year.',
        sv: 'Jag kan erbjuda {{price}} om året.',
        ru: 'Могу предложить {{price}} в год.',
      }),
    },
    32: {
      name: d({ en: 'My best price', sv: 'Mitt bästa pris', ru: 'Моя лучшая цена' }),
      line: d({
        en: 'My best price is {{price}} a year.',
        sv: 'Mitt bästa pris är {{price}} om året.',
        ru: 'Моя лучшая цена — {{price}} в год.',
      }),
    },
    33: {
      name: d({ en: 'Trial counts', sv: 'Testet räknas av', ru: 'Зачесть тест' }),
      line: d({
        en: 'I’ll count the trial toward {{price}} a year.',
        sv: 'Jag räknar in testet i priset på {{price}} om året.',
        ru: 'Зачту стоимость теста в счёт {{price}} в год.',
      }),
    },
    34: {
      name: d({
        en: 'Same job, new price',
        sv: 'Samma jobb, nytt pris',
        ru: 'Та же работа, новая цена',
      }),
      line: d({
        en: 'For the same work, I can do {{price}} a year.',
        sv: 'För samma jobb kan jag ta {{price}} om året.',
        ru: 'За тот же объём могу предложить {{price}} в год.',
      }),
    },
    35: {
      name: d({ en: 'Share the work', sv: 'Dela på jobbet', ru: 'Разделить работу' }),
      line: d({
        en: 'If we share the work, how about {{price}} a year?',
        sv: 'Om vi delar på jobbet, vad sägs om {{price}} om året?',
        ru: 'Если разделим работу, как насчёт {{price}} в год?',
      }),
    },
    36: {
      name: d({ en: 'Three packages', sv: 'Tre paket', ru: 'Три пакета' }),
      line: d({
        en: 'We have small, medium and large. Medium is {{price}} a year.',
        sv: 'Vi har litet, mellan och stort. Mellan kostar {{price}} om året.',
        ru: 'Есть малый, средний и большой. Средний — {{price}} в год.',
      }),
    },
    37: {
      name: d({ en: 'Final offer', sv: 'Sista budet', ru: 'Последнее слово' }),
      line: d({
        en: 'This is my final offer: {{price}} a year.',
        sv: 'Det här är mitt sista bud: {{price}} om året.',
        ru: 'Это моё последнее предложение: {{price}} в год.',
      }),
    },
    38: {
      name: d({ en: 'If you, then I', sv: 'Om du, så jag', ru: 'Вы мне, я вам' }),
      line: d({
        en: 'If you help me with the terms, I can do {{price}} a year.',
        sv: 'Om du möter mig på villkoren kan jag göra det för {{price}} om året.',
        ru: 'Пойдёте навстречу по условиям — сделаю за {{price}} в год.',
      }),
    },
    39: {
      name: d({ en: 'Price goes up Friday', sv: 'Dyrare på fredag', ru: 'В пятницу дороже' }),
      line: d({
        en: 'It’s {{price}} a year today. On Friday the price goes up.',
        sv: 'I dag kostar det {{price}} om året. På fredag höjs priset.',
        ru: 'Сегодня это {{price}} в год. В пятницу цена вырастет.',
      }),
    },
    // Sign
    40: {
      name: d({
        en: 'Sign at this price',
        sv: 'Skriv på för det priset',
        ru: 'Подписать по этой цене',
      }),
      line: d({
        en: 'Can we sign for {{price}} a year?',
        sv: 'Kan vi skriva på för {{price}} per år?',
        ru: 'Подпишем за {{price}} в год?',
      }),
    },
    41: {
      name: d({ en: 'Anything left?', sv: 'Återstår något?', ru: 'Что-то осталось?' }),
      line: d({
        en: 'Anything left to fix before we sign?',
        sv: 'Återstår något före underskriften?',
        ru: 'Что ещё нужно решить до подписания?',
      }),
    },
    42: {
      name: d({ en: 'Sign today?', sv: 'Skriva på i dag?', ru: 'Подпишем сегодня?' }),
      line: d({ en: 'Can we sign today?', sv: 'Kan vi skriva på i dag?', ru: 'Подпишем сегодня?' }),
    },
    43: {
      name: d({ en: 'Shall we go?', sv: 'Ska vi köra?', ru: 'По рукам?' }),
      line: d({ en: 'Shall we go for it?', sv: 'Ska vi köra?', ru: 'Ну что, по рукам?' }),
    },
    44: {
      name: d({ en: 'Set the date', sv: 'Boka starten', ru: 'Выбрать дату' }),
      line: d({
        en: 'Shall we sign and set a start date?',
        sv: 'Ska vi skriva på och boka starten?',
        ru: 'Подпишем и выберем дату запуска?',
      }),
    },
    45: {
      name: d({ en: 'Last check', sv: 'Sista kollen', ru: 'Последняя проверка' }),
      line: d({
        en: 'Is this the deal we’re signing?',
        sv: 'Är det här avtalet vi skriver på?',
        ru: 'Это окончательный вариант договора?',
      }),
    },
    46: {
      name: d({ en: 'Sum it up', sv: 'Summera', ru: 'Подвести итог' }),
      line: d({
        en: 'You know what you get, you’ve seen it work, and you know the price. Shall we sign?',
        sv: 'Ni vet vad ni får, ni har sett att det fungerar och ni vet priset. Ska vi skriva på?',
        ru: 'Вы знаете, что получите, видели, как это работает, и знаете цену. Подписываем?',
      }),
    },
    47: {
      name: d({ en: 'Small yes first', sv: 'Ett litet ja först', ru: 'Маленькое «да»' }),
      line: d({
        en: 'Can we agree on just the start date? The rest is easy after that.',
        sv: 'Kan vi bestämma bara startdatumet? Resten är enkelt sen.',
        ru: 'Договоримся хотя бы о дате начала? Остальное уже просто.',
      }),
    },
    48: {
      name: d({ en: 'Take your time', sv: 'Ta den tid du behöver', ru: 'Не торопитесь' }),
      line: d({
        en: 'Here’s the contract. Read it in peace, and sign when it feels right.',
        sv: 'Här är avtalet. Läs i lugn och ro och skriv på när det känns rätt.',
        ru: 'Вот договор. Спокойно прочитайте и подпишите, когда будете уверены.',
      }),
    },
    49: {
      name: d({ en: 'Last chance!', sv: 'Sista chansen!', ru: 'Последний шанс!' }),
      line: d({
        en: 'Last chance! Sign now or it’s gone.',
        sv: 'Sista chansen! Skriv på nu, annars är det borta.',
        ru: 'Последний шанс! Подписывайте сейчас, потом не будет.',
      }),
    },
    // Luck cards
    50: {
      name: d({ en: 'Call the boss', sv: 'Ring chefen', ru: 'Позвать начальника' }),
      line: d({
        en: 'I can get my boss to help us fix this.',
        sv: 'Jag kan be min chef hjälpa oss.',
        ru: 'Могу попросить помощи у своего начальника.',
      }),
      replies: [
        d({
          en: 'Will your boss put that in writing?',
          sv: 'Kan chefen lova det skriftligt?',
          ru: 'Он готов дать гарантию письменно?',
        }),
        d({
          en: 'Good, let’s get them on the call.',
          sv: 'Bra, vi ringer ihop.',
          ru: 'Хорошо, давайте созвонимся.',
        }),
        d({
          en: 'We’ll need a backup too.',
          sv: 'Vi behöver en reservplan också.',
          ru: 'Нам нужен и запасной план.',
        }),
      ],
      good: d({
        en: 'The boss loves the idea!',
        sv: 'Chefen älskar idén!',
        ru: 'Начальник в восторге!',
      }),
      bad: d({
        en: 'The boss asks a scary question.',
        sv: 'Chefen ställer en läskig fråga.',
        ru: 'Начальник задал страшный вопрос.',
      }),
    },
    51: {
      name: d({ en: 'Biggest worry first', sv: 'Största oron först', ru: 'Сначала главное' }),
      line: d({
        en: 'Let’s check your biggest worry first.',
        sv: 'Vi börjar med det som oroar dig mest.',
        ru: 'Начнём с того, что вас больше всего волнует.',
      }),
      replies: [
        d({
          en: 'Prove the price is worth it.',
          sv: 'Visa att det är värt priset.',
          ru: 'Докажите, что это стоит своих денег.',
        }),
        d({
          en: 'I’m worried about the first week.',
          sv: 'Jag oroar mig för första veckan.',
          ru: 'Меня беспокоит первая неделя.',
        }),
        d({
          en: 'I don’t want to rush the switch.',
          sv: 'Jag vill inte stressa fram bytet.',
          ru: 'Не хочу торопиться с переходом.',
        }),
      ],
      good: d({
        en: 'It was easy to fix. What a relief!',
        sv: 'Det var lätt att lösa. Vilken lättnad!',
        ru: 'Всё решилось легко. Какое облегчение!',
      }),
      bad: d({
        en: 'Fixing it means extra work for Alex.',
        sv: 'Det blir extrajobb för Alex.',
        ru: 'Теперь у Алекса лишняя работа.',
      }),
    },
    52: {
      name: d({ en: 'Spin the wheel', sv: 'Snurra hjulet', ru: 'Крутануть колесо' }),
      line: d({
        en: 'Let’s do something fun and see where it lands.',
        sv: 'Nu gör vi något kul och ser var det landar.',
        ru: 'Давайте рискнём и посмотрим, что выпадет.',
      }),
      replies: [
        d({
          en: 'Is this a game to you?',
          sv: 'Är det här en lek för dig?',
          ru: 'Для вас это игра?',
        }),
        d({ en: 'Ha! Why not?', sv: 'Ha! Varför inte?', ru: 'Ха! Почему бы и нет?' }),
        d({ en: 'Careful, please.', sv: 'Försiktigt, tack.', ru: 'Только осторожно.' }),
      ],
      good: d({
        en: 'Everybody laughs and relaxes.',
        sv: 'Alla skrattar och slappnar av.',
        ru: 'Все смеются и расслабляются.',
      }),
      bad: d({
        en: 'The fire alarm goes off.',
        sv: 'Brandlarmet går.',
        ru: 'Сработала пожарная тревога.',
      }),
    },
    53: {
      name: d({ en: 'My lucky day', sv: 'Min turdag', ru: 'Мой счастливый день' }),
      line: d({
        en: 'Can I ask one cheeky question?',
        sv: 'Får jag ställa en lite fräck fråga?',
        ru: 'Можно один дерзкий вопрос?',
      }),
      replies: [
        d({ en: 'You can ask.', sv: 'Fråga kan du alltid.', ru: 'Спросить можно.' }),
        d({
          en: 'Go on, I like cheeky.',
          sv: 'Kör, jag gillar fräcka frågor.',
          ru: 'Давайте, люблю дерзкие.',
        }),
        d({ en: 'It depends on the question.', sv: 'Det beror på frågan.', ru: 'Смотря какой.' }),
      ],
      good: d({
        en: 'Maya laughs and tells you everything.',
        sv: 'Maya skrattar och berättar allt.',
        ru: 'Майя смеётся и всё рассказывает.',
      }),
      bad: d({
        en: 'Oops. You said too much.',
        sv: 'Hoppsan. Du sa för mycket.',
        ru: 'Ой. Вы сболтнули лишнего.',
      }),
    },
    54: {
      name: d({ en: 'Make a wish', sv: 'Önska dig något', ru: 'Загадать желание' }),
      line: d({
        en: 'I hope a happy customer calls right now.',
        sv: 'Tänk om en nöjd kund ringde just nu.',
        ru: 'Вот бы сейчас позвонил довольный клиент.',
      }),
      replies: [
        d({ en: 'That would be handy.', sv: 'Det vore ju praktiskt.', ru: 'Было бы кстати.' }),
        d({
          en: 'Let’s wait a minute, then.',
          sv: 'Då väntar vi en minut.',
          ru: 'Давайте подождём минутку.',
        }),
        d({
          en: 'I won’t hold my breath.',
          sv: 'Jag räknar inte med det.',
          ru: 'Я бы не рассчитывала.',
        }),
      ],
      good: d({
        en: 'A happy customer really calls!',
        sv: 'En nöjd kund ringer på riktigt!',
        ru: 'Позвонил довольный клиент!',
      }),
      bad: d({
        en: 'The phone rings. It’s an angry customer.',
        sv: 'Telefonen ringer. Det är en arg kund.',
        ru: 'Телефон звонит. Это недовольный клиент.',
      }),
    },
    55: {
      name: d({ en: 'Roll the dice', sv: 'Kasta tärning', ru: 'Бросить кости' }),
      line: d({
        en: 'I’ll say something nobody dares to say.',
        sv: 'Jag säger det som ingen annan vågar säga.',
        ru: 'Скажу то, что никто не решается сказать.',
      }),
      replies: [
        d({
          en: 'This should be good.',
          sv: 'Det här blir intressant.',
          ru: 'Это будет интересно.',
        }),
        d({
          en: 'Please do. I like brave people.',
          sv: 'Gör det. Jag gillar modiga människor.',
          ru: 'Скажите. Люблю смелых.',
        }),
        d({
          en: 'Think twice first.',
          sv: 'Tänk efter en gång till.',
          ru: 'Сначала подумайте дважды.',
        }),
      ],
      good: d({
        en: 'Maya loves your honesty!',
        sv: 'Maya älskar din ärlighet!',
        ru: 'Майя в восторге от вашей честности!',
      }),
      bad: d({
        en: 'Ouch. That came out wrong.',
        sv: 'Aj. Det där lät fel.',
        ru: 'Ой. Прозвучало не очень.',
      }),
    },
  },
  {
    // Needs
    0: {
      name: d({ en: 'Can we really?', sv: 'Kan vi verkligen det?', ru: 'А точно получится?' }),
      line: 'goal',
      replies: [
        d({
          en: 'Then let’s set a tougher goal.',
          sv: 'Då siktar vi högre.',
          ru: 'Давайте поставим цель посложнее.',
        }),
        d({ en: 'That’s the goal.', sv: 'Vi gör det till vårt mål.', ru: 'Возьмём это за цель.' }),
        d({
          en: 'I’d rather test it again first.',
          sv: 'Vi bör se vad som kan hindra oss.',
          ru: 'Проверим, что может помешать.',
        }),
      ],
    },
    1: {
      name: d({
        en: 'What if it goes wrong?',
        sv: 'Tänk om det går fel?',
        ru: 'А если сломается?',
      }),
      line: d({
        en: 'What if the switch goes wrong?',
        sv: 'Vad händer om bytet går fel?',
        ru: 'Что, если при переходе что-то сломается?',
      }),
      replies: [
        d({
          en: 'Let’s break it on purpose in a test.',
          sv: 'Vi kan testa ett fel med flit.',
          ru: 'Давайте специально устроим сбой на тесте.',
        }),
        d({
          en: 'We can keep the old setup ready.',
          sv: 'Vi kan ha det gamla i reserv.',
          ru: 'Оставим старую систему под рукой.',
        }),
        d({
          en: 'We can start with one small team.',
          sv: 'Vi kan börja med en liten grupp.',
          ru: 'Начнём с одной небольшой команды.',
        }),
      ],
    },
    2: {
      name: d({ en: 'We need it soon', sv: 'Vi har bråttom', ru: 'Нам нужно скоро' }),
      line: d({
        en: 'We need an answer this week.',
        sv: 'Vi behöver svar i veckan.',
        ru: 'Ответ нужен на этой неделе.',
      }),
      replies: [
        d({
          en: 'Then let’s decide today.',
          sv: 'Då bestämmer vi i dag.',
          ru: 'Тогда решим сегодня.',
        }),
        d({
          en: 'Let’s aim for this week.',
          sv: 'Vi siktar på den här veckan.',
          ru: 'Постараемся на этой неделе.',
        }),
        d({
          en: 'I need to check our calendar first.',
          sv: 'Jag måste kolla kalendern först.',
          ru: 'Для начала сверюсь с графиком.',
        }),
      ],
    },
    3: {
      name: d({ en: 'Why money now?', sv: 'Varför pengar nu?', ru: 'Почему о деньгах?' }),
      line: d({
        en: 'Can I ask why the price matters now?',
        sv: 'Får jag fråga varför priset är viktigt just nu?',
        ru: 'А почему цена важна именно сейчас?',
      }),
      replies: [
        d({
          en: 'We both need to know if this is worth our time.',
          sv: 'Vi måste veta om det är värt tiden.',
          ru: 'Нам обоим важно не потратить время зря.',
        }),
        d({
          en: 'I don’t want to offer something you can’t buy.',
          sv: 'Jag vill ge ett bud som passar er.',
          ru: 'Хочу предложить то, что вам по карману.',
        }),
        d({
          en: 'We can leave money for later.',
          sv: 'Vi kan ta pengarna senare.',
          ru: 'Можем обсудить деньги позже.',
        }),
      ],
    },
    4: {
      name: d({ en: 'Why now?', sv: 'Varför nu?', ru: 'Почему сейчас?' }),
      line: d({ en: 'Why decide now?', sv: 'Varför bestämma nu?', ru: 'Зачем решать сейчас?' }),
      replies: [
        d({
          en: 'Waiting costs money too.',
          sv: 'Att vänta kostar också.',
          ru: 'Ожидание тоже стоит денег.',
        }),
        d({
          en: 'We want to save you a place.',
          sv: 'Vi vill hålla en plats åt er.',
          ru: 'Хотим оставить вам место в графике.',
        }),
        d({
          en: 'We can wait until you’re sure.',
          sv: 'Vi kan vänta tills ni är säkra.',
          ru: 'Можем подождать, пока вы решите.',
        }),
      ],
    },
    5: {
      name: d({ en: 'Who can start?', sv: 'Vem kan börja?', ru: 'Кто начнёт?' }),
      line: d({
        en: 'Who could start next month?',
        sv: 'Vem kan börja nästa månad?',
        ru: 'Кто сможет начать в следующем месяце?',
      }),
      replies: [
        d({
          en: 'Could your team start with us?',
          sv: 'Kan ert team börja med oss?',
          ru: 'А ваша команда готова начать с нами?',
        }),
        d({
          en: 'I’ll check who’s free next month.',
          sv: 'Jag kollar vilka som är lediga då.',
          ru: 'Проверю, кто будет свободен.',
        }),
        d({
          en: 'I can’t promise a start date yet.',
          sv: 'Jag kan inte lova ett datum än.',
          ru: 'Пока не обещаю точную дату.',
        }),
      ],
    },
    6: {
      name: d({
        en: 'Here’s our real problem',
        sv: 'Vårt riktiga problem',
        ru: 'Наша главная беда',
      }),
      line: d({
        en: 'Here’s our real problem. Can you fix this?',
        sv: 'Det här är vårt riktiga problem. Kan ni lösa det?',
        ru: 'Вот в чём наша настоящая проблема. Решите её?',
      }),
      replies: [
        d({
          en: 'That’s a big one. What’s it worth to you?',
          sv: 'Det är inte litet. Vad är det värt för er?',
          ru: 'Серьёзная. А сколько для вас стоит решение?',
        }),
        d({
          en: 'Thanks for telling me. Yes, let’s fix it.',
          sv: 'Tack för att du berättar. Ja, det löser vi.',
          ru: 'Спасибо, что сказали. Да, решим.',
        }),
        d({
          en: 'Let me check before I promise.',
          sv: 'Jag kollar innan jag lovar.',
          ru: 'Проверю, прежде чем обещать.',
        }),
      ],
    },
    7: {
      name: d({ en: 'My boss is watching', sv: 'Chefen håller koll', ru: 'Начальник следит' }),
      line: d({
        en: 'My boss is watching this one. It has to go well.',
        sv: 'Min chef håller koll på det här. Det måste gå bra.',
        ru: 'За этим следит мой начальник. Всё должно пройти гладко.',
      }),
      replies: [
        d({
          en: 'Then let’s invite your boss.',
          sv: 'Då bjuder vi in chefen.',
          ru: 'Так давайте его и позовём.',
        }),
        d({
          en: 'I’ll make sure you look good.',
          sv: 'Jag ser till att du får beröm.',
          ru: 'Сделаю так, что вас похвалят.',
        }),
        d({
          en: 'Let’s take it step by step.',
          sv: 'Vi tar det steg för steg.',
          ru: 'Пойдём шаг за шагом.',
        }),
      ],
    },
    8: {
      name: d({ en: 'I’ll be honest', sv: 'Jag ska vara ärlig', ru: 'Скажу честно' }),
      line: d({
        en: 'I’ll be honest. We like you, but one thing worries us.',
        sv: 'Jag ska vara ärlig. Vi gillar er, men en sak oroar oss.',
        ru: 'Скажу честно: вы нам нравитесь, но одно нас беспокоит.',
      }),
      replies: [
        d({ en: 'Only one? Let’s hear it.', sv: 'Bara en? Låt höra.', ru: 'Всего одно? Слушаю.' }),
        d({
          en: 'I’m glad you said it. Tell me more.',
          sv: 'Bra att du säger det. Berätta mer.',
          ru: 'Хорошо, что сказали. Расскажите подробнее.',
        }),
        d({
          en: 'Okay. Let’s look at it calmly.',
          sv: 'Okej. Vi tittar på det i lugn och ro.',
          ru: 'Ладно. Спокойно разберёмся.',
        }),
      ],
    },
    9: {
      name: d({ en: 'We’re in no hurry', sv: 'Vi har ingen brådska', ru: 'Нам не к спеху' }),
      line: d({
        en: 'We’re in no hurry. We can wait another year.',
        sv: 'Vi har ingen brådska. Vi kan vänta ett år till.',
        ru: 'Нам не к спеху. Можем подождать ещё год.',
      }),
      replies: [
        d({
          en: 'Then why are we here today?',
          sv: 'Varför sitter vi här i dag då?',
          ru: 'А зачем мы тогда сегодня встретились?',
        }),
        d({
          en: 'No problem. What would make it worth it sooner?',
          sv: 'Inga problem. Vad skulle få er att vilja börja tidigare?',
          ru: 'Ничего страшного. Ради чего стоило бы начать раньше?',
        }),
        d({
          en: 'Sure. Let’s stay in touch.',
          sv: 'Visst. Vi håller kontakten.',
          ru: 'Хорошо. Будем на связи.',
        }),
      ],
    },
    // Costs
    10: {
      name: d({ en: 'What will we save?', sv: 'Vad sparar vi?', ru: 'Сколько сэкономим?' }),
      line: d({
        en: 'What will we save after paying for setup?',
        sv: 'Vad sparar vi efter starten?',
        ru: 'Сколько мы сэкономим с учётом запуска?',
      }),
      replies: [
        d({
          en: 'Let’s put every cost on the table.',
          sv: 'Vi lägger fram alla kostnader.',
          ru: 'Давайте учтём все расходы.',
        }),
        d({
          en: 'We can subtract setup and training together.',
          sv: 'Vi drar av start och utbildning ihop.',
          ru: 'Вычтем запуск и обучение вместе.',
        }),
        d({
          en: 'I need the setup costs to answer that.',
          sv: 'Jag behöver startkostnaden först.',
          ru: 'Сначала надо узнать стоимость запуска.',
        }),
      ],
    },
    11: {
      name: d({
        en: 'Who pays for training?',
        sv: 'Vem betalar kursen?',
        ru: 'Кто платит за обучение?',
      }),
      line: d({
        en: 'Who pays for training?',
        sv: 'Vem betalar utbildningen?',
        ru: 'Кто заплатит за обучение?',
      }),
      replies: [
        d({
          en: 'Could you run the training yourselves?',
          sv: 'Kan ni utbilda själva?',
          ru: 'Сможете обучить людей сами?',
        }),
        d({
          en: 'Let’s agree who pays before we sign.',
          sv: 'Vi bestämmer vem som betalar före avtalet.',
          ru: 'Договоримся об оплате до подписания.',
        }),
        d({
          en: 'I can’t promise free training.',
          sv: 'Jag kan inte lova gratis utbildning.',
          ru: 'Бесплатное обучение обещать не могу.',
        }),
      ],
    },
    12: {
      name: d({
        en: 'What if we save less?',
        sv: 'Om vi sparar mindre?',
        ru: 'А если выгода меньше?',
      }),
      line: d({
        en: 'What if we save less than you expect?',
        sv: 'Om vi sparar mindre än ni tror?',
        ru: 'А если сэкономим меньше, чем вы думаете?',
      }),
      replies: [
        d({
          en: 'Let’s try your worst case.',
          sv: 'Vi provar ert värsta fall.',
          ru: 'Посчитаем худший вариант.',
        }),
        d({
          en: 'We can run the numbers again.',
          sv: 'Vi kan räkna igen.',
          ru: 'Можем пересчитать.',
        }),
        d({
          en: 'I can’t promise exact savings.',
          sv: 'Jag kan inte lova en exakt summa.',
          ru: 'Точную сумму не гарантирую.',
        }),
      ],
    },
    13: {
      name: d({ en: 'Only half use it', sv: 'Bara halva laget', ru: 'Только половина' }),
      line: d({
        en: 'What if only half the team uses it?',
        sv: 'Om bara halva teamet använder det?',
        ru: 'А если пользоваться будет только половина команды?',
      }),
      replies: [
        d({
          en: 'Let’s test it with half the team.',
          sv: 'Vi testar med halva teamet.',
          ru: 'Проверим на половине команды.',
        }),
        d({
          en: 'Then we should count on smaller savings.',
          sv: 'Då räknar vi med lägre besparingar.',
          ru: 'Тогда и экономия будет меньше.',
        }),
        d({
          en: 'We can start small and watch who uses it.',
          sv: 'Vi börjar smått och ser vilka som använder det.',
          ru: 'Начнём с малого и посмотрим, кто пользуется.',
        }),
      ],
    },
    14: {
      name: d({ en: 'Do it ourselves', sv: 'Göra det själva', ru: 'Сделать самим' }),
      line: d({
        en: 'Could we do this ourselves for less?',
        sv: 'Kan vi göra det billigare själva?',
        ru: 'Может, самим сделать дешевле?',
      }),
      replies: [
        d({
          en: 'Count the hours your team would lose.',
          sv: 'Räkna tiden ni skulle förlora.',
          ru: 'Учтите, сколько времени уйдёт у команды.',
        }),
        d({
          en: 'Let’s compare doing it yourselves with our price.',
          sv: 'Vi jämför era kostnader med vårt pris.',
          ru: 'Сравним ваши затраты с нашей ценой.',
        }),
        d({
          en: 'We’d need your costs to know.',
          sv: 'Vi behöver era kostnader först.',
          ru: 'Без ваших цифр трудно сказать.',
        }),
      ],
    },
    15: {
      name: d({ en: 'Check your math', sv: 'Kolla uträkningen', ru: 'Проверить расчёты' }),
      line: d({
        en: 'Can our team check your math?',
        sv: 'Kan vårt team kolla hur ni räknat?',
        ru: 'Наши ребята могут проверить расчёты?',
      }),
      replies: [
        d({
          en: 'Yes, see if you can find a mistake.',
          sv: 'Ja, se om ni hittar fel.',
          ru: 'Да, попробуйте найти ошибку.',
        }),
        d({
          en: 'Yes, I’ll share the numbers.',
          sv: 'Ja, jag delar siffrorna.',
          ru: 'Да, поделюсь цифрами.',
        }),
        d({
          en: 'Let’s check the estimates first.',
          sv: 'Vi kollar uppskattningarna först.',
          ru: 'Сначала сверим оценки.',
        }),
      ],
    },
    16: {
      name: d({ en: 'Any hidden fees?', sv: 'Några dolda avgifter?', ru: 'А скрытые платежи?' }),
      line: d({
        en: 'Is that the whole price, or are there hidden fees?',
        sv: 'Är det hela priset, eller finns det dolda avgifter?',
        ru: 'Это вся цена или есть скрытые платежи?',
      }),
      replies: [
        d({
          en: 'Everything is on page one.',
          sv: 'Allt står på första sidan.',
          ru: 'Всё на первой странице.',
        }),
        d({
          en: 'That’s the whole price. No surprises.',
          sv: 'Det är hela priset. Inga överraskningar.',
          ru: 'Это вся цена. Без сюрпризов.',
        }),
        d({
          en: 'I’ll write you a full list.',
          sv: 'Jag skriver en komplett lista.',
          ru: 'Составлю вам полный список.',
        }),
      ],
    },
    17: {
      name: d({ en: 'Prove me wrong', sv: 'Bevisa att jag har fel', ru: 'Переубедите меня' }),
      line: d({
        en: 'I don’t think this pays off. Prove me wrong.',
        sv: 'Jag tror inte att det lönar sig. Bevisa att jag har fel.',
        ru: 'По-моему, это не окупится. Переубедите меня.',
      }),
      replies: [
        d({ en: 'Challenge accepted.', sv: 'Utmaningen är antagen.', ru: 'Вызов принят.' }),
        d({
          en: 'Fair enough. Let’s count together.',
          sv: 'Rimligt. Vi räknar ihop.',
          ru: 'Справедливо. Посчитаем вместе.',
        }),
        d({
          en: 'Let me check the numbers first.',
          sv: 'Jag kollar siffrorna först.',
          ru: 'Сначала проверю цифры.',
        }),
      ],
    },
    18: {
      name: d({ en: 'Split the bill', sv: 'Dela på notan', ru: 'Счёт пополам' }),
      line: d({
        en: 'Could we split the starting cost?',
        sv: 'Kan vi dela på startkostnaden?',
        ru: 'Поделим расходы на запуск?',
      }),
      replies: [
        d({
          en: 'Then we split the savings too!',
          sv: 'Då delar vi på vinsten också!',
          ru: 'Тогда и экономию пополам!',
        }),
        d({
          en: 'Sounds fair. Let’s share it.',
          sv: 'Låter rättvist. Vi delar.',
          ru: 'Справедливо. Давайте поделим.',
        }),
        d({ en: 'Maybe a part of it.', sv: 'Kanske en del av den.', ru: 'Может быть, часть.' }),
      ],
    },
    19: {
      name: d({ en: 'We have no budget', sv: 'Vi har ingen budget', ru: 'У нас нет бюджета' }),
      line: d({
        en: 'We have no budget for this.',
        sv: 'Vi har ingen budget för det här.',
        ru: 'У нас на это нет бюджета.',
      }),
      replies: [
        d({
          en: 'Then who paid for the last one?',
          sv: 'Vem betalade det förra då?',
          ru: 'А кто платил за прошлое решение?',
        }),
        d({
          en: 'I hear you. What would free up some money?',
          sv: 'Jag förstår. Vad skulle kunna frigöra pengar?',
          ru: 'Понимаю. За счёт чего можно найти деньги?',
        }),
        d({
          en: 'Let’s look at a smaller start.',
          sv: 'Vi tittar på en mindre start.',
          ru: 'Давайте начнём с меньшего.',
        }),
      ],
    },
    // Check
    20: {
      name: d({ en: 'Same everywhere?', sv: 'Likadant överallt?', ru: 'Везде так же?' }),
      line: d({
        en: 'Can we get the same result everywhere?',
        sv: 'Får vi samma resultat överallt?',
        ru: 'А в других местах получится так же?',
      }),
      replies: [
        d({
          en: 'Let’s try the hardest site next.',
          sv: 'Vi testar på det svåraste stället.',
          ru: 'Проверим на самом сложном участке.',
        }),
        d({
          en: 'We can repeat the test with another team.',
          sv: 'Vi kan testa med ett team till.',
          ru: 'Повторим тест с другой командой.',
        }),
        d({
          en: 'One test can’t prove that yet.',
          sv: 'Ett test räcker inte för att veta.',
          ru: 'Одного теста мало, чтобы это обещать.',
        }),
      ],
    },
    21: {
      name: d({ en: 'Talk to a customer', sv: 'Prata med en kund', ru: 'Поговорить с клиентом' }),
      line: d({
        en: 'Can we talk to one of your customers?',
        sv: 'Kan vi prata med en av era kunder?',
        ru: 'Можно поговорить с вашим клиентом?',
      }),
      replies: [
        d({
          en: 'Ask them about their toughest week.',
          sv: 'Fråga om deras svåraste vecka.',
          ru: 'Спросите про самую сложную неделю.',
        }),
        d({
          en: 'I’ll ask a customer to call you.',
          sv: 'Jag ber en kund ringa er.',
          ru: 'Попрошу клиента вам позвонить.',
        }),
        d({
          en: 'I’ll need their permission first.',
          sv: 'Jag måste fråga om lov först.',
          ru: 'Сначала нужно его согласие.',
        }),
      ],
    },
    22: {
      name: d({ en: 'Let us try it', sv: 'Låt oss prova', ru: 'Дайте попробовать' }),
      line: d({
        en: 'Can we try it ourselves before we sign?',
        sv: 'Får vi prova själva innan vi skriver på?',
        ru: 'Можно самим попробовать до подписания?',
      }),
      replies: [
        d({
          en: 'Try it on the hardest job you have.',
          sv: 'Prova på ert svåraste jobb.',
          ru: 'Попробуйте на самой сложной задаче.',
        }),
        d({
          en: 'Yes, let’s plan a test.',
          sv: 'Ja, vi planerar ett test.',
          ru: 'Да, давайте устроим тест.',
        }),
        d({
          en: 'Let’s try one small job first.',
          sv: 'Vi provar med ett litet jobb först.',
          ru: 'Для начала возьмём одну задачу.',
        }),
      ],
    },
    23: {
      name: d({ en: 'Can we leave?', sv: 'Kan vi sluta?', ru: 'А если уйдём?' }),
      line: d({
        en: 'Can we take our data with us if we leave?',
        sv: 'Får vi med oss våra data om vi slutar?',
        ru: 'Сможем забрать данные, если уйдём?',
      }),
      replies: [
        d({
          en: 'Let’s test a full export.',
          sv: 'Vi testar att ta ut allt.',
          ru: 'Проверим выгрузку всех данных.',
        }),
        d({
          en: 'I’ll show you how to get a copy.',
          sv: 'Jag visar hur ni får en kopia.',
          ru: 'Покажу, как получить копию.',
        }),
        d({
          en: 'Let’s check which files you need.',
          sv: 'Vi kollar vilka filer ni behöver.',
          ru: 'Уточним, какие файлы нужны.',
        }),
      ],
    },
    24: {
      name: d({ en: 'Keep data safe', sv: 'Skydda våra uppgifter', ru: 'Защита данных' }),
      line: d({
        en: 'How do you keep our customers’ details safe?',
        sv: 'Hur skyddar ni våra kunders uppgifter?',
        ru: 'Как вы бережёте данные наших клиентов?',
      }),
      replies: [
        d({
          en: 'Ask your best expert to try to break in.',
          sv: 'Låt er bästa expert försöka ta sig in.',
          ru: 'Пусть ваш лучший специалист попробует нас взломать.',
        }),
        d({
          en: 'I’ll show you our safety rules.',
          sv: 'Jag visar våra säkerhetsregler.',
          ru: 'Покажу наши правила безопасности.',
        }),
        d({
          en: 'Let me check what we’ve tested so far.',
          sv: 'Jag kollar vad vi har testat hittills.',
          ru: 'Уточню, что мы уже проверили.',
        }),
      ],
    },
    25: {
      name: d({ en: 'Plan B', sv: 'Plan B', ru: 'План Б' }),
      line: d({
        en: 'If the launch fails, how do we go back?',
        sv: 'Om starten misslyckas, hur går vi tillbaka?',
        ru: 'Как всё вернуть, если запуск сорвётся?',
      }),
      replies: [
        d({
          en: 'Let’s practise switching back.',
          sv: 'Vi övar på att byta tillbaka.',
          ru: 'Давайте отрепетируем возврат.',
        }),
        d({
          en: 'We can keep the old system ready.',
          sv: 'Vi håller det gamla systemet redo.',
          ru: 'Оставим старую систему наготове.',
        }),
        d({
          en: 'We should back everything up first.',
          sv: 'Vi bör spara en kopia av allt först.',
          ru: 'Сначала сделаем резервную копию.',
        }),
      ],
    },
    26: {
      name: d({ en: 'Put it in writing', sv: 'Skriv ner det', ru: 'Дайте письменно' }),
      line: d({
        en: 'Sounds good. Can I have that in writing?',
        sv: 'Låter bra. Kan jag få det skriftligt?',
        ru: 'Звучит хорошо. Можно это в письменном виде?',
      }),
      replies: [
        d({
          en: 'My word is good, but sure.',
          sv: 'Mitt ord gäller, men visst.',
          ru: 'Моё слово крепкое, но хорошо.',
        }),
        d({
          en: 'Of course. You’ll have it today.',
          sv: 'Självklart. Du får det i dag.',
          ru: 'Конечно. Сегодня же пришлю.',
        }),
        d({
          en: 'I’ll check the wording first.',
          sv: 'Jag kollar formuleringen först.',
          ru: 'Сначала проверю формулировки.',
        }),
      ],
    },
    27: {
      name: d({ en: 'Surprise test', sv: 'Överraskningstest', ru: 'Внезапная проверка' }),
      line: d({
        en: 'Let’s test it right now, with my messiest example.',
        sv: 'Vi testar nu direkt, med mitt stökigaste exempel.',
        ru: 'Проверим прямо сейчас, на самом запутанном примере.',
      }),
      replies: [
        d({
          en: 'That’s not fair, but fine.',
          sv: 'Inte rättvist, men okej.',
          ru: 'Нечестно, но ладно.',
        }),
        d({
          en: 'Bring it on. Let’s see together.',
          sv: 'Kör! Vi ser ihop.',
          ru: 'Давайте! Посмотрим вместе.',
        }),
        d({
          en: 'Can we start with an easy one?',
          sv: 'Kan vi börja med ett enkelt?',
          ru: 'Может, начнём с простого?',
        }),
      ],
    },
    28: {
      name: d({ en: 'Let my team try', sv: 'Låt mitt team prova', ru: 'Пусть попробует команда' }),
      line: d({
        en: 'Let my team play with it for a day.',
        sv: 'Låt mitt team leka med det en dag.',
        ru: 'Дайте моей команде денёк с этим поиграть.',
      }),
      replies: [
        d({
          en: 'Only if they tell me what they think.',
          sv: 'Bara om de säger vad de tycker.',
          ru: 'Только пусть скажут, что думают.',
        }),
        d({
          en: 'Great idea. I’ll help them start.',
          sv: 'Bra idé. Jag hjälper dem i gång.',
          ru: 'Отличная идея. Помогу им начать.',
        }),
        d({
          en: 'Two people first, then the rest.',
          sv: 'Två personer först, sen resten.',
          ru: 'Сначала двое, потом остальные.',
        }),
      ],
    },
    29: {
      name: d({
        en: 'Show me a bad review',
        sv: 'Visa ett dåligt omdöme',
        ru: 'Покажите плохой отзыв',
      }),
      line: d({
        en: 'Everyone shows the good ones. Show me your worst review.',
        sv: 'Alla visar de bra. Visa ert sämsta omdöme.',
        ru: 'Хорошие показывают все. Покажите самый плохой.',
      }),
      replies: [
        d({
          en: 'Only if you show me yours.',
          sv: 'Bara om du visar ert.',
          ru: 'Только если и вы покажете свой.',
        }),
        d({
          en: 'Sure. Here’s what we learned from it.',
          sv: 'Visst. Det här lärde vi oss av det.',
          ru: 'Конечно. Вот чему он нас научил.',
        }),
        d({
          en: 'I’ll have to look for one.',
          sv: 'Jag får leta upp ett.',
          ru: 'Придётся поискать.',
        }),
      ],
    },
    // Price
    30: {
      name: d({ en: 'What about this?', sv: 'Vad sägs om det här?', ru: 'А если так?' }),
      line: d({
        en: 'What about {{price}} a year?',
        sv: 'Vad sägs om {{price}} om året?',
        ru: 'А если {{price}} в год?',
      }),
    },
    31: {
      name: d({ en: 'A smaller job', sv: 'Ett mindre jobb', ru: 'Работа поменьше' }),
      line: d({
        en: 'For a smaller job, how about {{price}} a year?',
        sv: 'För ett mindre jobb, vad sägs om {{price}} om året?',
        ru: 'За меньший объём предлагаю {{price}} в год?',
      }),
    },
    32: {
      name: d({ en: 'My best offer', sv: 'Mitt bästa bud', ru: 'Моё лучшее предложение' }),
      line: d({
        en: 'My best offer is {{price}} a year.',
        sv: 'Mitt bästa bud är {{price}} om året.',
        ru: 'Моё лучшее предложение — {{price}} в год.',
      }),
    },
    33: {
      name: d({ en: 'Pay later', sv: 'Betala senare', ru: 'Заплатить позже' }),
      line: d({
        en: 'Can we change the payment date and do {{price}} a year?',
        sv: 'Kan vi ändra betaldag och ta {{price}} om året?',
        ru: 'Поменяем дату оплаты и договоримся на {{price}} в год?',
      }),
    },
    34: {
      name: d({ en: 'Freeze the price', sv: 'Lås priset', ru: 'Закрепить цену' }),
      line: d({
        en: 'Could you lock in {{price}} a year?',
        sv: 'Kan ni låsa priset på {{price}} om året?',
        ru: 'Зафиксируем цену на уровне {{price}} в год?',
      }),
    },
    35: {
      name: d({ en: 'Help us start', sv: 'Hjälp oss i gång', ru: 'Помочь начать' }),
      line: d({
        en: 'With help getting started, would you take {{price}} a year?',
        sv: 'Med starthjälp, tar ni {{price}} om året?',
        ru: 'С помощью при запуске согласитесь на {{price}} в год?',
      }),
    },
    36: {
      name: d({ en: 'Meet in the middle', sv: 'Mötas på mitten', ru: 'Встретимся посередине' }),
      line: d({
        en: 'Let’s meet in the middle: {{price}} a year.',
        sv: 'Vi möts på mitten: {{price}} om året.',
        ru: 'Давайте встретимся посередине: {{price}} в год.',
      }),
    },
    37: {
      name: d({ en: 'Take it or leave it', sv: 'Ta det eller låt bli', ru: 'Да или нет' }),
      line: d({
        en: '{{price}} a year. Take it or leave it.',
        sv: '{{price}} om året. Ta det eller låt bli.',
        ru: '{{price}} в год. Да или нет.',
      }),
    },
    38: {
      name: d({
        en: 'Bigger order, better price',
        sv: 'Mer för pengarna',
        ru: 'Больше заказ — лучше цена',
      }),
      line: d({
        en: 'If we order more, can we get {{price}} a year?',
        sv: 'Om vi beställer mer, kan vi få det för {{price}} om året?',
        ru: 'Закажем больше — отдадите за {{price}} в год?',
      }),
    },
    39: {
      name: d({
        en: 'A rival offered less',
        sv: 'En annan är billigare',
        ru: 'Другие дают дешевле',
      }),
      line: d({
        en: 'Someone else offered us {{price}} a year.',
        sv: 'En annan har erbjudit oss {{price}} om året.',
        ru: 'Нам уже предложили за {{price}} в год.',
      }),
    },
    // Sign
    40: {
      name: d({
        en: 'Sign at this price',
        sv: 'Skriv på för det priset',
        ru: 'Подписать по этой цене',
      }),
      line: d({
        en: 'Can we sign for {{price}} a year?',
        sv: 'Kan vi skriva på för {{price}} per år?',
        ru: 'Подпишем за {{price}} в год?',
      }),
    },
    41: {
      name: d({ en: 'Both teams sign', sv: 'Båda teamen skriver på', ru: 'Подпишут обе команды' }),
      line: d({
        en: 'Shall we get both teams to sign?',
        sv: 'Ska vi be båda teamen skriva på?',
        ru: 'Попросим обе команды подписать?',
      }),
    },
    42: {
      name: d({ en: 'Sign today?', sv: 'Skriva på i dag?', ru: 'Подпишем сегодня?' }),
      line: d({ en: 'Can we sign today?', sv: 'Kan vi skriva på i dag?', ru: 'Подпишем сегодня?' }),
    },
    43: {
      name: d({ en: 'Shall we go?', sv: 'Ska vi köra?', ru: 'По рукам?' }),
      line: d({ en: 'Shall we go for it?', sv: 'Ska vi köra?', ru: 'Ну что, по рукам?' }),
    },
    44: {
      name: d({ en: 'Everything is in', sv: 'Allt är med', ru: 'Всё учтено' }),
      line: d({
        en: 'The work sounds right. Will you sign?',
        sv: 'Jobbet låter bra. Skriver ni på?',
        ru: 'Объём работ нас устраивает. Подпишете?',
      }),
    },
    45: {
      name: d({ en: 'Ask the boss', sv: 'Fråga chefen', ru: 'Спросить начальника' }),
      line: d({
        en: 'Can I take this to my boss for a final yes?',
        sv: 'Kan jag be chefen om ett sista ja?',
        ru: 'Могу передать это директору на подпись?',
      }),
    },
    46: {
      name: d({ en: 'Start Monday', sv: 'Börja på måndag', ru: 'Начать в понедельник' }),
      line: d({
        en: 'If we sign today, can you start on Monday?',
        sv: 'Om vi skriver på i dag, kan ni börja på måndag?',
        ru: 'Если подпишем сегодня, начнёте в понедельник?',
      }),
    },
    47: {
      name: d({ en: 'Let’s shake on it', sv: 'Vi tar i hand', ru: 'По рукам прямо сейчас' }),
      line: d({
        en: 'Shall we shake on it right now?',
        sv: 'Ska vi ta i hand på det nu direkt?',
        ru: 'Ударим по рукам прямо сейчас?',
      }),
    },
    48: {
      name: d({ en: 'Sleep on it', sv: 'Sova på saken', ru: 'Утро вечера мудренее' }),
      line: d({
        en: 'It looks right. I’ll sleep on it and sign if it still feels good.',
        sv: 'Det ser rätt ut. Jag sover på saken och skriver på om det fortfarande känns bra.',
        ru: 'Всё выглядит верно. Переспим с этой мыслью, и если не передумаем, подпишем.',
      }),
    },
    49: {
      name: d({ en: 'One more thing…', sv: 'En sak till …', ru: 'И ещё кое-что…' }),
      line: d({
        en: 'We’ll sign. Oh, just one more thing, for free?',
        sv: 'Vi skriver på. Åh, bara en sak till, gratis?',
        ru: 'Подпишем. Ах да, ещё одна мелочь, бесплатно?',
      }),
    },
    // Luck cards
    50: {
      name: d({ en: 'Check it together', sv: 'Kolla ihop', ru: 'Проверить вместе' }),
      line: d({
        en: 'Let’s check the results before we switch.',
        sv: 'Vi kollar resultatet före bytet.',
        ru: 'Давайте проверим результат до перехода.',
      }),
      replies: [
        d({
          en: 'Pick your hardest test.',
          sv: 'Välj ert svåraste test.',
          ru: 'Выберите самый сложный тест.',
        }),
        d({
          en: 'Yes, let’s check them together.',
          sv: 'Ja, vi kollar ihop.',
          ru: 'Да, проверим вместе.',
        }),
        d({
          en: 'We can start with one example.',
          sv: 'Vi börjar med ett exempel.',
          ru: 'Начнём с одного примера.',
        }),
      ],
      good: d({
        en: 'It works even better than you hoped!',
        sv: 'Det fungerar ännu bättre än du hoppades!',
        ru: 'Работает даже лучше, чем вы надеялись!',
      }),
      bad: d({
        en: 'The test takes Alex all night.',
        sv: 'Testet tar hela natten för Alex.',
        ru: 'Алекс возится с проверкой всю ночь.',
      }),
    },
    51: {
      name: d({ en: 'Book a checkup', sv: 'Boka en koll', ru: 'Назначить проверку' }),
      line: d({
        en: 'Can we put a checkup in the deal?',
        sv: 'Kan vi lägga in en uppföljning?',
        ru: 'Включим проверку в договор?',
      }),
      replies: [
        d({
          en: 'Let’s set a date now.',
          sv: 'Vi bokar datum nu.',
          ru: 'Давайте сразу выберем дату.',
        }),
        d({
          en: 'Yes, let’s add a review.',
          sv: 'Ja, vi lägger in en uppföljning.',
          ru: 'Да, добавим проверку.',
        }),
        d({
          en: 'Let’s agree what to check first.',
          sv: 'Vi bestämmer vad vi ska kolla först.',
          ru: 'Сначала решим, что проверять.',
        }),
      ],
      good: d({
        en: 'The date suits everyone.',
        sv: 'Datumet passar alla.',
        ru: 'Дата подошла всем.',
      }),
      bad: d({
        en: 'Nobody can agree on a date.',
        sv: 'Ingen kan enas om ett datum.',
        ru: 'О дате так и не договорились.',
      }),
    },
    52: {
      name: d({ en: 'Toss a coin', sv: 'Singla slant', ru: 'Подбросить монетку' }),
      line: d({
        en: 'Heads we go on, tails we go home?',
        sv: 'Krona så fortsätter vi, klave så går vi hem?',
        ru: 'Орёл — продолжаем, решка — по домам?',
      }),
      replies: [
        d({
          en: 'I don’t leave deals to luck.',
          sv: 'Jag lämnar inte affärer åt slumpen.',
          ru: 'Я не доверяю сделки случаю.',
        }),
        d({ en: 'Ha! Toss it.', sv: 'Ha! Singla.', ru: 'Ха! Бросайте.' }),
        d({
          en: 'Let’s keep talking instead.',
          sv: 'Vi pratar hellre vidare.',
          ru: 'Давайте лучше поговорим.',
        }),
      ],
      good: d({
        en: 'Heads! You both laugh.',
        sv: 'Krona! Ni skrattar båda.',
        ru: 'Орёл! Вы оба смеётесь.',
      }),
      bad: d({
        en: 'Tails. Your boss saw that.',
        sv: 'Klave. Chefen såg det där.',
        ru: 'Решка. И это видел начальник.',
      }),
    },
    53: {
      name: d({ en: 'Black cat', sv: 'Svart katt', ru: 'Чёрная кошка' }),
      line: d({
        en: 'I have a funny feeling about this.',
        sv: 'Jag har en konstig känsla om det här.',
        ru: 'Есть у меня странное предчувствие.',
      }),
      replies: [
        d({
          en: 'Feelings aren’t numbers.',
          sv: 'Känslor är inga siffror.',
          ru: 'Предчувствие — не цифры.',
        }),
        d({ en: 'Tell me about it.', sv: 'Berätta om den.', ru: 'Расскажите о нём.' }),
        d({ en: 'Then let’s slow down.', sv: 'Då saktar vi ner.', ru: 'Тогда не будем спешить.' }),
      ],
      good: d({
        en: 'The cat purrs. All is well.',
        sv: 'Katten spinner. Allt är bra.',
        ru: 'Кошка мурлычет. Всё хорошо.',
      }),
      bad: d({
        en: 'The cat hisses. Alex looks hurt.',
        sv: 'Katten fräser. Alex ser sårad ut.',
        ru: 'Кошка шипит. Алекс обиделся.',
      }),
    },
    54: {
      name: d({ en: 'Knock on wood', sv: 'Ta i trä', ru: 'Постучать по дереву' }),
      line: d({
        en: 'Nothing has gone wrong so far. Knock on wood!',
        sv: 'Inget har gått fel än. Ta i trä!',
        ru: 'Пока всё идёт хорошо. Постучим по дереву!',
      }),
      replies: [
        d({ en: 'Why would it?', sv: 'Varför skulle det?', ru: 'А что может случиться?' }),
        d({
          en: 'Ha! Let’s keep it that way.',
          sv: 'Ha! Så ska det förbli.',
          ru: 'Ха! Пусть так и будет.',
        }),
        d({
          en: 'Let’s double-check anyway.',
          sv: 'Vi dubbelkollar ändå.',
          ru: 'Всё же перепроверим.',
        }),
      ],
      good: d({
        en: 'Your luck holds, and Alex tells you a secret.',
        sv: 'Turen håller i sig, och Alex avslöjar en hemlighet.',
        ru: 'Удача с вами: Алекс проговорился.',
      }),
      bad: d({
        en: 'You jinxed it. And you said too much.',
        sv: 'Där försvann turen. Och du sa för mycket.',
        ru: 'Сглазили. И сами сболтнули лишнего.',
      }),
    },
    55: {
      name: d({ en: 'Open the box', sv: 'Öppna lådan', ru: 'Открыть коробку' }),
      line: d({
        en: 'I have a surprise for you.',
        sv: 'Jag har en överraskning till dig.',
        ru: 'У меня для вас сюрприз.',
      }),
      replies: [
        d({
          en: 'I don’t like surprises.',
          sv: 'Jag gillar inte överraskningar.',
          ru: 'Не люблю сюрпризы.',
        }),
        d({ en: 'Ooh, what is it?', sv: 'Åh, vad är det?', ru: 'О, какой?' }),
        d({ en: 'Is it a good one?', sv: 'Är det en bra en?', ru: 'А он хороший?' }),
      ],
      good: d({
        en: 'It’s cake! Everyone loves cake.',
        sv: 'Det är tårta! Alla älskar tårta.',
        ru: 'Это торт! Торты любят все.',
      }),
      bad: d({
        en: 'It’s last year’s unpaid bill.',
        sv: 'Det är förra årets obetalda räkning.',
        ru: 'Это прошлогодний неоплаченный счёт.',
      }),
    },
  },
];

export function wordsOf(side: Side, card: number): CardWords {
  const words = cardWords[side][card];
  if (!words) {
    throw new Error(`Card ${card} of side ${side} has no words`);
  }
  return words;
}
