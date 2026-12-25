// The guide behind the help button. It uses made-up prices and example hands only,
// and never reads or changes a live match.
//
// Each page is a function of `ui`, the building blocks from ui.js, and the guide's own state.

const guideTabs = [
  'The goal|Målet|Цель',
  'Board tour|Spelbordet|Игровой стол',
  'Try a turn|Prova ett drag|Пробный ход',
  'Plan ahead|Planera|План',
  'How to win|Så vinner ni|Как победить',
];
const PLAY_TURN = 'Play turn|Spela drag|Сыграть ход';
const YOU = 'You|Du|Вы';
const mayaAsks =
  'Another shop wants $7 a shirt. Can you match that?|En annan butik tar 7 dollar per tröja. Kan du ge samma pris?|В другом магазине просят 7 долларов за футболку. Сможете так же?';

/** A button of the guide. `isPressed` is left out for buttons that are not a choice. */
function guideButton(ui, action, n, text, { style = '', isPressed, attributes = '' } = {}) {
  const pressed = isPressed === undefined ? '' : `aria-pressed="${isPressed}" `;
  return ui.btn('lesson' + action, text, style, `data-n="${n}" ${pressed}${attributes}`);
}
const guideTitle = (heading, lead) => `<h3>${t(heading)}</h3><p class="gLead">${t(lead)}</p>`;

// Page 1: a shirt deal with both limits in the open.
const shirtPrices = [7, 10, 13];
const FAIR_PRICE = 1;
const shirtQuotes = [
  'I print shirts. I need at least <b>$8</b> for each one to pay for cloth and ink.|Jag trycker tröjor. Jag behöver minst <b>8 dollar</b> per tröja för tyg och färg.|Я печатаю рисунки на футболках. На ткань и краску нужно хотя бы <b>8 долларов</b> за штуку.',
  'I need shirts for my team. We can spend up to <b>$12</b> per shirt.|Mitt lag behöver tröjor. Vi har högst <b>12 dollar</b> per tröja.|Я покупаю футболки для команды. У нас есть до <b>12 долларов</b> на каждую.',
];
// What happens at each of the prices.
const shirtPriceResults = [
  'Alex would lose $1 on every shirt. Try a higher price.|Alex skulle förlora en dollar per tröja. Prova ett högre pris.|Алекс потеряет по доллару на каждой футболке. Попробуйте цену повыше.',
  'Both can say yes! Alex earns $2 per shirt and Maya keeps $2 for the team. Now check the delivery date.|Båda kan säga ja! Alex tjänar 2 dollar per tröja och Maya har 2 dollar kvar per tröja. Kolla nu leveransdagen.|Оба могут согласиться! Алекс заработает 2 доллара с футболки, а Майя сэкономит столько же. Теперь уточните срок доставки.',
  'Maya is $1 short for every shirt. Try a lower price.|Maya saknar en dollar per tröja. Prova ett lägre pris.|Майе не хватает доллара на каждую футболку. Попробуйте цену пониже.',
];
const shirtPicture =
  '<svg class="gTee" aria-hidden="true" viewBox="0 0 100 96" fill="none" stroke="#f0c983" stroke-width="2.5" stroke-linejoin="round"><path fill="#165458" d="M37 9 23 14 4 35 21 49 29 40 29 86H71V40L79 49 96 35 77 14 63 9Q50 29 37 9Z"/><path d="M31 11Q50 39 69 11M29 79H71M10 29 26 43M90 29 74 43"/><path fill="#eec779" d="m50 33 4 10 11 4-11 5-4 10-4-10-11-5 11-4z"/></svg>';

function goalPage(ui, { bid }) {
  const player = (i) =>
    '<div class="gPlayer">' +
    ui.art(i, 5) +
    `<div><small>${side(i)}</small><strong>${ui.roleName(i)}</strong><p>${t(shirtQuotes[i])}</p></div></div>`;
  const priceButtons = shirtPrices.map((price, k) =>
    guideButton(ui, 'Price', k, money(price), { isPressed: k === bid }),
  );
  const isFair = bid === FAIR_PRICE;
  const tip =
    bid < 0
      ? 'Here you can see both limits. In a match you only know yours. Ask questions to uncover the other player’s clues.|Här ser du bådas gränser. I spelet ser du bara dina egna. Ställ frågor för att hitta ledtrådar.|Здесь видны оба предела. В игре вы знаете только свой. Задавайте вопросы, чтобы получить подсказки.'
      : shirtPriceResults[bid];

  return (
    guideTitle(
      'What price works for both players?|Hittar du ett pris som passar båda?|Какая цена устроит обоих?',
      'Play as the seller or the buyer. Each card is something you can say. Take turns to find a deal you can both sign. No deal, no points for anyone.|Spela som säljare eller köpare. Varje kort är något du kan säga. Turas om tills ni hittar en affär som båda vill skriva på. Utan avtal får båda noll poäng.|Играйте за продавца или покупателя. Каждая карта — ваша реплика. Ходите по очереди и ищите условия, на которые согласятся оба. Без сделки у обоих ноль очков.',
    ) +
    `<div class="gSides">${player(0)}${shirtPicture}${player(1)}</div>` +
    `<div class="gPrice"><b>${t('Pick a price for one shirt|Välj priset för en tröja|Выберите цену одной футболки')}</b>` +
    `<div>${priceButtons.join('')}</div></div>` +
    `<div role="status" class="gTip ${isFair ? 'gGood' : ''}">` +
    ui.I(isFair ? 'check' : 'coach', 20) +
    t(tip) +
    '</div>'
  );
}

