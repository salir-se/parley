// The rules on one page. The same text is in docs/Parley-R*.md.
import { d } from '../../i18n';
import type { Text } from '../../i18n';

export interface RuleSection {
  heading: Text;
  text?: Text;
  /** Things to do, in this order. */
  steps?: readonly Text[];
  points?: readonly Text[];
}

export const ruleSections: readonly RuleSection[] = [
  {
    heading: d({ en: 'The idea', sv: 'Idén', ru: 'В чём суть' }),
    text: d({
      en: 'You’re selling or buying. Every card is something you can say. <b>Get a deal both of you can live with, before the rounds run out.</b> No deal usually means no points.',
      sv: 'Du säljer eller köper. Varje kort är något du kan säga. <b>Hitta en affär som funkar för er båda innan rundorna tar slut.</b> Ingen affär ger oftast inga poäng.',
      ru: 'Вы продаёте или покупаете. Каждая карта — это реплика. <b>Найдите сделку, которая устроит обоих, пока не кончились раунды.</b> Нет сделки — обычно нет и очков.',
    }),
  },
  {
    heading: d({ en: 'Your turn', sv: 'Ditt drag', ru: 'Ваш ход' }),
    steps: [
      d({
        en: 'Pick a reply to what you just heard: <b>Push back</b>, <b>I hear you</b> or <b>Play it safe</b>. The very first turn has no reply.',
        sv: 'Välj hur du svarar på det du nyss hörde: <b>Säg emot</b>, <b>Jag hör dig</b> eller <b>Ta det lugnt</b>. Det allra första draget har inget svar.',
        ru: 'Выберите, как ответить на то, что услышали: <b>Возразить</b>, <b>Понимаю</b> или <b>Осторожно</b>. На самом первом ходу отвечать не нужно.',
      }),
      d({
        en: 'Pick a card and read what you’ll say. The numbers show what it does.',
        sv: 'Välj ett kort och läs vad du kommer att säga. Siffrorna visar vad som händer.',
        ru: 'Выберите карту и прочитайте свою реплику. Числа показывают, что изменится.',
      }),
      d({
        en: 'Press <b>Play turn</b>. You draw a new card from the same pile.',
        sv: 'Tryck på <b>Spela drag</b>. Du får ett nytt kort ur samma hög.',
        ru: 'Нажмите <b>Сыграть ход</b>. Вы возьмёте новую карту из той же стопки.',
      }),
    ],
  },
  {
    heading: d({ en: 'The piles', sv: 'Högarna', ru: 'Стопки' }),
    points: [
      d({
        en: '<b>Ask</b> or <b>Needs</b>: find a clue about the other side.',
        sv: '<b>Fråga</b> eller <b>Behov</b>: hitta en ledtråd om motparten.',
        ru: '<b>Вопрос</b> или <b>Нужды</b>: узнайте что-нибудь о другой стороне.',
      }),
      d({
        en: '<b>Benefit</b> or <b>Costs</b>: talk about what it’s worth. You find a clue here too.',
        sv: '<b>Nytta</b> eller <b>Kostnader</b>: prata om vad det är värt. Även här får du en ledtråd.',
        ru: '<b>Польза</b> или <b>Расходы</b>: обсудите, чего это стоит. Здесь тоже можно получить подсказку.',
      }),
      d({
        en: '<b>Proof</b> or <b>Check</b>: show that it works, or ask to see it. Worries go down.',
        sv: '<b>Bevis</b> eller <b>Kolla</b>: visa att det funkar, eller be att få se. Oron minskar.',
        ru: '<b>Факты</b> или <b>Проверка</b>: покажите, что всё работает, или попросите показать. Тревоги станет меньше.',
      }),
      d({
        en: '<b>Price</b>: name a price and how to pay.',
        sv: '<b>Pris</b>: föreslå ett pris och hur det ska betalas.',
        ru: '<b>Цена</b>: назовите цену и способ оплаты.',
      }),
      d({
        en: '<b>Sign</b>: ask for a yes. They answer on their next turn.',
        sv: '<b>Skriv på</b>: be om ett ja. Motparten svarar i sitt nästa drag.',
        ru: '<b>Подпись</b>: попросите согласия. Вам ответят следующим ходом.',
      }),
    ],
  },
  {
    heading: d({ en: 'Your secret limits', sv: 'Dina hemliga gränser', ru: 'Ваши тайные границы' }),
    text: d({
      en: 'You have a price limit, a risk limit and a trust limit. <b>More trust is good. Less risk is good.</b> The star shows a wish: get it, and the deal is worth more to you.',
      sv: 'Du har en gräns för pris, en för risk och en för förtroende. <b>Mer förtroende är bra. Mindre risk är bra.</b> Stjärnan visar en önskan. Får du igenom den blir affären mer värd för dig.',
      ru: 'У вас есть предел по цене, по риску и по доверию. <b>Больше доверия — хорошо. Меньше риска — хорошо.</b> Звезда показывает желание: если оно исполнится, сделка станет для вас выгоднее.',
    }),
  },
  {
    heading: d({ en: 'How to sign', sv: 'Så skriver ni på', ru: 'Как подписать' }),
    text: d({
      en: 'You need four things: proof has been discussed, a price is on the table, the price fits both limits, and nobody is too worried or too distrustful. Then play <b>Sign</b>. The other side presses <b>Sign deal</b>.',
      sv: 'Fyra saker behövs: ni har pratat om bevis, det finns ett pris på bordet, priset ryms inom bådas gränser och ingen är för orolig eller misstänksam. Spela då <b>Skriv på</b>. Motparten trycker på <b>Skriv på</b> för att säga ja.',
      ru: 'Нужны четыре вещи: факты обсудили, цена названа, она подходит обоим, и никто не слишком встревожен и не потерял доверие. Тогда сыграйте <b>Подпись</b>. Другая сторона нажмёт <b>Подписать</b>.',
    }),
  },
  {
    heading: d({
      en: 'When it goes wrong',
      sv: 'När det går snett',
      ru: 'Если что-то пошло не так',
    }),
    points: [
      d({
        en: '<b>Too risky:</b> you get one turn to bring your risk back down.',
        sv: '<b>För riskabelt:</b> du får ett drag på dig att sänka din risk.',
        ru: '<b>Слишком рискованно:</b> у вас один ход, чтобы снизить свой риск.',
      }),
      d({
        en: '<b>No trust left:</b> the game ends at once.',
        sv: '<b>Förtroendet är slut:</b> spelet tar slut direkt.',
        ru: '<b>Доверие кончилось:</b> игра сразу заканчивается.',
      }),
      d({
        en: '<b>Time’s up:</b> ask to sign while there’s still a turn left to answer.',
        sv: '<b>Tiden är ute:</b> be om underskrift medan det finns ett drag kvar att svara på.',
        ru: '<b>Время вышло:</b> просите подпись, пока остаётся ход для ответа.',
      }),
      d({
        en: '<b>Surprise!</b> Once per game something happens that nobody planned.',
        sv: '<b>Oj!</b> En gång per spel händer något som ingen hade planerat.',
        ru: '<b>Сюрприз!</b> Один раз за игру случается то, чего никто не ждал.',
      }),
    ],
  },
  {
    heading: d({
      en: 'Twenty kinds of talks',
      sv: 'Tjugo sorters samtal',
      ru: 'Двадцать видов переговоров',
    }),
    text: d({
      en: 'Every story has its own challenge, and stars show how hard it is. <b>Play now</b> starts easy and moves on as you close deals.',
      sv: 'Varje berättelse har sin egen utmaning, och stjärnorna visar hur svår den är. <b>Spela nu</b> börjar lätt och går vidare när du gör affärer.',
      ru: 'В каждой истории своя трудность, а звёзды показывают, насколько она сложна. <b>Играть</b> начинает с простых и ведёт дальше, когда вы заключаете сделки.',
    }),
    points: [
      d({
        en: '<b>Friendly buyer:</b> don’t give away a discount nobody asked for.',
        sv: '<b>Vänlig köpare:</b> ge inte en rabatt som ingen bett om.',
        ru: '<b>Дружелюбный покупатель:</b> не дарите скидку, о которой никто не просил.',
      }),
      d({
        en: '<b>Bargain hunter:</b> ask what it’s worth before you talk price.',
        sv: '<b>Prisjägare:</b> fråga vad det är värt innan du pratar pris.',
        ru: '<b>Охотник за скидками:</b> узнайте, насколько это ценно, прежде чем говорить о цене.',
      }),
      d({
        en: '<b>Burned before:</b> ask something first, or trust drops.',
        sv: '<b>Bränd förut:</b> fråga något först, annars sjunker förtroendet.',
        ru: '<b>Уже обжигались:</b> сначала спросите, иначе доверие упадёт.',
      }),
      d({
        en: '<b>Worried buyer:</b> show proof first, or the worry grows.',
        sv: '<b>Orolig köpare:</b> visa bevis först, annars växer oron.',
        ru: '<b>Тревожный покупатель:</b> сначала факты, иначе тревога вырастет.',
      }),
      d({
        en: '<b>In a rush:</b> late questions cost you.',
        sv: '<b>Har bråttom:</b> sena frågor kostar.',
        ru: '<b>Нужно срочно:</b> поздние вопросы обойдутся дорого.',
      }),
      d({
        en: '<b>Busy crew:</b> pushing back raises your own risk.',
        sv: '<b>Fullt upp för teamet:</b> att säga emot höjer din egen risk.',
        ru: '<b>Команда загружена:</b> споры повышают ваш собственный риск.',
      }),
      d({
        en: '<b>A rival offer:</b> show what makes you better before you talk price.',
        sv: '<b>Konkurrent i bilden:</b> visa vad som gör dig bättre innan du pratar pris.',
        ru: '<b>Есть конкурент:</b> покажите, чем вы лучше, и только потом говорите о цене.',
      }),
      d({
        en: '<b>Gone quiet:</b> don’t push a silent buyer. Ask one easy question.',
        sv: '<b>Tyst köpare:</b> pressa inte den som är tyst. Ställ en enkel fråga.',
        ru: '<b>Молчаливый покупатель:</b> не давите на того, кто молчит. Задайте простой вопрос.',
      }),
      d({
        en: '<b>Maybe no deal:</b> find the price limit. If nothing fits, <b>Walk away</b> and score for it.',
        sv: '<b>Kanske ingen affär:</b> hitta prisgränsen. Om inget passar, välj <b>Avbryt</b> och få poäng för det.',
        ru: '<b>Может, и не судьба:</b> узнайте предел цены. Если ничего не подходит, выберите <b>Выйти из сделки</b> и получите очки.',
      }),
      d({
        en: '<b>Big order later:</b> a promise isn’t money. Trade a discount for payment now.',
        sv: '<b>Stor order sen:</b> ett löfte är inga pengar. Byt rabatt mot betalning nu.',
        ru: '<b>Большой заказ потом:</b> обещание — не деньги. Меняйте скидку на оплату сейчас.',
      }),
      d({
        en: '<b>Overcharged customer:</b> say “I hear you” first. Never argue.',
        sv: '<b>Fick för hög räkning:</b> säg ”Jag hör dig” först. Säg aldrig emot.',
        ru: '<b>Списали лишнее:</b> сначала «Понимаю». Никогда не спорьте.',
      }),
      d({
        en: '<b>The middleman:</b> find out who decides before you name a price.',
        sv: '<b>Mellanhanden:</b> ta reda på vem som bestämmer innan du nämner ett pris.',
        ru: '<b>Посредник:</b> узнайте, кто решает, и только потом называйте цену.',
      }),
      d({
        en: '<b>Cash back:</b> agree on the result first, then the money.',
        sv: '<b>Pengar tillbaka:</b> kom överens om resultatet först, sedan om pengarna.',
        ru: '<b>Кэшбэк:</b> сначала договоритесь о результате, потом о деньгах.',
      }),
      d({
        en: '<b>Same discount again:</b> show what they got before you touch the price.',
        sv: '<b>Samma rabatt igen:</b> visa vad de fick innan du rör priset.',
        ru: '<b>Снова скидка:</b> покажите, что клиент получил, прежде чем трогать цену.',
      }),
      d({
        en: '<b>Not the whole story:</b> ask twice before you name a price.',
        sv: '<b>Inte hela sanningen:</b> fråga två gånger innan du nämner ett pris.',
        ru: '<b>Это ещё не всё:</b> спросите дважды, прежде чем называть цену.',
      }),
      d({
        en: '<b>Prove it here:</b> ask what the test must show, then show it.',
        sv: '<b>Visa det här hos oss:</b> fråga vad testet måste visa och visa det sedan.',
        ru: '<b>Докажите у нас:</b> спросите, что должна показать проверка, а потом показывайте.',
      }),
      d({
        en: '<b>Too big a bite:</b> offer to start small.',
        sv: '<b>För mycket på en gång:</b> föreslå att ni börjar smått.',
        ru: '<b>Слишком много сразу:</b> предложите начать с малого.',
      }),
      d({
        en: '<b>Bad news first:</b> show the problem in your first two turns.',
        sv: '<b>Dåliga nyheter först:</b> visa problemet i dina två första drag.',
        ru: '<b>Сначала плохая новость:</b> покажите проблему в первые два хода.',
      }),
      d({
        en: '<b>Who pays until then?</b> agree on payment now, not later.',
        sv: '<b>Vem betalar så länge?</b> kom överens om betalning nu, inte sen.',
        ru: '<b>А пока платит кто?</b> договоритесь об оплате сейчас, а не потом.',
      }),
      d({
        en: '<b>Just one more thing:</b> don’t answer “I hear you” when she asks for more.',
        sv: '<b>Bara en sak till:</b> svara inte ”Jag hör dig” när hon vill ha mer.',
        ru: '<b>Ещё кое-что:</b> не отвечайте «Понимаю», когда она просит больше.',
      }),
    ],
  },
  {
    heading: d({
      en: 'Plan before you talk',
      sv: 'Planera innan du pratar',
      ru: 'Сначала план, потом слова',
    }),
    steps: [
      d({
        en: 'Open <b>What if?</b> before you play. It’s free.',
        sv: 'Öppna <b>Tänk om?</b> innan du spelar. Det är gratis.',
        ru: 'Откройте <b>А что, если?</b> до хода. Это бесплатно.',
      }),
      d({
        en: 'Pick what you’d say. Then the tree shows a score for every choice.',
        sv: 'Välj vad du skulle säga. Sedan visar trädet poäng för varje val.',
        ru: 'Выберите, что сказать. Дерево покажет очки за каждый вариант.',
      }),
      d({
        en: 'See what the other side will probably answer, and have your next card ready.',
        sv: 'Se vad motparten troligen svarar och ha nästa kort redo.',
        ru: 'Посмотрите, что вам, скорее всего, ответят, и приготовьте следующую карту.',
      }),
      d({
        en: 'Watch the four lights: <b>proof, price, trust, calm</b>. A deal needs them all.',
        sv: 'Håll koll på de fyra lamporna: <b>bevis, pris, förtroende, lugn</b>. En affär behöver alla.',
        ru: 'Следите за четырьмя огоньками: <b>факты, цена, доверие, спокойствие</b>. Для сделки нужны все.',
      }),
    ],
  },
  {
    heading: d({ en: 'Score, up to 100', sv: 'Poäng, högst 100', ru: 'Очки, максимум 100' }),
    points: [
      d({
        en: '<b>40</b> for asking before you talk price: 20 for each side',
        sv: '<b>40</b> för att fråga innan ni pratar pris: 20 per sida',
        ru: '<b>40</b> за вопрос до разговора о цене: по 20 каждой стороне',
      }),
      d({
        en: '<b>25</b> for how much you win together',
        sv: '<b>25</b> för hur mycket ni vinner ihop',
        ru: '<b>25</b> за общую выгоду',
      }),
      d({
        en: '<b>20</b> for a fair split',
        sv: '<b>20</b> för en rättvis delning',
        ru: '<b>20</b> за честный раздел',
      }),
      d({
        en: '<b>10</b> for trust at the end',
        sv: '<b>10</b> för förtroendet på slutet',
        ru: '<b>10</b> за доверие в конце',
      }),
      d({
        en: '<b>5</b> for not using too many cards',
        sv: '<b>5</b> för att inte använda för många kort',
        ru: '<b>5</b> за то, что не потратили слишком много карт',
      }),
    ],
  },
  {
    heading: d({ en: 'Good to know', sv: 'Bra att veta', ru: 'Полезно знать' }),
    points: [
      d({
        en: '<b>Listen</b> saves a card but uses your turn. If they just listened, you have to say something.',
        sv: '<b>Lyssna</b> sparar ett kort men kostar ditt drag. Om motparten nyss lyssnade måste du säga något.',
        ru: '<b>Слушать</b> — сберечь карту, но потратить ход. Если собеседник только что слушал, теперь говорить вам.',
      }),
      d({
        en: 'Every card is different. The box on the card says when it works best. Play one and you draw a new one from the same stack.',
        sv: 'Alla kort är olika. Rutan på kortet säger när det funkar bäst. Spela ett så drar du ett nytt ur samma hög.',
        ru: 'Все карты разные. В рамке на карте написано, когда она работает лучше всего. Сыграли карту — берёте новую из той же стопки.',
      }),
      d({
        en: 'Clues and proof earn you <b>luck cards</b>. They work once and bring good or bad luck. Every clue you hold improves your odds.',
        sv: 'Ledtrådar och bevis ger dig <b>turkort</b>. De funkar en gång och ger tur eller otur. Varje ledtråd du har höjer chansen.',
        ru: 'За подсказки и факты дают <b>карты удачи</b>. Они играются один раз и приносят удачу или неудачу. Каждая ваша подсказка повышает шанс.',
      }),
      d({
        en: '<b>Tricks</b> like “Last chance!” feel good now and hurt on your next turn. Each one costs 6 points if you sign.',
        sv: '<b>Trick</b> som ”Sista chansen!” känns bra nu men slår tillbaka i ditt nästa drag. Varje trick kostar 6 poäng om ni skriver på.',
        ru: '<b>Уловки</b> вроде «Последний шанс!» приятны сейчас, но аукнутся на следующем ходу. Каждая стоит 6 очков при подписании.',
      }),
    ],
  },
];
