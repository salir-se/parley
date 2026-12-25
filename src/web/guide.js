// Lessons use fictional prices and public sample hands only. No live match is read or changed.
function createGuide({
  btn,
  art,
  I,
  box,
  howLabel,
  roleName,
  privateName,
  intelName,
  lamps,
  lights4,
  atMenu,
  classicRules,
  focusGuide,
}) {
  let plan;
  let page;
  let spot;
  let bid;
  let rx;
  let pick;
  let played;
  let seat;
  let classic;
  const tabs = () =>
    list(
      'The goal;Board tour;Try a turn;Plan ahead;How to win|Målet;Spelbordet;Prova ett drag;Planera;Så vinner ni|Цель;Игровой стол;Пробный ход;План;Как победить',
    );
  const choose = (act, n, text, cl, on, attr = '') =>
    btn(
      'lesson' + act,
      text,
      cl,
      'data-n="' + n + '" ' + (on == null ? '' : 'aria-pressed="' + on + '" ') + attr,
    );
  const playLabel = () => t('Play turn|Spela drag|Сыграть ход');
  const title = (h, p) => '<h3>' + h + '</h3><p class="gLead">' + p + '</p>';
  const player = (i, goal) =>
    '<div class="gPlayer">' +
    art(i, 5) +
    '<div><small>' +
    side(i) +
    '</small><strong>' +
    roleName(i) +
    '</strong><p>' +
    goal +
    '</p></div></div>';
  const tee =
    '<svg class="gTee" aria-hidden="true" viewBox="0 0 100 96" fill="none" stroke="#f0c983" stroke-width="2.5" stroke-linejoin="round"><path fill="#165458" d="M37 9 23 14 4 35 21 49 29 40 29 86H71V40L79 49 96 35 77 14 63 9Q50 29 37 9Z"/><path d="M31 11Q50 39 69 11M29 79H71M10 29 26 43M90 29 74 43"/><path fill="#eec779" d="m50 33 4 10 11 4-11 5-4 10-4-10-11-5 11-4z"/></svg>';
  function goalPage() {
    const quotes = [
      t(
        'I print shirts. I need at least <b>$8</b> for each one to pay for cloth and ink.|Jag trycker tröjor. Jag behöver minst <b>8 dollar</b> per tröja för tyg och färg.|Я печатаю рисунки на футболках. На ткань и краску нужно хотя бы <b>8 долларов</b> за штуку.',
      ),
      t(
        'I need shirts for my team. We can spend up to <b>$12</b> per shirt.|Mitt lag behöver tröjor. Vi har högst <b>12 dollar</b> per tröja.|Я покупаю футболки для команды. У нас есть до <b>12 долларов</b> на каждую.',
      ),
    ];
    const results = [
      t(
        'Alex would lose $1 on every shirt. Try a higher price.|Alex skulle förlora en dollar per tröja. Prova ett högre pris.|Алекс потеряет по доллару на каждой футболке. Попробуйте цену повыше.',
      ),
      t(
        'Both can say yes! Alex earns $2 per shirt and Maya keeps $2 for the team. Now check the delivery date.|Båda kan säga ja! Alex tjänar 2 dollar per tröja och Maya har 2 dollar kvar per tröja. Kolla nu leveransdagen.|Оба могут согласиться! Алекс заработает 2 доллара с футболки, а Майя сэкономит столько же. Теперь уточните срок доставки.',
      ),
      t(
        'Maya is $1 short for every shirt. Try a lower price.|Maya saknar en dollar per tröja. Prova ett lägre pris.|Майе не хватает доллара на каждую футболку. Попробуйте цену пониже.',
      ),
    ];
    return (
      title(
        t(
          'What price works for both players?|Hittar du ett pris som passar båda?|Какая цена устроит обоих?',
        ),
        t(
          'Play as the seller or the buyer. Each card is something you can say. Take turns to find a deal you can both sign. No deal, no points for anyone.|Spela som säljare eller köpare. Varje kort är något du kan säga. Turas om tills ni hittar en affär som båda vill skriva på. Utan avtal får båda noll poäng.|Играйте за продавца или покупателя. Каждая карта — ваша реплика. Ходите по очереди и ищите условия, на которые согласятся оба. Без сделки у обоих ноль очков.',
        ),
      ) +
      '<div class="gSides">' +
      player(0, quotes[0]) +
      tee +
      player(1, quotes[1]) +
      '</div>' +
      '<div class="gPrice"><b>' +
      t('Pick a price for one shirt|Välj priset för en tröja|Выберите цену одной футболки') +
      '</b><div>' +
      [7, 10, 13].map((p, k) => choose('Price', k, money(p), '', k === bid)).join('') +
      '</div></div>' +
      '<div role="status" class="gTip ' +
      (bid === 1 ? 'gGood' : '') +
      '">' +
      I(bid === 1 ? 'check' : 'coach', 20) +
      (bid < 0
        ? t(
            'Here you can see both limits. In a match you only know yours. Ask questions to uncover the other player’s clues.|Här ser du bådas gränser. I spelet ser du bara dina egna. Ställ frågor för att hitta ledtrådar.|Здесь видны оба предела. В игре вы знаете только свой. Задавайте вопросы, чтобы получить подсказки.',
          )
        : results[bid]) +
      '</div>'
    );
  }
  function sections() {
    return [
      [
        t('The top bar|Översta raden|Верхняя строка'),
        t(
          'Parley takes you home. The story shows how it all started. Next to it is the yearly price. Round 2 / 10 means you’re in the second of ten rounds. Each player gets one turn per round.|Parley tar dig hem. Berättelsen visar hur allt började. Bredvid står årspriset. Runda 2 / 10 är andra rundan av tio. Båda får ett drag per runda.|Parley открывает главное меню. «История» показывает, с чего всё началось. Рядом указана цена за год. Раунд 2 / 10 — второй из десяти. В каждом раунде у обоих по ходу.',
        ),
        t(
          'The trophy shows top scores. Past games are saved too. The round arrow starts game setup. The letters change the language.|Pokalen visar topplistan. Tidigare spel finns också sparade. Den runda pilen öppnar ett nytt spel. Bokstäverna byter språk.|Кубок открывает рейтинг, Рядом — прошлые игры. Круговая стрелка открывает настройки новой партии. Буквы меняют язык.',
        ),
      ],
      [
        t('Who said what?|Vem sa vad?|Кто что сказал?'),
        t(
          'Find “You” by a portrait. Each player’s goal is beside their name. The middle shows who just spoke and what they said. Look underneath for the result the buyer wants.|Leta efter ”Du” vid ett porträtt. Målen står vid namnen. I mitten ser du den senaste repliken. Under den ser du vilket resultat köparen vill ha.|Найдите «Вы» у портрета. Рядом с именами — цели игроков. В центре — последняя реплика. Под ней — какой результат нужен покупателю.',
        ),
        t(
          'Our chat starts with the first offer and shows every turn. Try spotting a clue about money or time.|Samtalet visar det första budet och alla drag. Leta efter en ledtråd om pengar eller tid.|В «Разговоре» видны первое предложение и все ходы. Поищите намёк на цену или срок.',
        ),
      ],
      [
        t('Your first words|Dina första ord|Начало ответа'),
        t(
          'The seller plays the first card. After that, pick a reply before your card. Push back questions an idea. I hear you shows you listened. Play it safe lowers your risk.|Säljaren spelar först. Sedan väljer du ett svar före kortet. Säg emot ifrågasätter en idé. Jag hör dig visar att du lyssnar. Ta det lugnt sänker din risk.|Продавец ходит первым. Затем перед картой выбирайте ответ. «Возразить» ставит идею под сомнение. «Понимаю» показывает, что вы услышали. «Осторожно» снижает ваш риск.',
        ),
        t(
          'Read the words under each choice. They change with the conversation.|Läs texten under varje val. Den ändras med samtalet.|Прочитайте слова под каждым вариантом. Они меняются по ходу разговора.',
        ),
      ],
      [
        t('Five stacks|Fem högar|Пять стопок'),
        t(
          'Pick a stack on the left. Its number counts the cards you can choose. Play one and draw another from that stack. A gold dot marks the stack with your new card. A luck card works once and can go well or badly.|Välj en hög till vänster. Siffran visar hur många kort du kan välja mellan. Spela ett och dra ett nytt ur samma hög. En guldprick visar högen med ditt nya kort. Ett turkort funkar en gång och kan ge tur eller otur.|Выберите стопку слева. Число показывает, сколько карт на выбор. Вместо сыгранной карты вы берёте новую из той же стопки. Золотая точка отмечает стопку с новой картой. Карта удачи играется один раз и может принести удачу или неудачу.',
        ),
        t(
          'In order, the stacks help you ask, weigh the benefits, check proof, set a price and ask for a decision. Open All cards to see every one.|I turordning kan du fråga, väga nyttan, kolla bevis, föreslå ett pris och be om beslut. Öppna Alla kort för att se dem.|По порядку можно задать вопрос, оценить пользу, проверить факты, назвать цену и попросить о решении. Все они собраны в разделе «Все карты».',
        ),
      ],
      [
        t('The cards in your hand|Korten på handen|Карты в руке'),
        t(
          'Choose a card in the fan to bring it forward. Read the line you’ll say. The numbers below show how it changes trust and risk.|Välj ett kort så kommer det fram. Läs din replik. Siffrorna under visar hur kortet ändrar förtroende och risk.|Выберите карту в веере, и она выйдет вперёд. Прочитайте свою реплику. Числа под ней показывают, как изменятся доверие и риск.',
        ),
        t(
          'More trust is good. Less risk is good too. A green −4 next to risk means four points safer. Try other cards before you play.|Mer förtroende är bra. Mindre risk är också bra. Ett grönt −4 vid risk betyder fyra steg säkrare. Prova flera kort innan du spelar.|Больше доверия — хорошо. Меньше риска — тоже хорошо. Зелёное −4 у риска означает, что он снизится на четыре пункта. Сравните карты до хода.',
        ),
      ],
      [
        privateName(),
        t(
          'Only you see these. The bold number is where you are now. Min and max show how far you can go. Alex can’t sell too cheap. Maya can’t spend too much.|Bara du ser dem. Fet stil visar läget nu. Minst och max visar hur långt du kan gå. Alex får inte sälja för billigt. Maya får inte lägga för mycket.|Их видите только вы. Жирным показано, что сейчас. «От» и «до» показывают, как далеко можно зайти. Алексу нельзя продать слишком дёшево, а Майе — потратить слишком много.',
        ),
        t(
          'Risk is what could go wrong. Trust is how much you believe the other side. Stay on the safe side of both limits. The star shows a favorite term and a bonus round. Missing the bonus doesn’t end the game.|Risk är vad som kan gå fel. Förtroende visar hur mycket du litar på den andra. Håll dig inom gränserna. Stjärnan visar favoritvillkor och bonusrunda. Missar du bonusen kan du ändå vinna.|Риск — что может пойти не так. Доверие — насколько вы верите другой стороне. Следите за пределами. Звезда отмечает выгодное условие и срок для бонуса. Упустив бонус, всё ещё можно выиграть.',
        ),
      ],
      [
        intelName(),
        t(
          'Open this to read facts you found and see any cards you uncovered. A revealed card is one possible move. The other player can still choose a different one.|Här ser du fakta och kort som du har avslöjat. Ett avslöjat kort är ett möjligt drag. Motspelaren kan välja ett annat.|Здесь хранятся найденные факты и раскрытые карты. Если вы увидели карту соперника, он всё ещё может сыграть другую.',
        ),
        t(
          'The four lights below show what a deal still needs: proof, a price that fits, trust and calm.|De fyra lamporna under visar vad affären behöver: bevis, ett pris som passar, förtroende och lugn.|Четыре огонька ниже показывают, чего не хватает для сделки: факты, подходящая цена, доверие и спокойствие.',
        ),
      ],
      [
        playLabel(),
        t(
          'Check your reply and card. For a price card, choose the amount and terms too. Play turn sends your words and gives the other player a turn.|Kolla ditt svar och kort. Välj pris och villkor för ett anbud. Spela drag skickar din replik och lämnar över turen.|Проверьте ответ и карту. Для предложения выберите цену и условия. «Сыграть ход» отправит реплику и передаст ход.',
        ),
        t(
          'Listen uses your turn but saves a card. If they just listened, you have to say something. Walk away ends the game with zero points for both.|Lyssna kostar ett drag men sparar ett kort. Om motparten nyss lyssnade måste du säga något. Avbryt stoppar spelet och båda får noll.|«Слушать» тратит ход, но сохраняет карту. Если собеседник только что слушал, теперь говорить вам. Выход из сделки даёт обоим ноль.',
        ),
      ],
      [
        t('What if?|Tänk om?|А что, если?'),
        t(
          'Plan here, like a chess player. Pick what you’d say, and the tree shows how each choice could end and what the other side will probably answer.|Planera här, som en schackspelare. Välj vad du skulle säga, så visar trädet hur varje val kan sluta och vad motparten troligen svarar.|Планируйте здесь, как шахматист. Выберите реплику, и дерево покажет, чем может кончиться каждый вариант и что вам, скорее всего, ответят.',
        ),
        t(
          'It’s free, and nothing is played until you say so. The other side can still surprise you.|Det är gratis och inget spelas förrän du vill. Motparten kan ändå överraska dig.|Это бесплатно, и ничего не разыгрывается, пока вы не решите. Соперник всё равно может удивить.',
        ),
      ],
    ];
  }
  function tour() {
    const data = sections();
    const [head, text, hint] = data[spot];
    const pin = (n, body, cl = '') =>
      choose(
        'Spot',
        n,
        '<i>' + (n + 1) + '</i>' + body,
        'gZone ' + cl,
        spot === n,
        'aria-label="' + (n + 1) + ' · ' + data[n][0] + '"',
      );
    const person = (i) =>
      '<span class="gPerson">' +
      art(i, 5) +
      '<b>' +
      roleName(i) +
      '</b>' +
      side(i) +
      (seat === i ? ' · <em>' + t('You|Du|Вы') + '</em>' : '') +
      '</span>';
    const priceLimit = seat
      ? t('Price|Pris|Цена') + ' ' + t('max |max |до ') + money(45600)
      : t('Price|Pris|Цена') + ' ' + t('min |minst |от ') + money(42240);
    const quote = seat
      ? t('What does their price include?|Vad ingår i deras pris?|Что входит в их цену?')
      : openLine(0);
    const board =
      '<div class="gBoard">' +
      pin(
        0,
        '<b>' +
          scenarios(0) +
          '</b><span>' +
          money(48000) +
          ' · ' +
          t('Round|Runda|Раунд') +
          ' 2 / 10</span>',
        'gTop',
      ) +
      pin(8, I('map', 16) + data[8][0], 'gWhat') +
      pin(
        1,
        person(0) +
          '<span class="gWords">' +
          roleName(1 - seat) +
          '<b>“' +
          quote +
          '”</b>' +
          t('Goal|Mål|Цель') +
          ' · ' +
          needs(0) +
          '</span>' +
          person(1),
        'gScene',
      ) +
      pin(
        2,
        responseNames()
          .map((v) => '<span>' + v + '</span>')
          .join(''),
        'gRx',
      ) +
      pin(3, allStacks(), 'gStacks') +
      pin(
        4,
        '<span class="gFan">' +
          [0, 1, 2]
            .map(
              (k) =>
                '<span>' +
                art(seat, 0) +
                (k === 1 ? '<b>' + suit(seat, 0) + '</b>' + label(seat, 0) : '') +
                '</span>',
            )
            .join('') +
          '</span>',
        'gCards',
      ) +
      pin(
        5,
        '<b>' +
          privateName() +
          '</b><span>' +
          priceLimit +
          '</span><span>' +
          t('Risk|Risk|Риск') +
          ' <b>42</b> · ' +
          t('max |max |до ') +
          '55</span><span>' +
          t('Trust|Förtroende|Доверие') +
          ' <b>51</b> · ' +
          t('min |minst |от ') +
          '25</span>',
        'gLimits',
      ) +
      pin(6, intelName() + ' · 1/4<br>' + lamps([1, 0, 1, 1]), 'gClues') +
      pin(7, playLabel(), 'gSend') +
      '</div>';
    return (
      '<div class="gTourTitle"><h3>' +
      t('Pick a number to explore|Välj en siffra på bordet|Нажмите на номер на столе') +
      '</h3><div>' +
      [0, 1].map((i) => choose('Seat', i, side(i), '', seat === i)).join('') +
      '</div></div>' +
      '<div class="gTour">' +
      board +
      '<div class="gInfo" aria-live="polite"><small>' +
      (spot + 1) +
      ' / ' +
      data.length +
      '</small><h4>' +
      head +
      '</h4><p>' +
      text +
      '</p><p>' +
      hint +
      '</p><div>' +
      choose(
        'Spot',
        (spot + 8) % 9,
        '←',
        'secondary',
        null,
        'aria-label="' + t('Previous section|Föregående del|Предыдущий раздел') + '"',
      ) +
      choose('Spot', (spot + 1) % 9, t('Next section|Nästa del|Дальше') + ' →', 'secondary') +
      '</div></div></div>'
    );
  }
  function allStacks() {
    return [0, 1, 2, 3, 4]
      .map(
        (n) =>
          '<span>' +
          art(seat, n) +
          '<b>' +
          suit(seat, n) +
          '</b><small>' +
          [3, 5, 4, 3, 4][n] +
          '</small></span>',
      )
      .join('');
  }
  function trial() {
    const replies = list(
      'Why should I lower the price?;I hear you. Every dollar counts.;Let’s check the costs first.|Varför ska jag sänka priset?;Jag förstår. Varje dollar räknas.;Vi kollar kostnaden först.|Почему я должен снизить цену?;Понимаю, каждый доллар на счету.;Давайте сперва проверим расходы.',
    );
    const cards = [
      [
        0,
        'What matters most besides price?|Vad är viktigast förutom priset?|Что важнее всего, кроме цены?',
        'Maya needs the shirts by Friday. You found a clue! Now you can offer a date along with a price.|Maya behöver tröjorna till fredag. Du hittade en ledtråd! Nu kan du erbjuda både datum och pris.|Майе нужны футболки к пятнице. Вы нашли подсказку! Теперь можно предложить и цену, и дату.',
      ],
      [
        20,
        'Here’s a shirt we printed last week.|Här är en tröja vi tryckte förra veckan.|Вот футболка, которую мы напечатали на прошлой неделе.',
        'Maya can check the quality. Now ask when the team needs the shirts.|Maya kan kolla kvaliteten. Nu har ni bevis, men du behöver fråga när laget spelar.|Майя может проверить качество. Доказательство есть. Осталось узнать, когда у команды матч.',
      ],
      [
        40,
        'Can we sign right now?|Kan vi skriva på direkt?|Подпишем прямо сейчас?',
        'Maya hesitates. She still needs proof and a price. Try a question before asking her to sign.|Maya tvekar. Hon behöver bevis och ett pris. Prova att ställa en fråga först.|Майя сомневается. Ей нужны доказательства и цена. Попробуйте сначала задать вопрос.',
      ],
    ];
    const id = cards[pick]?.[0];
    const ready = rx >= 0 && pick >= 0;
    const fx = ready
      ? intentEffect(
          { seen: [false, false, false, true, false], log: [{ kind: 3 }], term: 0 },
          0,
          id,
          rx,
        )
      : null;
    const intro = t(
      'Practice as Alex · Maya says|Öva som Alex · Maya säger|Вы играете за Алекса · Майя говорит',
    );
    const line = t(
      'Another shop wants $7 a shirt. Can you match that?|En annan butik tar 7 dollar per tröja. Kan du ge samma pris?|В другом магазине просят 7 долларов за футболку. Сможете так же?',
    );
    const effects = fx
      ? '<b>' +
        t('Maya’s trust|Mayas förtroende|Доверие Майи') +
        ' ' +
        signed(fx.trust) +
        ' &nbsp; · &nbsp; ' +
        t('Your risk|Din risk|Ваш риск') +
        ' ' +
        signed(fx.mine) +
        '</b>'
      : '';
    const why = fx?.combo
      ? pick === 0
        ? t(
            'You listened before asking. That earns extra trust.|Du lyssnade innan du frågade. Det ger extra förtroende.|Вы выслушали Майю, прежде чем спросить. Это повышает доверие.',
          )
        : t(
            'Showing a real sample makes your reply stronger.|Ett riktigt prov gör ditt svar starkare.|Образец делает ваш ответ убедительнее.',
          )
      : fx?.pressure
        ? t('That puts pressure on Maya.|Det sätter press på Maya.|Майя чувствует давление.')
        : t(
            'Try another reply and compare.|Prova ett annat svar och jämför.|Смените ответ и сравните.',
          );
    return (
      '<div class="gTrial"><div class="gPrompt">' +
      art(1, 5) +
      '<div><small>' +
      intro +
      '</small><h4>“' +
      line +
      '”</h4></div></div>' +
      '<h5>1 · ' +
      t('How do you answer Maya?|Vad svarar du Maya?|Что ответите Майе?') +
      '</h5><div class="gThree">' +
      replies
        .map((v, k) =>
          choose('Reply', k, '<b>' + responseNames()[k] + '</b>' + v, 'gReply', rx === k),
        )
        .join('') +
      '</div>' +
      '<h5>2 · ' +
      t('Which card do you play next?|Vilket kort spelar du nu?|Какую карту сыграете дальше?') +
      '</h5><div class="gThree">' +
      cards
        .map(([id, text], k) =>
          choose(
            'Card',
            k,
            art(0, which(id)) + '<span><b>' + suit(0, which(id)) + '</b>“' + t(text) + '”</span>',
            'gSmallCard',
            pick === k,
          ),
        )
        .join('') +
      '</div>' +
      '<div class="gResult" role="status"><div>' +
      (!ready
        ? t(
            'Pick a reply and a card. You can try again as often as you like.|Välj ett svar och ett kort. Det är en övning, så du får prova igen.|Выберите ответ и карту. Это тренировка, можно пробовать снова.',
          )
        : effects + '<br>' + (played ? t(cards[pick][2]) : why)) +
      '</div>' +
      (played
        ? btn('lessonAgain', I('restart', 16) + t('Try again|Försök igen|Ещё раз'), 'secondary')
        : btn('lessonPlay', I('play', 16) + playLabel(), 'primary', ready ? '' : 'disabled')) +
      '</div></div>'
    );
  }
  function signed(v) {
    return v > 0 ? '+' + v : String(v);
  }
  // A small practice version of the planning tree, with made-up scores for the shirt deal.
  function planPage() {
    const scores = [86, 90, 82, 58, 75];
    const color = (v) => (v >= 78 ? 'good' : v >= 60 ? 'fair' : 'poor');
    const says = [
      t(
        'Good start. Maya tells you she needs the shirts by Friday, so proof comes next.|Bra start. Maya berättar att hon behöver tröjorna till fredag, så nästa steg är bevis.|Хорошее начало. Майя говорит, что футболки нужны к пятнице. Дальше — факты.',
      ),
      t(
        'The best line! She sees what she’d win before you talk money.|Bästa vägen! Hon ser vad hon vinner innan ni pratar pengar.|Лучший путь! Она видит свою выгоду ещё до разговора о деньгах.',
      ),
      t(
        'Solid. She can check the quality, but you know less about what she needs.|Stabilt. Hon kan kolla kvaliteten, men du vet mindre om vad hon behöver.|Надёжно. Она проверит качество, но вы меньше знаете о том, что ей нужно.',
      ),
      t(
        'A trap! Now it’s only about money, and most talks go worse from here.|En fälla! Nu handlar allt om pengar, och de flesta samtal går sämre härifrån.|Ловушка! Теперь всё только о деньгах, и дальше разговор чаще идёт хуже.',
      ),
      t(
        'Too early. She’ll ask for proof and a price first.|För tidigt. Hon vill ha bevis och ett pris först.|Рано. Сначала ей нужны факты и цена.',
      ),
    ];
    const card = (k) =>
      choose(
        'Plan',
        k,
        art(0, k) +
          '<b>' +
          suit(0, k) +
          '</b><em class="score ' +
          (plan < 0 ? '' : color(scores[k])) +
          '">' +
          (plan < 0 ? '?' : scores[k]) +
          '</em>',
        'gOption',
        plan === k,
      );
    const step = (who, name, l, end = '') =>
      '<div class="gBoardStep ' +
      end +
      '">' +
      lamps(l) +
      '<b>' +
      name +
      '</b><small>' +
      who +
      '</small></div>';
    const me = t('You|Du|Вы');
    const line = (cls, title, steps) =>
      '<div class="gLine ' +
      cls +
      '"><h5>' +
      title +
      '</h5><div>' +
      steps.join('<span class="gArrow" aria-hidden="true">→</span>') +
      '</div></div>';
    return (
      title(
        t('Think like a chess player|Tänk som en schackspelare|Думайте как шахматист'),
        t(
          'Tap <b>What if?</b> at the top of the game, or next to your cards. You’ll see your options, Maya’s likely answers and what you could say after that. It’s free, and it doesn’t use your turn.|Tryck på <b>Tänk om?</b> högst upp i spelet eller bredvid dina kort. Du ser dina val, Mayas troliga svar och vad du kan säga sen. Det är gratis och kostar inget drag.|Нажмите <b>«А что, если?»</b> вверху экрана или рядом с картами. Вы увидите свои варианты, вероятные ответы Майи и что можно сказать потом. Это бесплатно и не тратит ход.',
        ),
      ) +
      '<div class="gPlan"><p>Maya: <q>' +
      t(
        'Another shop wants $7 a shirt. Can you match that?|En annan butik tar 7 dollar per tröja. Kan du ge samma pris?|В другом магазине просят 7 долларов за футболку. Сможете так же?',
      ) +
      '</q> ' +
      t('What would you say?|Vad säger du?|Что скажете?') +
      '</p><div class="gOptions">' +
      [0, 1, 2, 3, 4].map(card).join('') +
      '</div><div class="gVerdict" role="status"><div>' +
      (plan < 0
        ? t(
            'Pick a card first. Then you’ll see the scores.|Välj ett kort först. Sedan ser du poängen.|Сначала выберите карту. Потом появятся очки.',
          )
        : '<b>' +
          suit(0, plan) +
          ' · ' +
          scores[plan] +
          '.</b> ' +
          says[plan] +
          ' <small>' +
          t('Example numbers.|Exempelsiffror.|Числа взяты для примера.') +
          '</small>') +
      '</div></div></div>' +
      '<ol class="gParts">' +
      [
        [
          t('The score|Poängen|Очки'),
          t(
            'Points out of 100 you can expect that way. Green is great, red is a trap.|Så många poäng av 100 du kan vänta dig den vägen. Grönt är toppen, rött är en fälla.|Сколько очков из 100 можно ждать на этом пути. Зелёный — отлично, красный — ловушка.',
          ),
        ],
        [
          t('Maya’s cards|Mayas kort|Карты Майи'),
          t(
            'Her likely answers, with the chance of each. Tap one and get ready for it.|Hennes troliga svar och hur sannolikt vart och ett är. Tryck på ett och förbered dig.|Её вероятные ответы и шанс каждого. Нажмите и подготовьтесь.',
          ),
        ],
        [
          t('Show the best line|Visa bästa vägen|Показать лучший путь'),
          t(
            'Opens the strongest branch, five turns deep.|Öppnar den starkaste grenen, fem drag framåt.|Откроет самую сильную ветку на пять ходов вперёд.',
          ),
        ],
        [
          t('Use this card|Ta det här kortet|Взять эту карту'),
          t(
            'Takes your card back to the board. Nothing is played until you press Play turn.|Tar med kortet till bordet. Inget spelas förrän du trycker på Spela drag.|Вернёт карту на стол. Она не сыграна, пока вы не нажмёте «Сыграть ход».',
          ),
        ],
      ]
        .map(([h, x], n) => '<li><i>' + (n + 1) + '</i><div><b>' + h + '</b> ' + x + '</div></li>')
        .join('') +
      '</ol>' +
      '<h4 class="gLights">' +
      t('The four lights|De fyra lamporna|Четыре огонька') +
      '</h4><p>' +
      lights4() +
      '</p><div class="gLines">' +
      line(
        'good',
        t(
          'Careful: answer calmly, then talk price|Lugnt: svara vänligt, prata pris sen|Спокойно: сначала ответить, потом о цене',
        ),
        [
          step(me, suit(0, 1), [0, 0, 1, 1]),
          step(me, suit(0, 2), [1, 0, 1, 1]),
          step(me, suit(0, 3), [1, 1, 1, 1]),
          step('Maya', t('Deal!|Affär!|Сделка!'), [1, 1, 1, 1], 'deal'),
        ],
      ) +
      line(
        'poor',
        t(
          'Pushy: price first, then push back|Påträngande: pris först, säg emot sen|Напористо: сразу цена, потом споры',
        ),
        [
          step(me, suit(0, 3), [0, 1, 1, 3]),
          step(me, suit(0, 3), [0, 1, 1, 2]),
          step(me, suit(0, 4), [0, 1, 3, 2]),
          step('Maya', t('No deal|Ingen affär|Нет сделки'), [0, 1, 3, 2], 'lost'),
        ],
      ) +
      '</div>'
    );
  }
  function finishPage() {
    const steps = [
      [
        0,
        2,
        t(
          'Show a sample so Maya can check the quality.|Visa ett prov så att Maya kan kolla kvaliteten.|Покажите образец, чтобы Майя проверила качество.',
        ),
      ],
      [
        0,
        3,
        t(
          'Offer $10 per shirt and delivery by Friday.|Erbjud 10 dollar per tröja och leverans till fredag.|Предложите по 10 долларов за футболку с доставкой к пятнице.',
        ),
      ],
      [
        0,
        4,
        t(
          'Ask if Maya is ready to sign. Leave her a turn to answer.|Fråga om Maya vill skriva på. Ge henne ett drag att svara.|Спросите, готова ли Майя подписать. Оставьте ей ход для ответа.',
        ),
      ],
      [
        1,
        4,
        t(
          'Maya chooses Sign deal on her next turn. You both win!|Maya väljer Skriv på i nästa drag. Båda vinner!|Следующим ходом Майя подписывает договор. Вы оба победили!',
        ),
      ],
    ];
    return (
      title(
        t('Two signatures, one win|Två namn, en seger|Две подписи, одна победа'),
        t(
          'Either side can give proof, offer a price or ask to sign. Here’s one way the shirt deal could end.|Båda kan visa bevis, ge ett bud eller be om underskrift. Så här kan det gå med tröjorna.|Обе стороны могут показать доказательства, назвать цену или попросить подпись. Вот как можно договориться о футболках.',
        ),
      ) +
      '<div class="gFinish">' +
      steps
        .map(
          ([i, g, p], n) =>
            '<div>' +
            art(i, g) +
            '<b>' +
            (n + 1) +
            ' · ' +
            (n === 3 ? nameDeal(1, 70) : suit(i, g)) +
            '</b><p>' +
            p +
            '</p></div>',
        )
        .join('') +
      '</div>' +
      '<div class="gTip">' +
      I('target', 22) +
      '<div>' +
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
  function classicPage() {
    const hints = [
      [
        t('Across the top|Högst upp|Верхняя строка'),
        t(
          'Check the price and the rounds left. Open the case name for both goals. Case notes hold clues for the decision meeting.|Kolla priset och rundorna. Öppna fallet för att se bådas mål. Ledtrådar hjälper dig på beslutsmötet.|Проверьте цену и номер раунда. Нажмите на название, чтобы узнать обе цели. Улики помогут на решающей встрече.',
        ),
      ],
      [
        t('Conversation and chances|Samtal och chanser|Разговор и шансы'),
        t(
          'Read what the other player said. The bars show the chance of each result. A longer bar means it’s more likely. What if? lets you test a plan.|Läs vad den andra sa. Ju längre stapel, desto troligare resultat. Prova en plan i Tänk om?|Прочитайте слова собеседника. Чем длиннее полоска, тем вероятнее результат. В разделе «А что, если?» можно проверить план.',
        ),
      ],
      [
        t('Five cards and a button|Fem kort och en knapp|Пять карт и кнопка'),
        t(
          'Pick a card, read your line below it, then press Play card. The seller goes first. The buyer replies with one card. Try asking a question before offering a discount.|Välj ett kort, läs repliken under och tryck på Spela kort. Säljaren börjar och köparen svarar med ett kort. Prova en fråga före en rabatt.|Выберите карту, прочитайте реплику внизу и нажмите «Сыграть». Продавец начинает, покупатель отвечает картой. Попробуйте задать вопрос до скидки.',
        ),
      ],
      [
        label(1, 4),
        t(
          'Only this buyer card can lead to a signature. Build progress first. A walkout or running out of rounds without a deal means both lose.|Bara det här köparkortet kan ge avtal. Gör framsteg först. Avbrott eller slut på rundor utan avtal betyder att båda förlorar.|Только эта карта покупателя даёт шанс подписать договор. Сначала добейтесь прогресса. Если игрок ушёл или время истекло без сделки, проиграли оба.',
        ),
      ],
    ];
    return (
      title(
        'Classic',
        t(
          'You both win by signing in time. Each round is a pair of cards.|Ni vinner ihop genom att skriva på i tid. Varje runda är ett kortpar.|Подпишите вовремя, и вы оба победите. Каждый раунд — пара карт.',
        ),
      ) +
      '<div class="gFinish">' +
      hints
        .map(
          ([h, p], i) =>
            '<div>' +
            art(i === 3 ? 1 : 0, [3, 1, 0, 4][i]) +
            '<b>' +
            h +
            '</b><p>' +
            p +
            '</p></div>',
        )
        .join('') +
      '</div>'
    );
  }
  function render() {
    const nav = tabs()
      .map((name, k) => choose('Page', k, '<i>' + (k + 1) + '</i>' + name, '', page === k))
      .join('');
    const next =
      page === 4
        ? atMenu()
          ? btn('quick', I('play', 16) + t('Play now|Spela nu|Играть'), 'primary')
          : btn('dismiss', t('Back to game|Till spelet|Вернуться в игру'), 'primary')
        : choose('Page', page + 1, tabs()[page + 1] + ' →', 'primary');
    const book = btn(
      'lessonBook',
      I('cards', 17) + t('Rules on one page|Reglerna på en sida|Правила на одной странице'),
      'gold',
    );
    const prev =
      page > 0 ? choose('Page', page - 1, t('← Back|← Tillbaka|← Назад'), 'secondary') : '';
    const content = classic
      ? classicPage()
      : '<div class="gNav">' +
        nav +
        '</div>' +
        [goalPage, tour, trial, planPage, finishPage][page]();
    const foot = classic
      ? btn(
          'lessonClassic',
          'Classic · ' + t('Detailed rules|Detaljerade regler|Подробные правила'),
          'gold',
        ) + btn('dismiss', t('Back to game|Till spelet|Вернуться в игру'), 'primary')
      : book + '<div>' + prev + next + '</div>';
    box(
      howLabel(),
      '<div class="gGuide">' + content + '<div class="gFoot">' + foot + '</div></div>',
    );
  }
  function open(isClassic = false, role = 0) {
    page = spot = 0;
    bid = rx = pick = -1;
    plan = -1;
    played = false;
    seat = role === 1 ? 1 : 0;
    classic = isClassic;
    render();
  }
  function handle(a, n) {
    switch (a) {
      case 'lessonPage':
        page = n;
        break;
      case 'lessonPrice':
        bid = n;
        break;
      case 'lessonSpot':
        spot = n;
        break;
      case 'lessonSeat':
        seat = n;
        break;
      case 'lessonReply':
        rx = n;
        played = false;
        break;
      case 'lessonCard':
        pick = n;
        played = false;
        break;
      case 'lessonPlan':
        plan = n;
        break;
      case 'lessonAgain':
        rx = pick = -1;
        played = false;
        break;
      case 'lessonPlay':
        if (rx >= 0 && pick >= 0) {
          played = true;
        }
        break;
      case 'lessonClassic':
        classicRules();
        return;
      case 'lessonBook':
        box(
          t('Player guide|Spelguide|Правила игры'),
          '<div class="gBook">' +
            btn('lessonReturn', '← ' + howLabel(), 'gold') +
            fullRules[lang] +
            btn('lessonReturn', '← ' + howLabel(), 'secondary') +
            '</div>',
        );
        focusGuide('lessonReturn');
        return;
      case 'lessonReturn':
        break;
      default:
        return;
    }
    render();
    if (a === 'lessonPlay') {
      focusGuide('lessonAgain');
    } else if (a === 'lessonAgain') {
      focusGuide('lessonReply', 0);
    } else if (a === 'lessonReturn') {
      focusGuide('lessonBook');
    } else {
      focusGuide(a, n);
    }
  }
  return { open, handle };
}