// Page 2: a small copy of the board. The order is the order of the numbers on it.
const boardStops = [
  {
    name: 'The top bar|Översta raden|Верхняя строка',
    text: 'Parley takes you home. The story shows how it all started. Next to it is the yearly price. Round 2 / 10 means you’re in the second of ten rounds. Each player gets one turn per round.|Parley tar dig hem. Berättelsen visar hur allt började. Bredvid står årspriset. Runda 2 / 10 är andra rundan av tio. Båda får ett drag per runda.|Parley открывает главное меню. «История» показывает, с чего всё началось. Рядом указана цена за год. Раунд 2 / 10 — второй из десяти. В каждом раунде у обоих по ходу.',
    hint: 'The trophy shows top scores. Past games are saved too. The round arrow starts game setup. The letters change the language.|Pokalen visar topplistan. Tidigare spel finns också sparade. Den runda pilen öppnar ett nytt spel. Bokstäverna byter språk.|Кубок открывает рейтинг, Рядом — прошлые игры. Круговая стрелка открывает настройки новой партии. Буквы меняют язык.',
  },
  {
    name: 'Who said what?|Vem sa vad?|Кто что сказал?',
    text: 'Find “You” by a portrait. Each player’s goal is beside their name. The middle shows who just spoke and what they said. Look underneath for the result the buyer wants.|Leta efter ”Du” vid ett porträtt. Målen står vid namnen. I mitten ser du den senaste repliken. Under den ser du vilket resultat köparen vill ha.|Найдите «Вы» у портрета. Рядом с именами — цели игроков. В центре — последняя реплика. Под ней — какой результат нужен покупателю.',
    hint: 'Our chat starts with the first offer and shows every turn. Try spotting a clue about money or time.|Samtalet visar det första budet och alla drag. Leta efter en ledtråd om pengar eller tid.|В «Разговоре» видны первое предложение и все ходы. Поищите намёк на цену или срок.',
  },
  {
    name: 'Your first words|Dina första ord|Начало ответа',
    text: 'The seller plays the first card. After that, pick a reply before your card. Push back questions an idea. I hear you shows you listened. Play it safe lowers your risk.|Säljaren spelar först. Sedan väljer du ett svar före kortet. Säg emot ifrågasätter en idé. Jag hör dig visar att du lyssnar. Ta det lugnt sänker din risk.|Продавец ходит первым. Затем перед картой выбирайте ответ. «Возразить» ставит идею под сомнение. «Понимаю» показывает, что вы услышали. «Осторожно» снижает ваш риск.',
    hint: 'Read the words under each choice. They change with the conversation.|Läs texten under varje val. Den ändras med samtalet.|Прочитайте слова под каждым вариантом. Они меняются по ходу разговора.',
  },
  {
    name: 'Five stacks|Fem högar|Пять стопок',
    text: 'Pick a stack on the left. Its number counts the cards you can choose. Play one and draw another from that stack. A gold dot marks the stack with your new card. A luck card works once and can go well or badly.|Välj en hög till vänster. Siffran visar hur många kort du kan välja mellan. Spela ett och dra ett nytt ur samma hög. En guldprick visar högen med ditt nya kort. Ett turkort funkar en gång och kan ge tur eller otur.|Выберите стопку слева. Число показывает, сколько карт на выбор. Вместо сыгранной карты вы берёте новую из той же стопки. Золотая точка отмечает стопку с новой картой. Карта удачи играется один раз и может принести удачу или неудачу.',
    hint: 'In order, the stacks help you ask, weigh the benefits, check proof, set a price and ask for a decision. Open All cards to see every one.|I turordning kan du fråga, väga nyttan, kolla bevis, föreslå ett pris och be om beslut. Öppna Alla kort för att se dem.|По порядку можно задать вопрос, оценить пользу, проверить факты, назвать цену и попросить о решении. Все они собраны в разделе «Все карты».',
  },
  {
    name: 'The cards in your hand|Korten på handen|Карты в руке',
    text: 'Choose a card in the fan to bring it forward. Read the line you’ll say. The numbers below show how it changes trust and risk.|Välj ett kort så kommer det fram. Läs din replik. Siffrorna under visar hur kortet ändrar förtroende och risk.|Выберите карту в веере, и она выйдет вперёд. Прочитайте свою реплику. Числа под ней показывают, как изменятся доверие и риск.',
    hint: 'More trust is good. Less risk is good too. A green −4 next to risk means four points safer. Try other cards before you play.|Mer förtroende är bra. Mindre risk är också bra. Ett grönt −4 vid risk betyder fyra steg säkrare. Prova flera kort innan du spelar.|Больше доверия — хорошо. Меньше риска — тоже хорошо. Зелёное −4 у риска означает, что он снизится на четыре пункта. Сравните карты до хода.',
  },
  {
    name: (ui) => ui.privateName(),
    text: 'Only you see these. The bold number is where you are now. Min and max show how far you can go. Alex can’t sell too cheap. Maya can’t spend too much.|Bara du ser dem. Fet stil visar läget nu. Minst och max visar hur långt du kan gå. Alex får inte sälja för billigt. Maya får inte lägga för mycket.|Их видите только вы. Жирным показано, что сейчас. «От» и «до» показывают, как далеко можно зайти. Алексу нельзя продать слишком дёшево, а Майе — потратить слишком много.',
    hint: 'Risk is what could go wrong. Trust is how much you believe the other side. Stay on the safe side of both limits. The star shows a favorite term and a bonus round. Missing the bonus doesn’t end the game.|Risk är vad som kan gå fel. Förtroende visar hur mycket du litar på den andra. Håll dig inom gränserna. Stjärnan visar favoritvillkor och bonusrunda. Missar du bonusen kan du ändå vinna.|Риск — что может пойти не так. Доверие — насколько вы верите другой стороне. Следите за пределами. Звезда отмечает выгодное условие и срок для бонуса. Упустив бонус, всё ещё можно выиграть.',
  },
  {
    name: (ui) => ui.intelName(),
    text: 'Open this to read facts you found and see any cards you uncovered. A revealed card is one possible move. The other player can still choose a different one.|Här ser du fakta och kort som du har avslöjat. Ett avslöjat kort är ett möjligt drag. Motspelaren kan välja ett annat.|Здесь хранятся найденные факты и раскрытые карты. Если вы увидели карту соперника, он всё ещё может сыграть другую.',
    hint: 'The four lights below show what a deal still needs: proof, a price that fits, trust and calm.|De fyra lamporna under visar vad affären behöver: bevis, ett pris som passar, förtroende och lugn.|Четыре огонька ниже показывают, чего не хватает для сделки: факты, подходящая цена, доверие и спокойствие.',
  },
  {
    name: PLAY_TURN,
    text: 'Check your reply and card. For a price card, choose the amount and terms too. Play turn sends your words and gives the other player a turn.|Kolla ditt svar och kort. Välj pris och villkor för ett anbud. Spela drag skickar din replik och lämnar över turen.|Проверьте ответ и карту. Для предложения выберите цену и условия. «Сыграть ход» отправит реплику и передаст ход.',
    hint: 'Listen uses your turn but saves a card. If they just listened, you have to say something. Walk away ends the game with zero points for both.|Lyssna kostar ett drag men sparar ett kort. Om motparten nyss lyssnade måste du säga något. Avbryt stoppar spelet och båda får noll.|«Слушать» тратит ход, но сохраняет карту. Если собеседник только что слушал, теперь говорить вам. Выход из сделки даёт обоим ноль.',
  },
  {
    name: 'What if?|Tänk om?|А что, если?',
    text: 'Plan here, like a chess player. Pick what you’d say, and the tree shows how each choice could end and what the other side will probably answer.|Planera här, som en schackspelare. Välj vad du skulle säga, så visar trädet hur varje val kan sluta och vad motparten troligen svarar.|Планируйте здесь, как шахматист. Выберите реплику, и дерево покажет, чем может кончиться каждый вариант и что вам, скорее всего, ответят.',
    hint: 'It’s free, and nothing is played until you say so. The other side can still surprise you.|Det är gratis och inget spelas förrän du vill. Motparten kan ändå överraska dig.|Это бесплатно, и ничего не разыгрывается, пока вы не решите. Соперник всё равно может удивить.',
  },
];
const stopName = (ui, stop) => (typeof stop.name === 'function' ? stop.name(ui) : t(stop.name));

// The board is drawn from the chosen seat, with example cards and limits.
const LIST_PRICE = 48000;
function boardStacks(ui, seat) {
  const cardsLeft = [3, 5, 4, 3, 4];
  return cardsLeft
    .map(
      (count, pile) =>
        `<span>${ui.art(seat, pile)}<b>${suit(seat, pile)}</b><small>${count}</small></span>`,
    )
    .join('');
}
function boardHand(ui, seat) {
  const back = `<span>${ui.art(seat, 0)}</span>`;
  const chosen = `<span>${ui.art(seat, 0)}<b>${suit(seat, 0)}</b>${label(seat, 0)}</span>`;
  return `<span class="gFan">${back}${chosen}${back}</span>`;
}
function boardTalk(ui, seat) {
  const person = (i) =>
    `<span class="gPerson">${ui.art(i, 5)}<b>${ui.roleName(i)}</b>${side(i)}` +
    (seat === i ? ` · <em>${t(YOU)}</em>` : '') +
    '</span>';
  const quote = seat
    ? t('What does their price include?|Vad ingår i deras pris?|Что входит в их цену?')
    : openLine(0);
  return (
    person(0) +
    `<span class="gWords">${ui.roleName(1 - seat)}<b>“${quote}”</b>` +
    `${t('Goal|Mål|Цель')} · ${needs(0)}</span>` +
    person(1)
  );
}
function boardLimits(ui, seat) {
  const least = t('min |minst |от ');
  const most = t('max |max |до ');
  const priceLimit = seat ? most + money(0.95 * LIST_PRICE) : least + money(0.88 * LIST_PRICE);
  return (
    `<b>${ui.privateName()}</b><span>${t('Price|Pris|Цена')} ${priceLimit}</span>` +
    `<span>${t('Risk|Risk|Риск')} <b>42</b> · ${most}55</span>` +
    `<span>${t('Trust|Förtroende|Доверие')} <b>51</b> · ${least}25</span>`
  );
}
function exampleBoard(ui, { spot, seat }) {
  const pin = (n, body, style) =>
    guideButton(ui, 'Spot', n, `<i>${n + 1}</i>${body}`, {
      style: 'gZone ' + style,
      isPressed: spot === n,
      attributes: `aria-label="${n + 1} · ${stopName(ui, boardStops[n])}"`,
    });
  const story =
    `<b>${scenarios(0)}</b>` +
    `<span>${money(LIST_PRICE)} · ${t('Round|Runda|Раунд')} 2 / 10</span>`;
  const answers = responseNames().map((name) => `<span>${name}</span>`);

  // The planner is the last stop, but its button sits next to the top bar.
  return (
    '<div class="gBoard">' +
    pin(0, story, 'gTop') +
    pin(8, ui.I('map', 16) + stopName(ui, boardStops[8]), 'gWhat') +
    pin(1, boardTalk(ui, seat), 'gScene') +
    pin(2, answers.join(''), 'gRx') +
    pin(3, boardStacks(ui, seat), 'gStacks') +
    pin(4, boardHand(ui, seat), 'gCards') +
    pin(5, boardLimits(ui, seat), 'gLimits') +
    pin(6, `${ui.intelName()} · 1/4<br>${ui.lamps([1, 0, 1, 1])}`, 'gClues') +
    pin(7, t(PLAY_TURN), 'gSend') +
    '</div>'
  );
}
function tourPage(ui, { spot, seat }) {
  const stop = boardStops[spot];
  const count = boardStops.length;
  const seats = [0, 1].map((i) => guideButton(ui, 'Seat', i, side(i), { isPressed: seat === i }));
  const previous = guideButton(ui, 'Spot', (spot + count - 1) % count, '←', {
    style: 'secondary',
    attributes: `aria-label="${t('Previous section|Föregående del|Предыдущий раздел')}"`,
  });
  const next = guideButton(
    ui,
    'Spot',
    (spot + 1) % count,
    t('Next section|Nästa del|Дальше') + ' →',
    { style: 'secondary' },
  );
  return (
    `<div class="gTourTitle"><h3>${t('Pick a number to explore|Välj en siffra på bordet|Нажмите на номер на столе')}</h3>` +
    `<div>${seats.join('')}</div></div>` +
    `<div class="gTour">${exampleBoard(ui, { spot, seat })}` +
    `<div class="gInfo" aria-live="polite"><small>${spot + 1} / ${count}</small>` +
    `<h4>${stopName(ui, stop)}</h4><p>${t(stop.text)}</p><p>${t(stop.hint)}</p>` +
    `<div>${previous}${next}</div></div></div>`
  );
}

// Page 3: one practice turn as Alex.
const practiceReplies = [
  'Why should I lower the price?|Varför ska jag sänka priset?|Почему я должен снизить цену?',
  'I hear you. Every dollar counts.|Jag förstår. Varje dollar räknas.|Понимаю, каждый доллар на счету.',
  'Let’s check the costs first.|Vi kollar kostnaden först.|Давайте сперва проверим расходы.',
];
const practiceCards = [
  {
    id: 0,
    line: 'What matters most besides price?|Vad är viktigast förutom priset?|Что важнее всего, кроме цены?',
    result:
      'Maya needs the shirts by Friday. You found a clue! Now you can offer a date along with a price.|Maya behöver tröjorna till fredag. Du hittade en ledtråd! Nu kan du erbjuda både datum och pris.|Майе нужны футболки к пятнице. Вы нашли подсказку! Теперь можно предложить и цену, и дату.',
  },
  {
    id: 20,
    line: 'Here’s a shirt we printed last week.|Här är en tröja vi tryckte förra veckan.|Вот футболка, которую мы напечатали на прошлой неделе.',
    result:
      'Maya can check the quality. Now ask when the team needs the shirts.|Maya kan kolla kvaliteten. Nu har ni bevis, men du behöver fråga när laget spelar.|Майя может проверить качество. Доказательство есть. Осталось узнать, когда у команды матч.',
  },
  {
    id: 40,
    line: 'Can we sign right now?|Kan vi skriva på direkt?|Подпишем прямо сейчас?',
    result:
      'Maya hesitates. She still needs proof and a price. Try a question before asking her to sign.|Maya tvekar. Hon behöver bevis och ett pris. Prova att ställa en fråga först.|Майя сомневается. Ей нужны доказательства и цена. Попробуйте сначала задать вопрос.',
  },
];
// The engine only needs to know that a price was named and nothing else has happened.
const practiceMatch = { seen: [false, false, false, true, false], log: [{ kind: 3 }], term: 0 };

const isTurnReady = ({ rx, pick }) => rx >= 0 && pick >= 0;

/** Why the chosen reply and card work well together, or not. */
function explainPractice(effect, card) {
  if (effect.combo) {
    return which(card.id) === 0
      ? 'You listened before asking. That earns extra trust.|Du lyssnade innan du frågade. Det ger extra förtroende.|Вы выслушали Майю, прежде чем спросить. Это повышает доверие.'
      : 'Showing a real sample makes your reply stronger.|Ett riktigt prov gör ditt svar starkare.|Образец делает ваш ответ убедительнее.';
  }
  return effect.pressure
    ? 'That puts pressure on Maya.|Det sätter press på Maya.|Майя чувствует давление.'
    : 'Try another reply and compare.|Prova ett annat svar och jämför.|Смените ответ и сравните.';
}
function practiceResult(state) {
  if (!isTurnReady(state)) {
    return t(
      'Pick a reply and a card. You can try again as often as you like.|Välj ett svar och ett kort. Det är en övning, så du får prova igen.|Выберите ответ и карту. Это тренировка, можно пробовать снова.',
    );
  }
  const card = practiceCards[state.pick];
  const effect = intentEffect(practiceMatch, 0, card.id, state.rx);
  return (
    `<b>${trustOf(1)} ${plus(effect.trust)} &nbsp; · &nbsp; ` +
    `${t('Your risk|Din risk|Ваш риск')} ${plus(effect.mine)}</b><br>` +
    t(state.played ? card.result : explainPractice(effect, card))
  );
}
function practicePage(ui, state) {
  const { rx, pick, played } = state;
  const replies = practiceReplies.map((reply, k) =>
    guideButton(ui, 'Reply', k, `<b>${t(responses[k])}</b>${t(reply)}`, {
      style: 'gReply',
      isPressed: rx === k,
    }),
  );
  const cards = practiceCards.map(({ id, line }, k) =>
    guideButton(
      ui,
      'Card',
      k,
      `${ui.art(0, which(id))}<span><b>${suit(0, which(id))}</b>“${t(line)}”</span>`,
      { style: 'gSmallCard', isPressed: pick === k },
    ),
  );
  const action = played
    ? ui.btn('lessonAgain', ui.I('restart', 16) + t('Try again|Försök igen|Ещё раз'), 'secondary')
    : ui.btn(
        'lessonPlay',
        ui.I('play', 16) + t(PLAY_TURN),
        'primary',
        isTurnReady(state) ? '' : 'disabled',
      );

  return (
    `<div class="gTrial"><div class="gPrompt">${ui.art(1, 5)}` +
    `<div><small>${t('Practice as Alex · Maya says|Öva som Alex · Maya säger|Вы играете за Алекса · Майя говорит')}</small>` +
    `<h4>“${t(mayaAsks)}”</h4></div></div>` +
    `<h5>1 · ${t('How do you answer Maya?|Vad svarar du Maya?|Что ответите Майе?')}</h5>` +
    `<div class="gThree">${replies.join('')}</div>` +
    `<h5>2 · ${t('Which card do you play next?|Vilket kort spelar du nu?|Какую карту сыграете дальше?')}</h5>` +
    `<div class="gThree">${cards.join('')}</div>` +
    `<div class="gResult" role="status"><div>${practiceResult(state)}</div>${action}</div></div>`
  );
}

// Page 4: a small version of the planning tree, with made-up scores for the shirt deal.
const planChoices = [
  {
    score: 86,
    verdict:
      'Good start. Maya tells you she needs the shirts by Friday, so proof comes next.|Bra start. Maya berättar att hon behöver tröjorna till fredag, så nästa steg är bevis.|Хорошее начало. Майя говорит, что футболки нужны к пятнице. Дальше — факты.',
  },
  {
    score: 90,
    verdict:
      'The best line! She sees what she’d win before you talk money.|Bästa vägen! Hon ser vad hon vinner innan ni pratar pengar.|Лучший путь! Она видит свою выгоду ещё до разговора о деньгах.',
  },
  {
    score: 82,
    verdict:
      'Solid. She can check the quality, but you know less about what she needs.|Stabilt. Hon kan kolla kvaliteten, men du vet mindre om vad hon behöver.|Надёжно. Она проверит качество, но вы меньше знаете о том, что ей нужно.',
  },
  {
    score: 58,
    verdict:
      'A trap! Now it’s only about money, and most talks go worse from here.|En fälla! Nu handlar allt om pengar, och de flesta samtal går sämre härifrån.|Ловушка! Теперь всё только о деньгах, и дальше разговор чаще идёт хуже.',
  },
  {
    score: 75,
    verdict:
      'Too early. She’ll ask for proof and a price first.|För tidigt. Hon vill ha bevis och ett pris först.|Рано. Сначала ей нужны факты и цена.',
  },
];
const planParts = [
  {
    name: 'The score|Poängen|Очки',
    text: 'Points out of 100 you can expect that way. Green is great, red is a trap.|Så många poäng av 100 du kan vänta dig den vägen. Grönt är toppen, rött är en fälla.|Сколько очков из 100 можно ждать на этом пути. Зелёный — отлично, красный — ловушка.',
  },
  {
    name: 'Maya’s cards|Mayas kort|Карты Майи',
    text: 'Her likely answers, with the chance of each. Tap one and get ready for it.|Hennes troliga svar och hur sannolikt vart och ett är. Tryck på ett och förbered dig.|Её вероятные ответы и шанс каждого. Нажмите и подготовьтесь.',
  },
  {
    name: 'Show the best line|Visa bästa vägen|Показать лучший путь',
    text: 'Opens the strongest branch, five turns deep.|Öppnar den starkaste grenen, fem drag framåt.|Откроет самую сильную ветку на пять ходов вперёд.',
  },
  {
    name: 'Use this card|Ta det här kortet|Взять эту карту',
    text: 'Takes your card back to the board. Nothing is played until you press Play turn.|Tar med kortet till bordet. Inget spelas förrän du trycker på Spela drag.|Вернёт карту на стол. Она не сыграна, пока вы не нажмёте «Сыграть ход».',
  },
];
// Example talks. Each step has the four lights: proof, price, trust and calm.
// 0 is missing, 1 is fine, 2 stops the deal and 3 is close to that, as in lights() in the engine.
const carefulTalk = {
  style: 'good',
  title:
    'Careful: answer calmly, then talk price|Lugnt: svara vänligt, prata pris sen|Спокойно: сначала ответить, потом о цене',
  turns: [
    { pile: 1, lights: [0, 0, 1, 1] },
    { pile: 2, lights: [1, 0, 1, 1] },
    { pile: 3, lights: [1, 1, 1, 1] },
  ],
  end: { style: 'deal', name: 'Deal!|Affär!|Сделка!', lights: [1, 1, 1, 1] },
};
const pushyTalk = {
  style: 'poor',
  title:
    'Pushy: price first, then push back|Påträngande: pris först, säg emot sen|Напористо: сразу цена, потом споры',
  turns: [
    { pile: 3, lights: [0, 1, 1, 3] },
    { pile: 3, lights: [0, 1, 1, 2] },
    { pile: 4, lights: [0, 1, 3, 2] },
  ],
  end: { style: 'lost', name: 'No deal|Ingen affär|Нет сделки', lights: [0, 1, 3, 2] },
};

function scoreColor(score) {
  if (score >= 78) {
    return 'good';
  }
  return score >= 60 ? 'fair' : 'poor';
}
function exampleTalk(ui, { style, title, turns, end }) {
  const step = (who, name, lights, stepStyle) =>
    `<div class="gBoardStep ${stepStyle}">${ui.lamps(lights)}<b>${name}</b><small>${who}</small></div>`;
  const steps = [
    ...turns.map(({ pile, lights }) => step(t(YOU), suit(0, pile), lights, '')),
    step('Maya', t(end.name), end.lights, end.style),
  ];
  const arrow = '<span class="gArrow" aria-hidden="true">→</span>';
  return `<div class="gLine ${style}"><h5>${t(title)}</h5><div>${steps.join(arrow)}</div></div>`;
}
function planVerdict(plan) {
  if (plan < 0) {
    return t(
      'Pick a card first. Then you’ll see the scores.|Välj ett kort först. Sedan ser du poängen.|Сначала выберите карту. Потом появятся очки.',
    );
  }
  const { score, verdict } = planChoices[plan];
  return (
    `<b>${suit(0, plan)} · ${score}.</b> ${t(verdict)} ` +
    `<small>${t('Example numbers.|Exempelsiffror.|Числа взяты для примера.')}</small>`
  );
}
function planPage(ui, { plan }) {
  // The first pick is the player's own guess, so the scores stay hidden until then.
  const shown = plan >= 0;
  const options = planChoices.map(({ score }, pile) =>
    guideButton(
      ui,
      'Plan',
      pile,
      `${ui.art(0, pile)}<b>${suit(0, pile)}</b>` +
        `<em class="score ${shown ? scoreColor(score) : ''}">${shown ? score : '?'}</em>`,
      { style: 'gOption', isPressed: plan === pile },
    ),
  );
  const parts = planParts.map(
    ({ name, text }, n) => `<li><i>${n + 1}</i><div><b>${t(name)}</b> ${t(text)}</div></li>`,
  );
  return (
    guideTitle(
      'Think like a chess player|Tänk som en schackspelare|Думайте как шахматист',
      'Tap <b>What if?</b> at the top of the game, or next to your cards. You’ll see your options, Maya’s likely answers and what you could say after that. It’s free, and it doesn’t use your turn.|Tryck på <b>Tänk om?</b> högst upp i spelet eller bredvid dina kort. Du ser dina val, Mayas troliga svar och vad du kan säga sen. Det är gratis och kostar inget drag.|Нажмите <b>«А что, если?»</b> вверху экрана или рядом с картами. Вы увидите свои варианты, вероятные ответы Майи и что можно сказать потом. Это бесплатно и не тратит ход.',
    ) +
    `<div class="gPlan"><p>Maya: <q>${t(mayaAsks)}</q> ${t('What would you say?|Vad säger du?|Что скажете?')}</p>` +
    `<div class="gOptions">${options.join('')}</div>` +
    `<div class="gVerdict" role="status"><div>${planVerdict(plan)}</div></div></div>` +
    `<ol class="gParts">${parts.join('')}</ol>` +
    `<h4 class="gLights">${t('The four lights|De fyra lamporna|Четыре огонька')}</h4>` +
    `<p>${ui.lights4()}</p>` +
    `<div class="gLines">${exampleTalk(ui, carefulTalk)}${exampleTalk(ui, pushyTalk)}</div>`
  );
}

// Page 5: how the shirt deal ends.
const finishSteps = [
  {
    seat: 0,
    pile: 2,
    text: 'Show a sample so Maya can check the quality.|Visa ett prov så att Maya kan kolla kvaliteten.|Покажите образец, чтобы Майя проверила качество.',
  },
  {
    seat: 0,
    pile: 3,
    text: 'Offer $10 per shirt and delivery by Friday.|Erbjud 10 dollar per tröja och leverans till fredag.|Предложите по 10 долларов за футболку с доставкой к пятнице.',
  },
  {
    seat: 0,
    pile: 4,
    text: 'Ask if Maya is ready to sign. Leave her a turn to answer.|Fråga om Maya vill skriva på. Ge henne ett drag att svara.|Спросите, готова ли Майя подписать. Оставьте ей ход для ответа.',
  },
  {
    seat: 1,
    pile: 4,
    text: 'Maya chooses Sign deal on her next turn. You both win!|Maya väljer Skriv på i nästa drag. Båda vinner!|Следующим ходом Майя подписывает договор. Вы оба победили!',
  },
];
function finishPage(ui) {
  const steps = finishSteps.map(({ seat, pile, text }, n) => {
    const isAnswer = n === finishSteps.length - 1;
    const name = isAnswer ? nameDeal(seat, ACCEPT) : suit(seat, pile);
    return `<div>${ui.art(seat, pile)}<b>${n + 1} · ${name}</b><p>${t(text)}</p></div>`;
  });
  return (
    guideTitle(
      'Two signatures, one win|Två namn, en seger|Две подписи, одна победа',
      'Either side can give proof, offer a price or ask to sign. Here’s one way the shirt deal could end.|Båda kan visa bevis, ge ett bud eller be om underskrift. Så här kan det gå med tröjorna.|Обе стороны могут показать доказательства, назвать цену или попросить подпись. Вот как можно договориться о футболках.',
    ) +
    `<div class="gFinish">${steps.join('')}</div>` +
    `<div class="gTip">${ui.I('target', 22)}<div>` +
    t(
      '<b>Watch the limits.</b> Too little trust ends the game at once. If your risk goes over the limit, fix it by the end of your next turn. Both sides must accept the price. Run out of rounds without signing and you both get zero.|<b>Håll koll på gränserna.</b> För lågt förtroende avslutar spelet direkt. Om din risk blir för hög måste du sänka den före slutet av ditt nästa drag. Båda ska godta priset. Tar rundorna slut utan avtal får båda noll.|<b>Следите за пределами.</b> Если доверие ниже минимума, игра сразу заканчивается. Если риск слишком высок, снизьте его до конца своего следующего хода. Цена должна подходить обоим. Не успели подписать — у обоих ноль.',
    ) +
    '</div></div>' +
    '<p class="gHook">' +
    t(
      '<b>Want a higher score?</b> Ask something before you talk price. Then find a deal that’s good for both of you and keep trust high.|<b>Vill du ha fler poäng?</b> Fråga något innan du pratar pris. Hitta sedan en affär som är bra för er båda och håll förtroendet högt.|<b>Как набрать больше очков?</b> Сначала спросите, потом говорите о цене. Найдите сделку, выгодную обоим, и берегите доверие.',
    ) +
    '</p>'
  );
}

const guidePages = [goalPage, tourPage, practicePage, planPage, finishPage];
function guideFooter(ui, page) {
  const book = ui.btn(
    'lessonBook',
    ui.I('cards', 17) + t('Rules on one page|Reglerna på en sida|Правила на одной странице'),
    'gold',
  );
  const back =
    page > 0
      ? guideButton(ui, 'Page', page - 1, t('← Back|← Tillbaka|← Назад'), { style: 'secondary' })
      : '';
  return `${book}<div>${back}${guideNextButton(ui, page)}</div>`;
}
function guideNextButton(ui, page) {
  if (page < guidePages.length - 1) {
    return guideButton(ui, 'Page', page + 1, t(guideTabs[page + 1]) + ' →', { style: 'primary' });
  }
  return ui.atMenu()
    ? ui.btn('quick', ui.I('play', 16) + t('Play now|Spela nu|Играть'), 'primary')
    : ui.btn('dismiss', t('Back to game|Till spelet|Вернуться в игру'), 'primary');
}
function showGuidePage(ui, state) {
  const tabs = guideTabs.map((name, k) =>
    guideButton(ui, 'Page', k, `<i>${k + 1}</i>${t(name)}`, { isPressed: state.page === k }),
  );
  ui.box(
    ui.howLabel(),
    `<div class="gGuide"><div class="gNav">${tabs.join('')}</div>` +
      guidePages[state.page](ui, state) +
      `<div class="gFoot">${guideFooter(ui, state.page)}</div></div>`,
  );
}
function showRuleBook(ui) {
  const back = (style) => ui.btn('lessonReturn', '← ' + ui.howLabel(), style);
  ui.box(
    t('Player guide|Spelguide|Правила игры'),
    `<div class="gBook">${back('gold')}${fullRules[lang]}${back('secondary')}</div>`,
  );
}

const NOTHING_CHOSEN = -1;
const newGuideState = (seat) => ({
  page: 0,
  // Which numbered part of the board is explained, and from whose side.
  spot: 0,
  seat,
  // The chosen shirt price, the practice turn and the card in the planner.
  bid: NOTHING_CHOSEN,
  rx: NOTHING_CHOSEN,
  pick: NOTHING_CHOSEN,
  played: false,
  plan: NOTHING_CHOSEN,
});
/** What each button of the guide changes. `n` is the number on the button. */
const guideChanges = {
  lessonPage: (n) => ({ page: n }),
  lessonPrice: (n) => ({ bid: n }),
  lessonSpot: (n) => ({ spot: n }),
  lessonSeat: (n) => ({ seat: n }),
  lessonReply: (n) => ({ rx: n, played: false }),
  lessonCard: (n) => ({ pick: n, played: false }),
  lessonPlan: (n) => ({ plan: n }),
  lessonAgain: () => ({ rx: NOTHING_CHOSEN, pick: NOTHING_CHOSEN, played: false }),
  lessonPlay: (n, state) => ({ played: isTurnReady(state) }),
  lessonReturn: () => ({}),
};
/** The button that gets the focus when the pressed one is gone. */
const guideFocus = {
  lessonPlay: ['lessonAgain'],
  lessonAgain: ['lessonReply', 0],
  lessonReturn: ['lessonBook'],
};

function createGuide(ui) {
  let state;
  function open(role = 0) {
    state = newGuideState(role === 1 ? 1 : 0);
    showGuidePage(ui, state);
  }
  function handle(action, n) {
    if (action === 'lessonBook') {
      showRuleBook(ui);
      ui.focusGuide('lessonReturn');
      return;
    }
    const change = guideChanges[action];
    if (!change) {
      return;
    }
    state = { ...state, ...change(n, state) };
    showGuidePage(ui, state);
    ui.focusGuide(...(guideFocus[action] ?? [action, n]));
  }
  return { open, handle };
}
