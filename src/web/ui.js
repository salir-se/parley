(() => {
  // Recover old documents before booting a match. Keep the route and never retry forever.
  const build = '__PARLEY_BUILD__';
  if (document.currentScript && build.startsWith('v')) {
    const url = new URL(location.href);
    const root = document.documentElement;
    const styles = getComputedStyle(root);
    const aligned =
      root.dataset.build === build &&
      ['style', 'mandate', 'guide'].every(
        (name) => styles.getPropertyValue('--' + name + '-build').trim() === build,
      );
    // Just after a release, servers can briefly mix two versions. Try up to three times, waiting longer each time.
    const tries = Number(url.searchParams.get('parley-refresh')) || 0;
    if (!aligned && tries < 3) {
      url.searchParams.set('parley-refresh', tries + 1);
      setTimeout(() => location.replace(url.href), tries * 1500);
      return;
    }
    if (url.searchParams.has('parley-refresh')) {
      url.searchParams.delete('parley-refresh');
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
  }
  // The address sets the language: /en, /sv or /ru. A bare address uses the saved choice, then the browser's.
  const langPaths = ['/en', '/sv', '/ru'];
  const langOf = (path) => langPaths.indexOf((path || '').replace(/\/$/, ''));
  if (langOf(location.pathname) >= 0) {
    lang = langOf(location.pathname);
  } else if (location.pathname === '/') {
    if (localStorage.getItem('parley-language') === null) {
      lang = Math.max(0, langPaths.indexOf('/' + document.documentElement.lang));
    } // The server picked it from the browser's settings.
    history.replaceState(null, '', langPaths[lang] + location.search + location.hash);
  }
  const paths = {
    board: 'M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z',
    map: 'M3 9h6v6H3z M15 3h6v6h-6z M15 15h6v6h-6z M9 12h3V6h3 M12 12v6h3',
    history: 'M3 11a9 9 0 1 1 2 7M3 4v7h6M12 7v5l3 2',
    restart: 'M4 10a8.5 8.5 0 1 1 2 8 M4 4v6h6',
    help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14M12 17v.2',
    info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.3',
    case: 'M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2 M8 7V4q0-1 1-1h6q1 0 1 1v3 M2 12q10 4 20 0 M12 13v3',
    down: 'm6 9 6 6 6-6',
    close: 'M6 6l12 12M6 18 18 6',
    coach: 'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9H9M9 20h6M11 23h2',
    cards:
      'M6 3H4Q2 3 2 5v13q0 2 2 2h2 M11 3h9q2 0 2 2v14q0 2-2 2h-9q-2 0-2-2V5q0-2 2-2 M15.5 8 18 12l-2.5 4-2.5-4z',
    check: 'm4 12 5 5 11-11',
    play: 'M6 3L20 12 6 21Z',
    offer: 'M3 3h9l10 10-9 9L3 12z M8 7a1 1 0 1 0 .1 0',
    chat: 'M20 3H4Q2 3 2 5v11q0 2 2 2h3v4l6-4h7q2 0 2-2V5q0-2-2-2M7 9h10M7 13h6',
    target: 'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l9-9m-4 0v4h4',
    slider:
      'M2 7h4m4 0h12M2 17h12m4 0h4M10 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
    star: 'm12 1 2.8 8.2 8.2 2.8-8.2 2.8L12 23l-2.8-8.2L1 12l8.2-2.8Z',
  };
  const I = (k, w = 19) =>
    `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="${k === 'play' || k === 'star' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
  const $ = (q) => document.querySelector(q);
  const app = $('#app');
  const modal = $('dialog');
  const btn = (a, txt, cl = '', attrs = '') =>
    `<button data-act="${a}" class="${cl}" ${attrs}>${txt}</button>`;
  const num = (n) => 'data-n="' + n + '"';
  const pressed = (b) => 'aria-pressed="' + b + '"';
  const art = (i, j) =>
    '<div aria-hidden="true" class="art ' +
    ((j === 5 ? !i : i) ? 'buyArt ' : '') +
    'a' +
    j +
    '"></div>';
  const all = [0, 1, 2, 3, 4];
  const results = all.slice(0, 4);
  const roleName = (i) => (i ? 'Maya Chen' : 'Alex Reed');
  const pp = () => t('pp|procentenheter|п. п.');
  const rnd = () => t('Round|Runda|Раунд');
  const empty = () => ({
    id: crypto.randomUUID(),
    date: Date.now(),
    mode: 0,
    seat: 0,
    s: initial(),
    rolls: Array.from({ length: 50 }, () => roll()),
    aiRolls: Array.from({ length: 50 }, () => roll()),
  });
  const read = (k, f) => {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? f;
    } catch {
      return f;
    }
  };
  const deviceToken = localStorage.getItem('parley-device');
  const deviceScope = deviceToken ? 'linked-' + deviceToken.slice(7, 22) + '-' : '';
  const activeSession = deviceScope + 'parley-game';
  const recordPrefix = deviceScope + 'parley-match-';
  const savedMatch = JSON.parse(sessionStorage.getItem(activeSession) || 'null');
  let hasMatch = !!savedMatch;
  let menu = !(hasMatch && location.hash === '#play');
  let game = savedMatch || {
    ...empty(),
    s: mission(randomCase(Number(localStorage.getItem('parley-last') ?? -1)), 10),
  };
  let pack = pkg(game.s);
  let tabLimit = cap(game.s);
  let randomMode = true;
  let map = false;
  let selection = 0;
  let cut = nextCut(game.s);
  let tabMode = game.mode;
  let tabSeat = game.seat;
  let tabCase = game.s.c;
  let playback = null;
  let timer;
  let waitTimer;
  let busy = false;
  let netError = '';
  let storeError = false;
  let speed = 1;
  let paused = false;
  const selectedCell = 0;
  let invite = location.hash.match(/^#join=([A-Z2-9]{10})$/)?.[1] || '';
  window.addEventListener('hashchange', () => {
    const j = location.hash.match(/^#join=([A-Z2-9]{10})$/)?.[1];
    if (j && j !== game.code) {
      invite = j;
      box(modeName(1), joinForm());
    } else if (!j) {
      academy = location.hash === '#cards';
      if (!academy) {
        menu = location.hash !== '#play' || !hasMatch;
        playback = null;
      }
      draw();
    }
  });
  const live = () => game.s;
  const currentSide = () => Number(!!live().pending);
  const change = (v) => {
    game.s = v;
    pack = pkg(v);
    selection = 0;
    cut = nextCut(v);
    save();
  };
  function save() {
    if (!hasMatch) {
      return;
    }
    if (
      (game.s.signed || goodWalk(game.s)) &&
      game.s.story &&
      [1, 2].includes(game.mode) &&
      !game.practice &&
      !closed().includes(game.s.c)
    ) {
      try {
        localStorage.setItem('parley-closed', JSON.stringify(closed().concat(game.s.c)));
      } catch {}
    }
    try {
      localStorage.setItem('parley-last', game.s.c);
      sessionStorage.setItem(activeSession, JSON.stringify(game));
    } catch {
      storeError = true;
    }
    try {
      if (game.s.log.length || game.s.pending) {
        const archive = {
          practice: game.practice,
          model: game.model,
          id: game.id,
          date: game.date,
          mode: game.mode,
          seat: game.seat,
          s: game.s,
          rolls: game.rolls,
          aiRolls: game.aiRolls,
        };
        queueGame(archive);
        localStorage.setItem(recordPrefix + game.id, JSON.stringify(archive));
      }
    } catch {
      storeError = true;
    }
  }
  const original = () => (playback ? playback.record.s : game.s);
  const sellerSide = () => t('Seller’s hand|Säljarens kort|Карты продавца');
  const buyerSide = () => t('Buyer’s hand|Köparens kort|Карты покупателя');
  const matchLabel = () => t('Past games|Tidigare spel|Прошлые игры');
  const modes = () => t('New game|Nytt spel|Новая игра');
  const coach = () => t('Coach hint|Tips|Подсказка');
  const terms = () => t('Adjust offer|Ändra bud|Изменить цену');
  const mark = () => t('Play card|Spela kort|Сыграть');
  function noteRows(s) {
    return (
      s.log
        .map((e, i) =>
          (e.hints || [])
            .map(
              (n) =>
                '<article><b>' +
                rnd() +
                ' ' +
                (i + 1) +
                ' · ' +
                label(1, e.b) +
                '</b><p>“' +
                hint(s, n) +
                '”</p></article>',
            )
            .join(''),
        )
        .join('') ||
      '<p>' +
        t(
          'Ask about priorities, costs or evidence to uncover clues.|Fråga om behov, kostnad eller bevis för att få ledtrådar.|Спросите о потребностях, затратах или доказательствах, чтобы найти улики.',
        ) +
        '</p>'
    );
  }
  function judgmentText(e, detail = false) {
    if (!e?.bonus) {
      return '';
    }
    return (
      '<b>' +
      meetingTitle() +
      ' · ' +
      plus(e.bonus) +
      ' ' +
      pp() +
      '</b><p>' +
      pitches(e.pitch) +
      '</p>' +
      (detail && e.pitch !== e.answer
        ? '<p>' +
          t('Strongest response|Starkaste svar|Лучший ответ') +
          ' · ' +
          pitches(e.answer) +
          '</p>'
        : '')
    );
  }
  function notebook(s) {
    const decision = s.pending?.bonus ? s.pending : s.log.find((e) => e.bonus);
    box(
      notesTitle(),
      '<p>' +
        meetingTitle() +
        ' · ' +
        rnd() +
        ' ' +
        s.meeting +
        '</p>' +
        noteRows(s) +
        judgmentText(decision, true) +
        '<p>' +
        t(
          'Identify who decides and whether speed or risk matters most. A complete match adds 20 points to progress or approval before caps. A partial match costs 6 and a miss costs 18.|Identifiera beslutsfattaren och om tid eller risk är viktigast. Rätt svar ger 20 poäng till framsteg eller avtal före begränsningar. Delvis rätt kostar 6 och fel 18.|Определите, кто принимает решение и что важнее — скорость или риск. Точное совпадение даёт 20 пунктов к прогрессу или одобрению до ограничений. Частичное совпадение отнимает 6, промах — 18.',
        ) +
        '</p>',
    );
  }
  function pitchBox(s) {
    box(
      meetingTitle(),
      noteRows(s) +
        '<h3>' +
        t(
          'Which argument will you lead with?|Vilket argument börjar du med?|С какого аргумента начнёте?',
        ) +
        '</h3><p>' +
        t(
          'Choose once to play your card. This affects the rest of the deal.|Välj ett argument för att spela kortet. Valet påverkar resten av affären.|Выберите аргумент, чтобы сыграть карту. Решение повлияет на оставшиеся раунды.',
        ) +
        '</p>' +
        results.map((j) => btn('pitch', pitches(j), 'option', num(j))).join(''),
    );
  }
  function reveal(s, e) {
    return (
      (e?.hints || [])
        .map((n) => '<div class="clue">' + I('chat', 16) + ' “' + hint(s, n) + '”</div>')
        .join('') + judgmentText(e)
    );
  }
  const pairText = (s, m, b, d, offer = pkg(s)) => {
    const a = pairing(s, m, b, d, offer);
    const key = outcome(b === 4 ? 0 : 1);
    if (a.locked && s.log.length + 1 < s.meeting) {
      return meetingTitle() + ' · ' + rnd() + ' ' + s.meeting;
    }
    if (a.locked) {
      return (
        t(
          'Approval needs more progress.|Godkännande kräver fler framsteg.|Для согласования нужен прогресс.',
        ) +
        ' ' +
        flags(s).wins +
        ' / ' +
        hurdle(s)
      );
    }
    return (
      '<b>' +
      label(0, m) +
      ' × ' +
      label(1, b) +
      '</b><br>' +
      key +
      ' · ' +
      t('pair|kortpar|пара') +
      ' ' +
      plus(a.boost) +
      ' ' +
      pp() +
      ' · ' +
      t('context|läge|контекст') +
      ' ' +
      plus(a.context) +
      ' ' +
      pp() +
      (b === 4 ? ' · ' + t('discount|rabatt|скидка') + ' +' + a.d + ' ' + pp() : '') +
      (lang === 2 ? ' ' : '. ') +
      (a.pressure
        ? t(
            'Early closing raises exit risk.|Tidigt avslut ökar avbrottsrisken.|Раннее закрытие повышает риск отказа. ',
          )
        : effect(1, b)) +
      (a.repeat
        ? ' ' +
          t(
            'Repeated cards cost momentum.|Upprepning bromsar samtalet.|Повторные ходы снижают шансы.',
          )
        : '')
    );
  };
  const roundResult = (s, e) =>
    e.o === 0
      ? t(
          'Finance approved the contract.|Ekonomichefen godkände avtalet.|Финансовый директор согласовал договор.',
        )
      : e.o === 1
        ? t(
            'The teams have agreed on a next step. Future approval is easier.|Parterna har enats om nästa steg. Det underlättar ett kommande beslut.|Стороны согласовали следующий шаг. Получить одобрение станет проще.',
          )
        : e.o === 2
          ? t(
              'No agreement yet. A round has passed without progress.|Ingen enighet. En runda har gått utan framsteg.|Договориться не удалось. Раунд прошёл без продвижения.',
            )
          : t(
              'The buyer has ended negotiations.|Köparen avbröt förhandlingen.|Покупатель прекратил переговоры.',
            );
  function top(s, round) {
    const mode = playback ? playback.record.mode : game.mode;
    return `<div class="context flex">${caseButton(s.c)}
 <div class="round flex"><span>${rnd()} <b>${round}</b> / ${cap(s)}</span><div class="pips flex">${cap(s) > 5 ? t('Progress|Framsteg|Прогресс') + ' ' + flags(s).wins + '/' + hurdle(s) : all.map((i) => '<i class="' + (i < round - 1 ? 'done' : i === round - 1 ? 'now' : '') + '"></i>').join('')}</div></div>
 ${btn('brief', '<span>' + t('Annual offer|Årspris|Цена за год') + '</span><b>' + money(price(s, s.pending?.d ?? discount(s))) + '</b>', 'price')}</div>
 <div class="session flex line">${btn('setup', I('slider', 17) + modeName(mode) + I('down', 15), 'gold')}
 ${s.meeting ? btn('notes', I('chat', 16) + notesTitle() + ' ' + clues(s).length + '/2 · ' + rnd() + ' ' + s.meeting, 'gold notes') : ''}
 ${game.mode === 1 && !playback ? btn('room', game.code + ' ' + I('info', 16), 'gold') : watching() ? btn('brief', I('case', 17) + t('Deal brief|Affärsmål|Цели сторон'), 'gold') : btn('academy', I('cards', 17) + academyTitle(), 'gold')}
 </div>`;
  }
  const mainLabel = () => t('Main menu|Huvudmeny|Главное меню');
  const howLabel = () => t('How to play|Så spelar du|Как играть');
  const atMenu = () => menu && !playback;
  function enterGame() {
    menu = false;
    academy = false;
    hasMatch = true;
    history.replaceState(null, '', location.pathname + '#play');
  }
  function goHome() {
    menu = true;
    academy = false;
    playback = null;
    map = false;
    history.replaceState(null, '', location.pathname);
    draw();
    window.scrollTo(0, 0);
  }
  function homeScreen() {
    const resume = hasMatch && !(game.s.edition ? game.s.over : end(game.s));
    const hand = [2, 1, 3, 4, 0]
      .map((j, k) => {
        const pos = k - 2;
        return (
          '<div class="card suit' +
          j +
          '" style="--slot:' +
          pos +
          ';--rise:' +
          pos * pos +
          ';z-index:' +
          (5 - Math.abs(pos)) +
          '">' +
          art(0, j) +
          '<div class="paper">' +
          (pos === 0
            ? '<div class="suit">' +
              suit(0, j) +
              '</div><strong>' +
              t('Meet halfway|Mötas på mitten|Навстречу друг другу') +
              '</strong><span>“' +
              t(
                'What price would work for both of us?|Vilket pris funkar för oss båda?|Какая цена устроит нас обоих?',
              ) +
              '”</span>'
            : '<div class="foil">' + I('star', 36) + '</div>') +
          '</div></div>'
        );
      })
      .join('');
    return (
      '<section class="startHall"><div class="menuCopy"><div class="kicker">' +
      I('star', 15) +
      t(
        'A quick card game about making deals|Ett snabbt kortspel om att göra affär|Быстрая карточная игра о сделках',
      ) +
      '</div><h1>' +
      t('Make a deal|Gör en affär|Заключите сделку') +
      '<em>.</em></h1>' +
      '<p>' +
      t(
        'Every card is something you can say. Pick your words, read the other side and shake hands before time runs out.|Varje kort är något du kan säga. Välj dina ord, läs av motparten och skaka hand innan tiden tar slut.|Каждая карта — это реплика. Выбирайте слова, разгадайте собеседника и пожмите руки, пока не вышло время.',
      ) +
      '</p>' +
      '<div class="menuChoices">' +
      btn('quick', I('play', 18) + t('Play now|Spela nu|Играть'), 'primary') +
      (resume
        ? btn(
            'resumeGame',
            I('history', 18) +
              t('Continue game|Fortsätt spelet|Продолжить игру') +
              ' · ' +
              scenarios(game.s.c),
            'secondary resumeGame',
          )
        : '') +
      btn(
        'setup',
        I('slider', 18) + t('More ways to play|Fler sätt att spela|Другие режимы'),
        'secondary',
      ) +
      btn('guide', I('help') + howLabel(), 'secondary') +
      '</div>' +
      (closed().length ? '<p class="progress">' + progressText() + '</p>' : '') +
      '</div>' +
      '<div class="showHand" aria-hidden="true"><div class="medallion"></div>' +
      hand +
      '</div></section>'
    );
  }
  // The text under the start screen comes with the page, so a language change fetches the other version.
  function showAbout() {
    const about = $('#about');
    const code = langPaths[lang].slice(1);
    // Never show it in the wrong language while the right one is on its way.
    about.hidden = !atMenu() || about.lang !== code;
    if (about.dataset) {
      about.dataset.on = 1;
    }
    if (!atMenu() || about.lang === code || typeof DOMParser === 'undefined') {
      return;
    }
    fetch('/about' + langPaths[lang])
      .then((r) => r.text())
      .then((html) => {
        const next = new DOMParser().parseFromString(html, 'text/html').querySelector('#about');
        if (next && next.lang === langPaths[lang].slice(1)) {
          about.lang = next.lang;
          about.innerHTML = next.innerHTML;
          about.hidden = !atMenu();
        }
      })
      .catch(() => {});
  }
  function nav() {
    document.documentElement.lang = ['en', 'sv', 'ru'][lang];
    document.title = t(
      'Parley: a free card game for practising sales negotiation|Parley: gratis kortspel där du övar på att förhandla|Parley: бесплатная карточная игра о переговорах',
    );
    showAbout();
    $('.brand').title = mainLabel();
    $('.brand').ariaLabel = 'Parley · ' + mainLabel();
    if (atMenu()) {
      $('.switch').innerHTML = '';
      $('.tools').innerHTML =
        btn(
          'leader',
          trophy() + '<span>' + ranking() + '</span>',
          'gold',
          'aria-label="' + ranking() + '"',
        ) +
        btn(
          'archive',
          I('history') + '<span>' + t('Past games|Tidigare spel|Прошлые игры') + '</span>',
          '',
          'aria-label="' + matchLabel() + '"',
        ) +
        btn(
          'language',
          ['EN', 'SV', 'RU'][lang],
          'language',
          'aria-label="' + ['EN', 'SV', 'RU'][lang] + ': English · Svenska · Русский"',
        );
      return;
    }
    $('.switch').innerHTML =
      btn(
        'board',
        I('board') + t('Game board|Spelbord|Игровой стол'),
        '',
        pressed(!map && !academy),
      ) +
      (watching() || academy
        ? btn('academy', I('cards') + academyTitle(), '', pressed(academy))
        : btn('map', I('map') + t('What if?|Tänk om?|А что, если?'), '', pressed(map)));
    $('.tools').innerHTML =
      btn(
        'leader',
        trophy() + '<span>' + ranking() + '</span>',
        'boardTrophy',
        'aria-label="' + ranking() + '" title="' + ranking() + '"',
      ) +
      btn(
        'archive',
        I('history') + '<span>' + t('Past games|Tidigare spel|Прошлые игры') + '</span>',
        '',
        'aria-label="' + matchLabel() + '" title="' + matchLabel() + '"',
      ) +
      btn('setup', I('restart'), '', 'aria-label="' + modes() + '" title="' + modes() + '"') +
      btn('help', I('help'), '', 'aria-label="' + t('Help|Hjälp|Помощь') + '"') +
      btn(
        'language',
        ['EN', 'SV', 'RU'][lang],
        'language',
        'aria-label="' + ['EN', 'SV', 'RU'][lang] + ': English · Svenska · Русский"',
      );
  }
  function odds(p, base, title, action = 'compare') {
    return `<aside><div class="flex line"><h2>${title}${btn('rules', I('info', 16), 'mini', 'aria-label="' + t('Rules|Regler|Правила') + '"')}</h2>${action ? btn(action, t('Compare|Jämför|Сравнить'), 'caption') : ''}</div>${p.map((v, i) => `<div class="stat o${i}"><span>${outcome(i)}</span><div class="track"><div style="width:${v}%"></div></div><b>${v}%</b><small>${base ? plus(v - base[i]) : ''}</small></div>`).join('')}</aside>`;
  }
  // AVIF pictures are smaller. Browsers that can't choose between formats get WebP.
  const picture =
    typeof CSS !== 'undefined' &&
    CSS.supports('background-image', 'image-set(url("a") type("image/avif"))')
      ? 'avif'
      : 'webp';
  // Every card has its own picture. The number says which part stays visible in a wide, low frame.
  const artFocus = [
    [
      [40, 50, 20, 45, 35, 45],
      [20, 30, 35, 55, 80, 45],
      [30, 55, 45, 60, 30, 45],
      [45, 35, 45, 50, 50, 40],
      [45, 50, 50, 45, 50, 45],
    ],
    [
      [50, 45, 50, 40, 45, 60],
      [50, 30, 60, 50, 50, 45],
      [45, 50, 50, 50, 50, 55],
      [45, 50, 50, 50, 50, 45],
      [30, 50, 50, 50, 55, 55],
    ],
  ];
  const specialArt = { 50: 0, 51: 1, 60: 4, 80: 5 };
  const cardFile = (i, id) =>
    id in specialArt
      ? 'card-x-' + (specialArt[id] + (i && id < 60 ? 2 : 0))
      : id < 60
        ? 'card-' + (i ? 'b' : 's') + which(id) + '-' + (id % 10)
        : '';
  const cardArt = (i, id, fallback) => {
    const file = cardFile(i, id);
    return file
      ? '<div aria-hidden="true" class="art own" style="background-image:url(' +
          file +
          '.' +
          picture +
          '?v=__CARDS__);background-position-y:' +
          (id < 50 ? (artFocus[i][which(id)][id % 10] ?? 45) : 45) +
          '%"></div>'
      : art(i, fallback);
  };
  // Fetch the rest of the hand early, so changing group never shows an empty frame.
  const fetchedArt = new Set();
  function warmArt(i, ids) {
    for (const id of ids) {
      const file = cardFile(i, id);
      if (file && !fetchedArt.has(file)) {
        fetchedArt.add(file);
        new Image().src = file + '.' + picture + '?v=__CARDS__';
      }
    }
  }
  function card(i, j, d, active = false, a = 'card', offer = pack) {
    return btn(
      a,
      art(i, j) +
        '<div class="paper"><div class="suit">' +
        suit(i, j) +
        '</div><strong>' +
        label(i, j) +
        '</strong><span>' +
        ability(i, j, d, offer) +
        '</span></div>' +
        (active ? '<div class="tick">' + I('check', 16) + '</div>' : ''),
      'card suit' + j,
      num(j) + ' ' + pressed(active),
    );
  }
  function quote(s) {
    const last = s.log.at(-1);
    const e = s.pending || last;
    return !e
      ? openLine(s.c)
      : s.pending
        ? say(s, 0, e.m, e.d, e.pack)
        : say(
            { ...rewind(s, s.log.length - 1), pending: { m: e.m, d: e.d, pack: e.pack } },
            1,
            e.b,
            e.d,
          );
  }
  function player(s) {
    const i = s.pending ? 0 : 1;
    const l = s.log.at(-1);
    return (
      '<div class="buyer flex"><div class="portrait">' +
      art(i, 5) +
      '</div><div class="says"><div class="identity"><b>' +
      roleName(i) +
      '</b><span>' +
      side(i) +
      '</span></div><blockquote>“' +
      quote(s) +
      '”</blockquote><div class="tag">' +
      I('cards', 16) +
      (s.pending
        ? label(0, s.pending.m)
        : l
          ? label(1, l.b) + ' · ' + outcome(l.o)
          : t('Opening objection|Invändning|Возражение')) +
      '</div></div></div>'
    );
  }
  function prob(s, j) {
    return s.pending
      ? pairing(s, s.pending.m, j, s.pending.d).p
      : forecast(s, j, cut, j === 3 ? pack : pkg(s));
  }
  let horizon = Math.max(1, Math.min(5, Number(localStorage.getItem('parley-depth')) || 5));
  let plan = null;
  let focusRow = 0;
  let baseline = null;
  let meetingPlan = 'evidence';
  const pc = (v) => Math.round(100 * v) + (lang === 1 ? ' %' : '%');
  const stepsLeft = (s) => Math.min(cap(s) - s.log.length, 5);
  function seedPlan(s) {
    const round = s.log.length + 1;
    const ready = flags(s);
    const i = s.pending ? 1 : 0;
    const script = [
      ...(!ready.known ? [0] : []),
      ...(!ready.proof ? [2] : []),
      ...(!ready.value ? [1] : []),
      3,
      4,
    ];
    const list = all.slice(0, stepsLeft(s)).map((k) => {
      const m = round + k === cap(s) ? 4 : (script[k] ?? 4);
      return {
        m,
        b: -1,
        d: Math.max(goals[s.c], discount(s.pending ? { log: [s.pending] } : s)),
        pack: deals[s.c][2],
      };
    });
    if (i) {
      list[0] = { m: s.pending.m, b: selection, d: s.pending.d, pack: s.pending.pack };
    } else {
      Object.assign(list[0], { m: selection, d: cut, pack });
    }
    return list;
  }
  function syncPlan(s) {
    if (!plan || plan.s !== s) {
      plan = { s, steps: seedPlan(s) };
      focusRow = 0;
      baseline = null;
      meetingPlan = 'evidence';
    }
    if (s.pending) {
      plan.steps[0].b = selection;
    } else {
      Object.assign(plan.steps[0], { m: selection, d: cut, pack });
    }
    for (
      let i = 1, d = plan.steps[0].m === 3 ? plan.steps[0].d : discount(s);
      i < plan.steps.length;
      i++
    ) {
      const a = plan.steps[i];
      a.d = Math.max(a.d, d);
      if (a.m === 3) {
        d = a.d;
      }
    }
  }
  function planPicker(key, choices, v, aria, disabled = false) {
    return (
      '<select aria-label="' +
      aria +
      '" data-planner="' +
      key +
      '" ' +
      (disabled ? 'disabled' : '') +
      '>' +
      choices
        .map(
          ([value, name]) =>
            '<option value="' +
            value +
            '" ' +
            (value === v ? 'selected' : '') +
            '>' +
            name +
            '</option>',
        )
        .join('') +
      '</select>'
    );
  }
  const mixed = () => t('All replies|Alla svar|Все ответы');
  const movesLabel = () => t('Rounds ahead|Rundor framåt|Раундов вперёд');
  const signedBy = () => t('Signed by then|Avtal hittills|Шанс сделки');
  const active = () => t('Still open|Pågår|В игре');
  const walk = () => t('Walked away|Avbrutet|Отказ');
  const timed = () => t('Timed out|Tiden ute|Время вышло');
  function depthNav(s) {
    const max = stepsLeft(s);
    return (
      '<div class="depth flex line"><div class="flex"><b>' +
      movesLabel() +
      '</b><div class="flex">' +
      all
        .map((k) =>
          btn(
            'depth',
            k + 1,
            '',
            num(k + 1) +
              ' ' +
              pressed(k + 1 === Math.min(max, horizon)) +
              (k >= max ? ' disabled' : ''),
          ),
        )
        .join('') +
      '</div></div>' +
      btn('planGuide', I('info', 17) + t('Forecast rules|Prognosregler|Как считаем'), 'gold') +
      '</div>'
    );
  }
  function planner(s) {
    syncPlan(s);
    const n = Math.min(stepsLeft(s), horizon);
    if (n === 1) {
      return depthNav(s) + graph(s, currentSide(), prob(s, selection));
    }
    focusRow = Math.min(n - 1, focusRow);
    const slots = plan.steps.slice(0, n);
    const report = planAhead(s, slots, meetingPlan);
    const endRow = report.at(-1);
    const compare = baseline && planAhead(s, baseline.steps.slice(0, n), baseline.method).at(-1);
    const at = focusRow;
    const row = report[at];
    const step = slots[at];
    const liveMove = at === 0;
    const delta = compare ? Math.round((endRow.closed - compare.closed) * 1000) / 10 : null;
    const before =
      slots
        .slice(0, at)
        .filter((a) => a.m === 3)
        .at(-1)?.d ?? discount(s);
    const can = !(liveMove && s.pending);
    const seller = planPicker(
      'seller',
      all.map((j) => [j, label(0, j)]),
      step.m,
      side(0),
      !can,
    );
    const buyer = planPicker(
      'buyer',
      [...(!can ? [] : [[-1, mixed()]]), ...all.map((j) => [j, label(1, j)])],
      step.b,
      side(1),
    );
    const trade =
      step.m === 3
        ? '<div class="dealField">' +
          planPicker(
            'discount',
            [5, 10, 15].filter((v) => v >= before).map((v) => [v, v + '% · ' + money(price(s, v))]),
            step.d,
            terms(),
            !can,
          ) +
          planPicker(
            'pack',
            Array.from({ length: 10 }, (_, i) => [i, packName(i)]),
            step.pack,
            terms(),
            !can,
          ) +
          '</div>'
        : '';
    const meet = s.meeting > s.log.length && s.meeting <= s.log.length + n;
    const selector = meet
      ? '<label>' +
        meetingTitle() +
        ' · ' +
        rnd() +
        ' ' +
        s.meeting +
        planPicker(
          'meeting',
          [
            ['evidence', t('Use clues|Använd ledtrådar|По уликам')],
            ['full', t('Full match|Full träff|Точно')],
            ['partial', t('Partial match|Delvis rätt|Частично')],
            ['miss', t('Miss|Fel svar|Промах')],
          ],
          meetingPlan,
          meetingTitle(),
        ) +
        '</label>'
      : '';
    const stats = [
      [signedBy(), pc(endRow.closed), 'o0'],
      [active(), pc(endRow.open), 'o2'],
      [walk(), pc(endRow.lost), 'o3'],
      [timed(), pc(endRow.expired), 'o1'],
      [
        t('Expected annual revenue|Förväntad årsintäkt|Ожидаемая выручка'),
        money(Math.round(endRow.value)),
        '',
      ],
    ];
    return (
      depthNav(s) +
      `
 <section class="planpane">
 <div class="planhead flex line"><h2>${t('Deal path|Affärsplan|План сделки')} · ${rnd()} ${s.log.length + 1}–${s.log.length + n}</h2><div class="flex">
 ${btn('pin', baseline ? t('Clear comparison|Rensa jämförelse|Убрать сравнение') : t('Pin forecast|Spara prognos|Сравнить с текущим'), 'gold')}
 ${btn('resetplan', I('restart', 17), 'mini', 'aria-label="' + t('Reset plan|Återställ plan|Сбросить план') + '"')}</div></div>
 <div class="planstats">${stats.map(([a, v, c]) => '<div class="' + c + '"><small>' + a + '</small><strong>' + v + '</strong></div>').join('')}</div>
 ${compare ? '<div class="pinned">' + t('Pinned|Sparad|Базовый прогноз') + ' · ' + pc(compare.closed) + ' · ' + t('Change|Ändring|Изменение') + ' ' + plus(delta) + ' ' + pp() + ' · ' + money(Math.round(endRow.value - compare.value)) + '</div>' : ''}
 <div class="route" style="--count:${n}">${slots
   .map((a, k) =>
     btn(
       'route',
       '<div class="flex line"><small>' +
         rnd() +
         ' ' +
         (s.log.length + k + 1) +
         '</small>' +
         (s.meeting === s.log.length + k + 1 ? I('star', 15) : '') +
         '</div>' +
         '<div class="moveTile">' +
         art(0, a.m) +
         '<span>' +
         label(0, a.m) +
         (a.m === 3 ? ' · ' + a.d + '%' : '') +
         '</span></div>' +
         '<div class="moveTile">' +
         (a.b === -1 ? '<div class="mix">' + I('cards') + '</div>' : art(1, a.b)) +
         '<span>' +
         (a.b === -1 ? mixed() : label(1, a.b)) +
         '</span></div>' +
         '<div class="plot">' +
         ['closed', 'open', 'expired', 'lost']
           .map(
             (key, j) =>
               '<i class="o' +
               [0, 2, 1, 3][j] +
               '" style="width:' +
               100 * report[k][key] +
               '%"></i>',
           )
           .join('') +
         '</div><div class="flex line bottom"><small>' +
         signedBy() +
         '</small><b>' +
         pc(report[k].closed) +
         '</b></div>',
       'stepTile',
       num(k) + ' ' + pressed(k === at),
     ),
   )
   .join('')}</div>
 <div class="editPath"><b>${rnd()} ${s.log.length + at + 1}</b><label>${side(0)}${seller}</label><label>${side(1)}${buyer}</label>${selector}</div>
 ${trade}
 <div class="planhelp">${t('Chance of reaching this round|Chans att nå rundan|Вероятность дойти до раунда')} <b>${pc(row.reach)}</b> · ${t('New signatures|Nya avtal|Прирост шанса сделки')} <b>+${(row.gain * 100).toFixed(1)} ${pp()}</b> · ${t('Progress this round|Framsteg i rundan|Прогресс в раунде')} <b>${pc(row.progress)}</b></div>
 <p class="planhelp">${t('Select a round to edit. Only the current card below is played. Future replies are assumptions.|Välj en runda att ändra. Bara kortet nedan spelas. Framtida svar är antaganden.|Выберите раунд для изменения. Разыгрывается только текущая карта ниже. Будущие ответы — предположения.')}</p>
 </section>`
    );
  }
  function guidePlan() {
    box(
      movesLabel(),
      '<p>' +
        t(
          'Each round pairs one seller card with a buyer reply. All replies uses the simulated buyer strategy. A specific reply assumes the buyer chooses it whenever the round is reached.|Varje runda parar säljarens kort med köparens svar. Alla svar vägs med köparens strategi. Ett valt svar antas varje gång rundan nås.|Раунд состоит из карты продавца и ответа покупателя. Все ответы взвешены по стратегии покупателя. Указанный ответ считается заданным при достижении раунда.',
        ) +
        '</p><p>' +
        t(
          'Signing or leaving stops that branch. Open deals expire at the round limit. Expected revenue is the sum of each signed price times its probability. Unfinished deals count as zero.|Avtal eller avbrott avslutar grenen. Vid sista rundan löper öppna affärer ut. Förväntad intäkt viktar varje avtal efter sannolikhet. Öppna affärer ger noll.|Подпись или отказ завершают ветку. После последнего раунда время истекает. Ожидаемая выручка учитывает цену и вероятность каждой сделки. Открытые сделки дают ноль.',
        ) +
        '</p><p>' +
        t(
          'Use clues assumes correct use of each revealed clue and a 50% guess for each unknown one. Pin the forecast to compare changes at the same depth. These estimates run locally and use no API credits.|Ledtrådar antas tolkas rätt. Varje okänd ledtråd ger 50 % chans att gissa rätt. Spara prognosen för jämförelse på samma djup. Beräkningen är lokal utan API-kostnad.|Считаем, что найденные улики поняты верно, а неизвестные угаданы с вероятностью 50%. Закрепите прогноз для сравнения на той же глубине. Расчёт локальный, без затрат API.',
        ) +
        '</p>',
    );
  }
  document.addEventListener('change', (ev) => {
    const key = ev.target.dataset.planner;
    if (!key || !plan) {
      return;
    }
    const step = plan.steps[focusRow];
    const v = Number(ev.target.value);
    if (key === 'meeting') {
      meetingPlan = ev.target.value;
    } else {
      step[{ seller: 'm', buyer: 'b', discount: 'd', pack: 'pack' }[key]] = v;
    }
    if (!focusRow) {
      if (game.s.pending) {
        selection = step.b;
      } else {
        selection = step.m;
        cut = step.d;
        pack = step.pack;
      }
    }
    draw('[data-planner="' + key + '"]');
  });

  function graph(s, i, p) {
    const rows = [10, 30, 50, 70, 90];
    const ry = [12.5, 37.5, 62.5, 87.5];
    const canForce = game.mode === 0 && i;
    return `<div class="graphhead flex"><div class="flex">${art(1 - i, 5)}<div><div class="kicker">${side(1 - i)}</div>“${quote(s)}”</div></div>${btn('coach', I('coach') + coach(), 'gold')}</div>
 <div class="graph"><div class="moves">${all.map((j) => btn('card', art(i, j) + '<b>' + label(i, j) + '</b>', 'node', num(j) + ' ' + pressed(j === selection))).join('')}</div><div class="links"><svg viewBox="0 0 100 100" preserveAspectRatio="none">
 ${rows.map((y, j) => `<path class="${j === selection ? 'active' : ''}" d="M0 ${y} C 24 ${y} 26 50 50 50"/>`).join('')}
 ${ry.map((y, j) => `<path class="o${j}" style="stroke-width:${p[j] ? 1 + p[j] / 12 : 0}" d="M50 50 C 75 50 73 ${y} 100 ${y}"/>`).join('')}</svg>
 <div class="hub">${I('star', 21)}</div></div><div class="responses">${p.map((v, j) => btn(canForce && v ? 'branch' : 'compare', '<div class="flex"><b>' + outcome(j) + '</b><strong>' + v + '%</strong></div><div class="short">' + roundResult(s, { o: j }) + '</div>', 'node o' + j, num(j))).join('')}</div></div>
 <div class="graphnote">${canForce ? t('Choose an outcome to explore a branch, or play to draw normally.|Välj ett utfall för att testa det eller spela som vanligt.|Выберите исход для проверки ветки или сыграйте как обычно.') : i ? t('Odds for these two cards.|Sannolikheter för kortparet.|Шансы для этой пары карт.') : t('Forecast across five possible buyer replies. Select an outcome to compare.|Prognos för fem möjliga svar. Välj ett utfall för att jämföra.|Прогноз по пяти возможным ответам покупателя. Нажмите на исход для сравнения.')}</div>`;
  }
  function table(s) {
    const i = currentSide();
    const p = prob(s, selection);
    const base = i ? forecast(s, s.pending.m, s.pending.d) : null;
    const opening = !s.log.length;
    const hand = map
      ? planner(s)
      : `${opening ? disposition(s, i) : ''}<div class="tabletop">${opening ? '<div class="openingNote"><h2>' + t('Your goal|Ditt mål|Ваша цель') + '</h2>' + t('Agree on a yearly price of |Enas om ett årspris på |Согласуйте цену за год ') + (i ? '≤ ' : '≥ ') + money(price(s, goals[s.c])) + ' · ' + t('Get approval before the deadline.|Få ett godkännande före tidsfristen.|Получите согласование в срок.') + '</div>' : player(s)}${odds(p, base, i ? t('Pair odds|Kortparets odds|Шансы пары') : t('Forecast|Prognos|Прогноз'))}</div>
 <div class="handhead flex"><h2>${I('cards', 21)} ${i ? buyerSide() : sellerSide()}</h2><div class="rule"></div>${btn('coach', I('coach', 18) + coach(), 'gold')}</div>
 <div class="hand">${all.map((j) => card(i, j, cut, selection === j)).join('')}</div>`;
    const note = i
      ? pairText(s, s.pending.m, selection, s.pending.d)
      : selection === 3
        ? lens(0, 3, s.c)
        : effect(0, selection);
    return (
      hand +
      `<section class="tray flex"><div class="reply"><div class="kicker">${side(i)} · ${label(i, selection)} ${!i && selection === 3 ? btn('terms', I('slider', 16) + terms(), 'gold') : ''}</div>
 “${say(s, i, selection, i ? s.pending.d : selection === 3 ? cut : discount(s), pack)}”</div>${btn('play', I('play', 16) + (meetingNow(s) ? meetingTitle() : mark()), 'primary', busy ? 'disabled' : '')}</section>
 <div class="note">${note}</div>`
    );
  }
  function historyLine(s, e, k) {
    const pre = rewind(s, k);
    const p = pairing({ ...pre, pending: e }, e.m, e.b, e.d, e.pack).p;
    return (
      '<article><b>' +
      rnd() +
      ' ' +
      (k + 1) +
      ' · ' +
      outcome(e.o) +
      ' (' +
      p[e.o] +
      '%)' +
      (e.forced ? ' · ' + t('Chosen branch|Vald gren|Выбранная ветка') : '') +
      '</b><p>' +
      label(0, e.m) +
      ' · ' +
      label(1, e.b) +
      ' · ' +
      money(price(s, e.d)) +
      '</p>' +
      btn('seek', t('Watch|Visa|Смотреть'), 'gold', num(k)) +
      (game.mode !== 1 && !playback
        ? btn('fork', t('Try again|Försök igen|Переиграть'), 'gold', num(k))
        : '') +
      '</article>'
    );
  }
  function review(s) {
    const win = end(s) === 1;
    const l = s.log.at(-1);
    const k = s.log.length - 1;
    const pre = rewind(s, k);
    const goal = goals[s.c];
    const f = flags(s);
    const saved = money(prices[s.c] - price(s));
    const sellerOK = win && discount(s) <= goal;
    const buyerOK = win && f.proof && discount(s) >= goal;
    const a = all
      .map((m) => ({
        m,
        p: pairing({ ...pre, pending: l }, m, l.b, m === 3 ? nextCut(pre) : discount(pre)).p,
      }))
      .filter((v) => v.m !== l.m)
      .sort((a, b) => b.p[0] * 2 + b.p[1] - b.p[3] - (a.p[0] * 2 + a.p[1] - a.p[3]))[0];
    const measure = l.b === 4 ? 0 : 1;
    return `<section class="review">${art(1, 5)}<div class="kicker">${rnd()} ${s.log.length} / ${cap(s)} ${s.log.some((e) => e.forced) ? ' · ' + t('Chosen branch|Vald gren|Выбранная ветка') : ''}</div><h1>${finish(s)}</h1>
 <p>${win ? money(price(s)) + ' / ' + yr() + ' · ' + (discount(s) ? packName(pkg(s)) : t('1 year|1 år|1 год')) + ' · ' + t('Saved annually|Årlig besparing|Экономия в год') + ' ' + saved : t('No booked revenue|Ingen intäkt|Контракт не заключён')}</p>
 <div class="lesson"><b>${t('Deal review|Utvärdering|Разбор сделки')}</b><p>${side(0)} · ${sellerOK ? '✓' : '–'} ${t('Signed at or above|Avtal på minst|Контракт от')} ${money(price(s, goal))}<br>${side(1)} · ${buyerOK ? '✓' : '–'} ${t('Evidence and a signed price at or below|Bevis och avtal på högst|Факты и договор не дороже')} ${money(price(s, goal))}</p>
 ${judgmentText(
   s.log.find((e) => e.bonus),
   true,
 )}<small>${pairText({ ...pre, pending: l }, l.m, l.b, l.d, l.pack)}</small><div class="counterfactual"><b>${t('What if|Tänk om|Что если')} · ${label(0, a.m)} × ${label(1, l.b)}</b><p>${outcome(measure)} · ${pairing({ ...pre, pending: l }, l.m, l.b, l.d, l.pack).p[measure]}% → ${a.p[measure]}% · ${money(price(pre, a.m === 3 ? nextCut(pre) : discount(pre)))}/${yr()}</p>${btn('try', t('Practice this pair|Öva på kortparet|Проверить эту пару'), 'gold', num(a.m))}</div></div>
 <div class="actions flex">${btn('history', matchLabel(), 'secondary')}${btn('watch', t('Watch replay|Se repris|Смотреть повтор'), 'secondary')}${btn('setup', modes(), 'primary')}</div></section>`;
  }
  // A replay cursor visits one seller move, one buyer move and one result per round.
  const length = (s) => s.log.length * 3 + Number(!!s.pending);
  const record = () => playback?.record || game;
  const watching = () => !!playback || game.mode === 3;
  function generate() {
    const s = game.s;
    if (end(s)) {
      return;
    }
    const { m, d, pack: aiPack } = sellerAI(s);
    const b = sample(policy(s, m, d), game.aiRolls[s.log.length] ?? roll());
    change(play(play(s, m, d, 0, null, aiPack, infer(s)), b, d, game.rolls[s.log.length]));
  }
  function scene() {
    const s = original();
    const pos = playback?.pos ?? game.pos ?? 0;
    const k = Math.floor(pos / 3);
    const stage = pos % 3;
    if (pos >= length(s)) {
      return null;
    }
    const e = s.log[k] || s.pending;
    const pre = rewind(s, k);
    const post = { ...pre, pending: e };
    return {
      e,
      k,
      stage,
      pre,
      post,
      pos,
      p: stage ? pairing(post, e.m, e.b, e.d, e.pack).p : forecast(pre, e.m, e.d, e.pack),
      base: forecast(post, e.m, e.d, e.pack),
    };
  }
  function watchControls(pos, max) {
    const replay = !!playback;
    return (
      '<div class="transport flex line"><b>' +
      (replay ? t('Replay|Repris|Повтор') : t('Observer|Åskådare|Наблюдатель')) +
      '</b><div class="flex">' +
      btn(
        'prev',
        '◀',
        '',
        'aria-label="' + t('Back|Bakåt|Назад') + '" ' + (!pos ? 'disabled' : ''),
      ) +
      btn('pause', paused ? t('Play|Spela|Пуск') : t('Pause|Paus|Пауза'), 'secondary') +
      btn('next', '▶', '', 'aria-label="' + t('Step|Steg|Шаг') + '"') +
      btn('speed', speed + '×') +
      '</div>' +
      btn('exitWatch', replay ? t('Exit|Stäng|Выйти') : matchLabel(), 'gold') +
      '</div><div class="scrub">' +
      Array.from({ length: max }, (_, i) =>
        btn(
          'jump',
          '',
          i <= pos ? 'seen' : '',
          num(i) + ' aria-label="' + t('Step|Steg|Шаг') + ' ' + (i + 1) + '"',
        ),
      ).join('') +
      '</div>'
    );
  }
  function reason(s, e) {
    const last = s.log.at(-1);
    const x = forecast(s, e.m, e.d, e.pack);
    const other = e.m === 4 ? 2 : 4;
    const y = forecast(s, other, e.d);
    const key = x[0] > y[0] ? 0 : x[1] > y[1] ? 1 : 3;
    return (
      t('Compared with |Jämfört med |В сравнении с ') +
      label(0, other) +
      ' · ' +
      outcome(key) +
      ' ' +
      y[key] +
      '% → ' +
      x[key] +
      '%.' +
      (e.m === 3
        ? ' ' + money(prices[s.c] - price(s, e.d)) + ' / ' + yr() + ' · ' + packName(e.pack)
        : '')
    );
  }
  function theatre() {
    const s = original();
    const z = scene();
    const r = record();
    if (!z) {
      return (
        (playback
          ? '<div class="flex line endbar">' +
            btn('exitWatch', t('Exit replay|Stäng repris|Закрыть повтор'), 'gold') +
            btn('fromStart', t('Watch again|Se igen|Ещё раз'), 'gold') +
            '</div>'
          : '') +
        (end(s)
          ? review(s)
          : '<div class="review"><h2>' +
            finish(s) +
            '</h2>' +
            t('Recording ends here.|Inspelningen slutar här.|Конец записи.') +
            '</div>')
      );
    }
    const { e, k, stage, pre, post, p, base, pos } = z;
    const active = stage === 1 ? 1 : 0;
    const j = stage === 1 ? e.b : e.m;
    const shown = (i, j) =>
      '<div class="actor ' +
      (i ? 'right' : 'left') +
      ' ' +
      (stage === i ? 'land' : '') +
      '"><div class="identity">' +
      art(i, 5) +
      '<b>' +
      roleName(i) +
      '</b> · ' +
      side(i) +
      '</div>' +
      card(i, j, e.d, false, 'rules', e.pack) +
      '<p>“' +
      say(i ? post : pre, i, j, e.d, e.pack) +
      '”</p></div>';
    const other = stage
      ? shown(1, e.b)
      : '<div class="actor right"><div class="identity">' +
        art(1, 5) +
        '<b>' +
        roleName(1) +
        '</b> · ' +
        side(1) +
        '</div><div class="backcard">' +
        I('star', 52) +
        '</div><p>“' +
        quote(pre) +
        '”</p></div>';
    const why =
      stage === 0
        ? effect(0, e.m) + judgmentText(e)
        : stage === 1
          ? pairText(post, e.m, e.b, e.d, e.pack)
          : roundResult(pre, e) + reveal(pre, e);
    const head =
      stage === 2
        ? outcome(e.o) + ' · ' + p[e.o] + '%' + (e.forced ? ' · ' + t('Chosen|Valt|Выбрано') : '')
        : side(active) + ' · ' + label(active, j);
    const explanation =
      stage === 0 && [2, 3].includes(r.mode) && (!r.seat || r.mode === 3)
        ? reason(pre, e)
        : stage === 1 && [2, 3].includes(r.mode) && (r.seat === 0 || r.mode === 3)
          ? t('Buyer strategy weight|Köparens strategivikt|Вес ответа в стратегии покупателя') +
            ' · ' +
            policy(pre, e.m, e.d)[e.b] +
            '%.'
          : '';
    return (
      watchControls(pos, length(s)) +
      '<div class="stage step' +
      stage +
      '">' +
      shown(0, e.m) +
      '<div class="focus">' +
      '<div class="kicker">' +
      rnd() +
      ' ' +
      (k + 1) +
      ' · ' +
      (stage + 1) +
      ' / 3</div><h2>' +
      head +
      '</h2>' +
      odds(
        p,
        stage ? base : null,
        stage ? t('Pair odds|Kortparets odds|Шансы пары') : t('Forecast|Prognos|Прогноз'),
        '',
      ) +
      '<div class="explain">' +
      why +
      ' ' +
      explanation +
      '</div></div>' +
      other +
      '</div><div class="note">' +
      (stage === 2 ? lens(0, e.m, s.c) : lens(active, j, s.c)) +
      '</div>'
    );
  }
  function goTo(pos) {
    clearTimeout(timer);
    const s = original();
    if (pos >= length(s) && !playback && !end(s)) {
      generate();
    }
    if (playback) {
      playback.pos = Math.min(Math.max(0, pos), length(original()));
    } else {
      game.pos = Math.min(Math.max(0, pos), length(game.s));
      save();
    }
    draw();
  }
  function runTimer() {
    clearTimeout(timer);
    if (original().edition) {
      return dealTimer();
    }
    if (
      atMenu() ||
      waitingForBrief() ||
      academy ||
      modal.open ||
      document.hidden ||
      !watching() ||
      paused ||
      !scene()
    ) {
      return;
    }
    timer = setTimeout(() => goTo(scene().pos + 1), [8300, 9800, 7000][scene().stage] / speed);
  }
  function watch(r, pos = 0) {
    playback = { record: r, pos, fromArchive: playback?.record === r && playback?.fromArchive };
    paused = false;
    map = false;
    draw();
  }
  function restore() {
    playback = null;
    paused = false;
    draw();
  }
  function computer() {
    return (
      !game.s.edition && !playback && game.mode === 2 && !end(live()) && currentSide() !== game.seat
    );
  }
  function automate() {
    const s = live();
    if (atMenu() || waitingForBrief() || academy || !computer() || modal.open) {
      return;
    }
    if (s.pending) {
      const { m, d } = s.pending;
      const b = sample(policy(s, m, d), game.aiRolls[s.log.length]);
      change(play(s, b, d, game.rolls[s.log.length]));
    } else {
      const { m, d, pack: aiPack } = sellerAI(s);
      change(play(s, m, d, 0, null, aiPack, infer(s)));
    }
    draw();
  }
  function draw(focus) {
    clearTimeout(timer);
    nav();
    if (academy) {
      const rails = '.academy .hand,.matrix';
      const positions = [...document.querySelectorAll(rails)].map((el) => el.scrollLeft);
      app.innerHTML = academyPage();
      document.querySelectorAll(rails).forEach((el, i) => (el.scrollLeft = positions[i] || 0));
      if (focus) {
        $(focus)?.focus({ preventScroll: true });
      }
      return;
    }
    if (atMenu()) {
      app.innerHTML = homeScreen();
      return;
    }
    if (waitingForBrief()) {
      $('.switch').innerHTML = '';
      app.innerHTML = beforeTurn(game.s);
      return;
    }
    if (original().edition) {
      return renderDeal();
    }
    const s = original();
    const z = watching() ? scene() : null;
    const round = z ? z.k + 1 : Math.min(cap(s), s.log.length + (end(s) ? 0 : 1));
    const waiting = !playback && game.mode === 1 && (!game.joined || game.seat !== currentSide());
    let body = '';
    if (watching()) {
      body = theatre();
    } else if (end(s)) {
      body = review(s);
    } else if (waiting && !game.joined) {
      body = lobby();
    } else if (waiting || computer()) {
      body =
        '<div class="waiting">' +
        player(s) +
        '<h2>' +
        (computer()
          ? t('AI is considering the offer…|AI överväger erbjudandet…|ИИ обдумывает предложение…')
          : t('Waiting for the other player…|Väntar på motspelaren…|Ход другого игрока…')) +
        '</h2></div>';
    } else {
      body = table(s);
    }
    const last = s.log.at(-1);
    if (!watching() && !end(s) && !waiting && !computer()) {
      if (last && (!s.pending || game.mode !== 0)) {
        body =
          '<div class="feedback">' +
          outcome(last.o) +
          ' · ' +
          roundResult(s, last) +
          reveal(s, last) +
          '</div>' +
          body;
      }
      if (s.pending?.bonus) {
        body = '<div class="feedback">' + judgmentText(s.pending) + '</div>' + body;
      }
      if (meetingNow(s)) {
        body =
          '<div class="feedback">' +
          meetingTitle() +
          ' · ' +
          t(
            'Choose your card, then use the clues to make your case.|Välj kort och använd sedan ledtrådarna för att lägga fram ditt förslag.|Выберите карту, затем используйте улики, чтобы обосновать предложение.',
          ) +
          '</div>' +
          body;
      }
    }
    app.innerHTML =
      top(z ? z.post : s, round) +
      (storeError
        ? '<p role="alert">' +
          t(
            'Browser storage is full. Replay not saved.|Lagringen är full. Reprisen sparades inte.|Хранилище заполнено. Повтор не сохранён.',
          ) +
          '</p>'
        : '') +
      (netError && !playback ? '<p role="alert">' + netError + '</p>' : '') +
      body;
    if (focus) {
      $(focus)?.focus({ preventScroll: true });
    }
    const route = $('.route');
    const tile = $('.stepTile[aria-pressed=true]');
    if (route && tile && route.scrollWidth > route.clientWidth) {
      route.scrollLeft =
        tile.offsetLeft - route.offsetLeft - (route.clientWidth - tile.clientWidth) / 2;
    }
    const sel = $('.hand [aria-pressed=true]');
    const h = $('.hand');
    if (sel && h.scrollWidth > h.clientWidth) {
      h.scrollLeft = sel.offsetLeft - h.offsetLeft - (h.clientWidth - sel.clientWidth) / 2;
    }
    $('#announce').textContent = '';
    if (z) {
      $('#announce').textContent = $('.focus').innerText;
    }
    runTimer();
    if (computer() && !modal.open) {
      timer = setTimeout(automate, 1700);
    }
  }
  document.addEventListener('pointermove', sweep);
  document.addEventListener('focusin', (ev) => {
    if (!ev.target.matches?.('.spread .actionFace:focus-visible')) {
      return;
    }
    for (const c of document.querySelectorAll('.spread .peek')) {
      c.classList.remove('peek');
    }
    ev.target.classList.add('peek');
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearTimeout(timer);
    } else {
      draw();
    }
  });
  function box(title, body) {
    clearTimeout(timer);
    modal.classList.remove('rankDialog');
    modal.innerHTML =
      '<div class="flex line"><h2 id="modalHeading">' +
      title +
      '</h2>' +
      btn('dismiss', I('close', 22), 'mini', 'aria-label="' + t('Close|Stäng|Закрыть') + '"') +
      '</div>' +
      body;
    if (!modal.open) {
      modal.showModal();
    }
    modal.scrollTop = 0;
  }
  modal.addEventListener('close', () => {
    if (!modal.open) {
      if (location.hash === '#guide') {
        history.replaceState(null, '', location.pathname);
      }
      if ($('#pinDisplay')) {
        $('#pinDisplay').textContent = '';
      }
      if ($('#pairCode')) {
        $('#pairCode').value = '';
      }
      if ($('#apiToken')) {
        $('#apiToken').value = '';
      }
      runTimer();
      if (computer()) {
        clearTimeout(timer);
        timer = setTimeout(automate, 1400);
      }
    }
  });
  function start(mode, seat, c) {
    enterGame();
    clearTimeout(timer);
    clearTimeout(waitTimer);
    playback = null;
    map = false;
    paused = false;
    netError = '';
    game = {
      ...empty(),
      mode,
      seat,
      showBrief: true,
      s: modern ? mission(c, tabLimit) : initial(c, tabLimit),
    };
    pack = 0;
    resetTurn();
    if (!modern && mode === 3) {
      game.pos = 0;
      generate();
    }
    selection = 0;
    cut = 5;
    save();
    draw();
    window.scrollTo(0, 0);
  }
  // Stories this browser has closed. Play now starts easy and moves on through every situation.
  const closed = () => {
    const a = read('parley-closed', []);
    return Array.isArray(a) ? a.filter((c) => stories[c]) : [];
  };
  const progressText = () =>
    t('Stories closed|Klara berättelser|Закрытые истории') +
    ': ' +
    closed().length +
    ' / ' +
    stories.length;
  const reached = () => {
    const n = (k) => closed().filter((c) => stories[c][1] === k).length;
    return n(0) < 3 ? 0 : n(1) < 4 ? 1 : 2;
  };
  function nextStory(last) {
    const done = closed();
    const level = reached();
    const all = stories.map((_, c) => c).filter((c) => c !== last);
    const fresh = all.filter((c) => !done.includes(c) && stories[c][1] === level);
    const pool = fresh.length ? fresh : all.filter((c) => !done.includes(c));
    if (!pool.length) {
      return randomCase(last);
    }
    // Prefer the situations closed least often, so nobody only practises the easy talks.
    const seen = (c) => done.filter((x) => stories[x][0] === stories[c][0]).length;
    const least = Math.min(...pool.map(seen));
    const best = pool.filter((c) => seen(c) === least);
    return best[Math.floor(Math.random() * best.length)];
  }
  let tabLevel = -1;
  const storyFor = () => {
    const last = hasMatch ? game.s.c : Number(localStorage.getItem('parley-last') ?? -1);
    const pool = stories.map((_, c) => c).filter((c) => stories[c][1] === tabLevel && c !== last);
    return tabLevel < 0 || !modern
      ? randomCase(last)
      : pool[Math.floor(Math.random() * pool.length)];
  };
  function setup() {
    const choice = (a, i, n, label) =>
      btn(a, label + (i === n ? I('check', 16) : ''), 'option', num(i) + ' ' + pressed(i === n));
    box(
      modes(),
      '<div class="modes">' +
        results.map((i) => choice('mode', i, tabMode, modeName(i))).join('') +
        '</div><p>' +
        (modern
          ? dealModes()
          : list(
              'Take alternating turns with both hands. Explore any available outcome in the map.;Start a room or enter your friend’s code.;Choose your side. The other side uses a rule-based strategy.;Watch two strategy agents play. Pause, step or change speed.|Spela båda händerna i tur och ordning. Välj möjliga utfall på kartan.;Skapa ett rum eller ange din väns kod.;Välj sida. Motparten följer en regelbaserad strategi.;Se två AI-spelare. Pausa, stega eller ändra hastighet.|Играйте обеими колодами по очереди. Проверяйте исходы на карте.;Создайте комнату или введите код друга.;Выберите сторону. Соперник использует стратегию на основе правил.;Наблюдайте за двумя ИИ. Ставьте на паузу, меняйте скорость и смотрите по шагам.',
            )[tabMode]) +
        '</p>' +
        ([1, 2].includes(tabMode)
          ? '<div class="modes">' +
            [0, 1].map((i) => choice('seat', i, tabSeat, side(i))).join('') +
            '</div>'
          : '') +
        '<h3>' +
        t('Story|Berättelse|История') +
        '</h3>' +
        (modern
          ? '<div class="limits levels">' +
            [-1, 0, 1, 2]
              .map((k) => choice('level', k, tabLevel, k < 0 ? t('Any|Alla|Любая') : levelName(k)))
              .join('') +
            '</div>'
          : '') +
        '<select id="scenario" aria-label="' +
        t('Scenario|Scenario|Сценарий') +
        '"><option value="-1" ' +
        (randomMode ? 'selected' : '') +
        '>' +
        t('Surprise me|Överraska mig|Удивите меня') +
        '</option>' +
        deals
          .map((v, i) => i)
          .filter((i) => !modern || tabLevel < 0 || stories[i][1] === tabLevel)
          .map(
            (i) =>
              '<option value="' +
              i +
              '" ' +
              (!randomMode && tabCase === i ? 'selected' : '') +
              '>' +
              (modern
                ? (closed().includes(i) ? '✓ ' : '') + '★'.repeat(stories[i][1] + 1) + ' '
                : '') +
              scenarios(i) +
              (modern ? ' · ' + situationName(i) : ' · ' + money(prices[i])) +
              '</option>',
          )
          .join('') +
        '</select><h3>' +
        t('How many rounds?|Hur många rundor?|Сколько раундов?') +
        '</h3><div class="limits">' +
        limits.map((k) => choice('limit', k, tabLimit, k)).join('') +
        '</div><p>' +
        (modern
          ? t(
              'In each round you both get one turn. Five is a quick game.|I varje runda får båda ett drag. Fem är ett snabbt spel.|В каждом раунде у обоих по ходу. Пять — быстрая партия.',
            )
          : t(
              'Progress required before approval|Framsteg före godkännande|Для согласования нужно успешных раундов',
            ) +
            ' · ' +
            hurdle({ limit: tabLimit })) +
        '</p>' +
        '<p>' +
        (randomMode
          ? (modern ? progressText() + '. ' : '') +
            t('We’ll pick one for you.|Vi väljer en åt dig.|Мы выберем за вас.')
          : modern
            ? situationMood(tabCase) +
              ' ' +
              (tabMode === 2 && tabSeat === 1 ? '' : situationTip(tabCase))
            : brief(tabCase)) +
        '</p>' +
        btn(
          tabMode === 1 ? 'create' : 'start',
          tabMode === 1
            ? t('Create room|Skapa rum|Создать комнату')
            : t('Start game|Starta spel|Начать игру'),
          'primary',
        ) +
        (tabMode === 1 ? joinForm() : '') +
        '<details><summary>' +
        t('More|Mer|Ещё') +
        '</summary>' +
        btn('challenge', I('star', 17) + challengeName(), 'gold') +
        '<p>' +
        t(
          'Classic is the first version of Parley, with dice-style odds.|Classic är den första versionen av Parley, där slumpen avgör mer.|Classic — первая версия Parley, где больше решает случай.',
        ) +
        '</p><div class="modes">' +
        choice('edition', 1, +modern, 'Parley') +
        choice('edition', 0, +modern, 'Classic') +
        '</div></details>',
    );
  }
  function joinForm() {
    return (
      '<div class="join"><input id="code" maxlength="14" placeholder="' +
      t('Start code|Startkod|Код игры') +
      '" aria-label="' +
      t('Start code|Startkod|Код игры') +
      '" value="' +
      invite +
      '">' +
      btn('join', t('Join|Anslut|Войти'), 'secondary') +
      '</div><p id="error" role="alert"></p>'
    );
  }
  function historyBox(r = record()) {
    const s = r.s;
    box(
      scenarios(s.c),
      openingScene(s.c, cap(s)) +
        '<p>' +
        modeName(r.mode) +
        ' · ' +
        finish(s) +
        '</p>' +
        (length(s)
          ? btn('watch', t('Watch from start|Se från början|Смотреть с начала'), 'primary')
          : '') +
        s.log.map((e, k) => historyLine(s, e, k)).join('') +
        (s.pending ? '<p>' + side(0) + ' · ' + label(0, s.pending.m) + '</p>' : ''),
    );
  }
  // The on-device copy doubles as the retry queue. Only simulated game data is sent.
  const pendingSaves = new Map();
  const unconfirmed = new Set();
  const cloudRecords = new Map();
  const cloudKey = (id) => 'synced:' + recordPrefix + id;
  const replayVersion = (s) => s.log.length * 2 + Number(!!s.pending);
  const localMatches = () =>
    Object.keys(localStorage)
      .filter((k) => k.startsWith(recordPrefix))
      .map((k) => read(k, null))
      .filter((r) => r?.s?.log?.length || r?.s?.pending);
  const libraryName = () => t('Private archive|Privat arkiv|Личный архив');
  const linkName = () => t('Link devices|Länka enheter|Связать устройства');
  const watchName = () => t('Watch replay|Se repris|Смотреть повтор');
  const filmName = () => t('Match film|Matchfilm|Запись игры');
  const cloudError = () =>
    t(
      'Could not reach the archive. Your local copies are still available.|Kunde inte nå arkivet. Dina lokala kopior finns kvar.|Архив недоступен. Локальные копии сохранены.',
    );
  const cloudRevoked = () =>
    t(
      'This device is no longer linked. Disconnect it and use a new code.|Enheten är inte längre länkad. Koppla från och använd en ny kod.|Устройство больше не связано. Отключите его и введите новый код.',
    );
  const backArchive = () => btn('archive', I('history', 16) + matchLabel(), 'gold');
  async function libraryCall(data) {
    const body = JSON.stringify({ ...data, owner });
    const res = await fetch('/api/library', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      signal: AbortSignal.timeout(15000),
      keepalive: body.length < 49000,
    });
    if (!res.ok) {
      throw Error(String(res.status));
    }
    return res.json();
  }
  function cloudStatus() {
    const el = $('#cloudStatus');
    if (!el) {
      return;
    }
    el.textContent = unconfirmed.size
      ? t('Pending sync|Väntar på synkning|Ожидают синхронизации') + ' · ' + unconfirmed.size
      : pendingSaves.size
        ? t('Syncing|Synkar|Синхронизация') + '…'
        : t('Synced|Synkat|Синхронизировано');
  }
  function queueGame(record) {
    if (!record || record.publicView || (!record.s.log.length && !record.s.pending)) {
      return;
    }
    const id = record.id;
    const rev = replayVersion(record.s);
    if (read(cloudKey(id), -1) >= rev || pendingSaves.get(id)?.rev >= rev) {
      return;
    }
    const promise = libraryCall({ a: 'save', record })
      .then(() => {
        try {
          localStorage.setItem(cloudKey(id), Math.max(rev, read(cloudKey(id), -1)));
        } catch {}
        unconfirmed.delete(id);
      })
      .catch(() => {
        if (read(cloudKey(id), -1) < rev) {
          unconfirmed.add(id);
        }
      })
      .finally(() => {
        if (pendingSaves.get(id)?.rev === rev) {
          pendingSaves.delete(id);
        }
        cloudStatus();
      });
    pendingSaves.set(id, { rev, promise });
    cloudStatus();
    return promise;
  }
  let importing = null;
  function syncOld() {
    if (!importing) {
      importing = (async () => {
        for (const record of localMatches()) {
          await queueGame(record);
          if (!navigator.onLine) {
            break;
          }
        }
      })().finally(() => {
        importing = null;
      });
    }
    return importing;
  }
  function matchInfo(r) {
    const s = r.s;
    return {
      id: r.id,
      mode: r.mode,
      c: s.c,
      date: r.date,
      turns: s.edition ? s.log.length : replayVersion(s),
      result: s.edition ? s.over : end(s),
      edition: s.edition || 0,
      points: s.signed ? scoreDeal(s).points : null,
      practice: r.practice,
      challenge: s.challenge,
      model: r.model,
    };
  }
  function filmRow(r) {
    const status = r.edition
      ? dealStatus(r.result)
      : list(
          'In progress;Deal signed;Talks ended;Time ran out|Pågår;Avtal klart;Avbrutet;Tiden är ute|Игра идёт;Договор подписан;Переговоры прерваны;Время вышло',
        )[r.result];
    const title = r.challenge ? challengeName() : scenarios(r.c);
    const mode = r.practice ? boardModes()[5] : modeName(r.mode);
    const date = new Date(r.date).toLocaleString(document.documentElement.lang, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    return btn(
      'openFilm',
      '<div class="filmArt">' +
        art(0, r.c % 5) +
        '</div><div><b>' +
        title +
        '</b><small>' +
        date +
        ' · ' +
        mode +
        (r.mode === 3 ? (r.model ? ' · GPT-5.4 mini' : ' · ' + t('Rules|Regler|Правила')) : '') +
        '</small><small>' +
        (!r.edition ? 'Classic · ' : '') +
        status +
        ' · ' +
        r.turns +
        ' ' +
        (r.turns === 1 ? t('turn|drag|ход') : t('turns|drag|ходов')) +
        '</small></div><strong>' +
        (r.points == null ? '' : r.points + '/100') +
        '</strong>' +
        I('play', 18),
      'filmRow',
      'data-id="' + r.id + '"',
    );
  }
  function libraryList(el) {
    if (!el?.isConnected) {
      return;
    }
    const all = new Map(cloudRecords);
    for (const x of localMatches()) {
      const entry = matchInfo(x);
      if (!all.has(x.id) || all.get(x.id).turns < entry.turns) {
        all.set(x.id, entry);
      }
    }
    const entries = [...all.values()].sort((a, b) => b.date - a.date);
    el.innerHTML = entries.length
      ? entries.map(filmRow).join('')
      : '<p class="emptyRanks">' +
        t(
          'Play a turn to start your first recording.|Spela ett drag så sparas din första match.|Сыграйте ход, чтобы начать запись.',
        ) +
        '</p>';
  }
  let libraryRead = null;
  async function listCloud() {
    if (libraryRead) {
      return libraryRead;
    }
    libraryRead = (async () => {
      let cursor = {};
      const list = [];
      for (;;) {
        const page = await libraryCall({ a: 'list', ...cursor });
        list.push(...page.items);
        if (!page.more) {
          break;
        }
        const last = page.items.at(-1);
        cursor = { id: last.id, before: last.date };
      }
      cloudRecords.clear();
      list.forEach((m) => cloudRecords.set(m.id, m));
      return list;
    })().finally(() => {
      libraryRead = null;
    });
    return libraryRead;
  }
  async function archive() {
    box(
      matchLabel(),
      '<div class="libraryTop flex line"><b>' +
        I('history', 17) +
        libraryName() +
        '</b>' +
        btn('devices', I('slider', 16) + linkName(), 'gold') +
        '</div><p>' +
        t(
          'Games save to your private server archive after each turn. Link another device with a one-time code.|Spelen sparas i ditt privata serverarkiv efter varje drag. Länka en annan enhet med en engångskod.|После каждого хода игры сохраняются в личном архиве на сервере. Подключите другое устройство одноразовым кодом.',
        ) +
        '</p><div class="flex line archiveTools">' +
        btn('history', I('chat', 16) + t('Current moves|Aktuella drag|Текущие ходы'), 'gold') +
        '<span id="cloudStatus" role="status">…</span>' +
        btn('archive', I('restart', 16) + t('Refresh|Uppdatera|Обновить'), 'gold') +
        '</div><div id="archiveList"></div>',
    );
    modal.classList.add('rankDialog');
    const el = $('#archiveList');
    const status = $('#cloudStatus');
    libraryList(el);
    syncOld();
    try {
      await listCloud();
      if (!el.isConnected) {
        return;
      }
      libraryList(el);
      cloudStatus();
    } catch (e) {
      status.textContent = e.message === '403' ? cloudRevoked() : cloudError();
    }
  }
  async function openFilm(id, atEnd = false) {
    const local = read(recordPrefix + id, null);
    box(
      matchLabel(),
      '<p id="filmLoading">' + t('Loading replay…|Hämtar repris…|Загружаем повтор…') + '</p>',
    );
    const el = $('#filmLoading');
    let record = local;
    try {
      const { record: remote } = await libraryCall({ a: 'read', id });
      if (remote && (!record || replayVersion(record.s) <= replayVersion(remote.s))) {
        record = remote;
      }
    } catch {}
    if (!el.isConnected || !modal.open) {
      return;
    }
    if (!record) {
      el.textContent = cloudError();
      return;
    }
    modal.close();
    academy = false;
    history.replaceState(null, '', location.pathname);
    watch(record, atEnd ? record.s.log.length : 0);
    playback.fromArchive = true;
    window.scrollTo(0, 0);
  }
  function devices() {
    const paired = !!deviceToken;
    const key = paired ? 'disconnectLink' : 'revokeLinks';
    box(
      linkName(),
      '<p>' +
        t(
          'Use a code only on a device you control. A linked device can read the entire archive and share or remove scores. Your API key and room access are never transferred.|Använd bara koden på en egen enhet. Den får tillgång till hela arkivet och kan dela eller ta bort resultat. API-nyckel och rumstillgång överförs aldrig.|Используйте код только на своём устройстве. Оно получит доступ ко всем записям и сможет публиковать или убирать результаты. Ключ API и доступ в комнату не передаются.',
        ) +
        '</p>' +
        (paired
          ? '<h3>' +
            t('Linked to another archive|Länkad till ett annat arkiv|Подключён другой архив') +
            '</h3>'
          : '<h3>' +
            t('On your original device|På din ursprungliga enhet|На исходном устройстве') +
            '</h3>' +
            btn(
              'makePin',
              t('Generate one-time code|Skapa engångskod|Создать одноразовый код'),
              'secondary',
            ) +
            '<div id="pinDisplay"></div><h3>' +
            t('On another device|På en annan enhet|На другом устройстве') +
            '</h3><div class="join"><input type="text" autocomplete="off" spellcheck="false" id="pairCode" maxlength="24" placeholder="XXXX XXXX XXXX XXXX" aria-label="' +
            linkName() +
            '">' +
            btn('connectLink', t('Connect|Anslut|Подключить'), 'secondary') +
            '</div>') +
        '<p>' +
        t(
          'Linking switches archives. This device’s original games stay separate and return when you disconnect. Keep the original browser data to retain access.|Länkning byter arkiv. Enhetens egna spel hålls åtskilda och visas igen när du kopplar från. Behåll ursprungswebbläsarens data för fortsatt tillgång.|При подключении меняется архив. Игры этого устройства останутся отдельно и вернутся после отключения. Сохраните данные исходного браузера для доступа.',
        ) +
        '</p><div id="linkMsg" role="status"></div><div class="actions flex">' +
        backArchive() +
        btn(
          key,
          paired
            ? t('Disconnect device|Koppla från enheten|Отключить устройство')
            : t('Revoke linked devices|Koppla från länkade enheter|Отозвать доступ устройств'),
          'gold',
        ) +
        '</div>',
    );
  }
  async function manageLink(a) {
    const msg = $('#linkMsg');
    if (!msg || msg.dataset.busy) {
      return;
    }
    msg.dataset.busy = '1';
    msg.textContent = '…';
    try {
      if (a === 'makePin') {
        const { pin } = await libraryCall({ a: 'code' });
        if (!msg.isConnected) {
          return;
        }
        $('#pinDisplay').innerHTML =
          '<div class="pairKey">' +
          pin.match(/.{4}/g).join(' ') +
          '</div><small>' +
          t(
            'Private · One use · 10 minutes|Privat · Engångskod · 10 minuter|Личный код · Один раз · 10 минут',
          ) +
          '</small>';
        msg.textContent = '';
      } else if (a === 'revokeLinks') {
        await libraryCall({ a: 'revoke' });
        if (!msg.isConnected) {
          return;
        }
        $('#pinDisplay').textContent = '';
        msg.textContent = t(
          'Linked devices and pending codes revoked.|Länkade enheter och aktiva koder har kopplats från.|Доступ устройств и коды отозваны.',
        );
      } else {
        if (a === 'connectLink') {
          const pin = $('#pairCode').value.toUpperCase().replace(/[\s-]/g, '');
          const { credential } = await libraryCall({ a: 'link', pin });
          localStorage.setItem('parley-device', credential);
        } else {
          try {
            await libraryCall({ a: 'unlink' });
          } catch (e) {
            if (e.message !== '403') {
              throw e;
            }
          }
          localStorage.removeItem('parley-device');
          for (const k of Object.keys(localStorage)) {
            if (k.startsWith(recordPrefix) || k.startsWith('synced:' + recordPrefix)) {
              localStorage.removeItem(k);
            }
          }
          sessionStorage.removeItem(activeSession);
        }
        disconnect();
        history.replaceState(null, '', location.pathname + '#history');
        location.reload();
      }
    } catch (e) {
      msg.textContent =
        a === 'connectLink'
          ? t(
              'Use a fresh code from the original device.|Använd en ny kod från ursprungsenheten.|Создайте новый код на исходном устройстве.',
            )
          : cloudError();
    } finally {
      delete msg.dataset.busy;
    }
  }

  let academy = location.hash === '#cards';
  let studyM = 0;
  let studyB = 0;
  const academyTitle = () => t('All cards|Alla kort|Все карты');
  // The Academy only reads the scenario number, never hands, replay state or negotiated terms.
  function studyCase() {
    const c = original().c;
    return {
      c,
      meeting: 0,
      limit: 5,
      variant: 0,
      log: [],
      pending: null,
      rate: 100 - goals[c],
      term: 0,
      seen: Array(5).fill(false),
    };
  }
  const earnedLabel = () => t('Luck cards|Turkort|Карты удачи');
  function studyHand(s, i, j) {
    const d = goals[s.c];
    const controls =
      btn(
        'variants',
        I('cards', 16) + t('6 variations|6 varianter|6 вариантов'),
        'gold',
        num(i * 10 + j) + ' aria-haspopup="dialog"',
      ) +
      btn(
        'variants',
        I('star', 15) + earnedLabel(),
        'gold',
        num(i * 10 + 5) + ' aria-haspopup="dialog"',
      );
    const cards = all.map((k) => card(i, k, d, k === j, i ? 'learnB' : 'learnS', 0)).join('');
    const line = say(i ? play(s, studyM, d, 0) : s, i, j, studyM === 3 ? d : 0);
    return (
      '<section><div class="handhead flex"><h2>' +
      side(i) +
      '</h2><div class="rule"></div><div class="studyActions flex">' +
      controls +
      '</div></div>' +
      '<div class="hand">' +
      cards +
      '</div><div class="studyText" aria-live="polite"><b>' +
      label(i, j) +
      '</b> · ' +
      effect(i, j) +
      '<p>“' +
      line +
      '”</p></div></section>'
    );
  }
  const cardHint = (i, g) =>
    list(
      i
        ? 'Say what you need. You find a clue and they learn what matters.;Look for costs nobody mentioned. You find a clue.;Ask to see it for yourself. That lowers your worries.;Name a price and how you’d like to pay.;Ask them to sign. They answer on their turn.|Säg vad du behöver. Du får en ledtråd och de förstår vad som är viktigt.;Leta efter kostnader som ingen nämnt. Du får en ledtråd.;Be att få se själv. Det minskar din oro.;Föreslå ett pris och hur du vill betala.;Be dem skriva på. De svarar i sitt drag.|Скажите, что вам нужно. Вы получите подсказку, а вас лучше поймут.;Поищите расходы, о которых умолчали. Вы получите подсказку.;Попросите показать на деле. Так спокойнее.;Назовите цену и способ оплаты.;Попросите подписать. Ответят следующим ходом.'
        : 'Ask what’s really going on. You find a clue.;Show what they’d win. You find a clue.;Show that it works. That lowers their worries.;Name a price and how they’d pay.;Ask them to sign. They answer on their turn.|Fråga vad det egentligen handlar om. Du får en ledtråd.;Visa vad de tjänar på det. Du får en ledtråd.;Visa att det funkar. Det minskar deras oro.;Föreslå ett pris och hur de betalar.;Be dem skriva på. De svarar i sitt drag.|Спросите, в чём дело на самом деле. Вы получите подсказку.;Покажите, что они выиграют. Вы получите подсказку.;Покажите, что это работает. Так им спокойнее.;Назовите цену и способ оплаты.;Попросите подписать. Ответят следующим ходом.',
    )[g];
  function showVariants(n) {
    const s = { ...studyCase(), cards: 1, risk: [33, 42] };
    const i = Math.floor(n / 10);
    const g = n % 10;
    const title = (j) => (j === 5 ? earnedLabel() : suit(i, j));
    const tabs = [...all, 5]
      .map((j) => btn('variants', title(j), '', num(i * 10 + j) + ' ' + pressed(j === g)))
      .join('');
    const ids =
      g === 5 ? [50, 51, 52, 53, 54, 55] : Array.from({ length: DECK }, (_, x) => 10 * g + x);
    const cards = ids
      .map(
        (x) =>
          '<article class="card actionFace suit' +
          (x >= 50 ? 2 + (x % 2) : g) +
          '">' +
          intentFace(s, i, x, -1, s.rate, s.term) +
          '</article>',
      )
      .join('');
    const hint =
      g === 5
        ? t(
            'You win these with clues and proof, and never know which one you’ll get. Each works once and can bring good or bad luck. Every clue you hold improves your odds by 8%.|Du vinner dem med ledtrådar och bevis, och vet aldrig vilket du får. Varje kort funkar en gång och kan ge tur eller otur. Varje ledtråd du har höjer chansen med 8 %.|Их дают за подсказки и факты, и заранее не узнать, какая достанется. Каждая работает один раз и приносит удачу или неудачу. Каждая ваша подсказка повышает шанс на 8%.',
          )
        : cardHint(i, g);
    box(
      academyTitle(),
      '<div class="studyTabs flex">' +
        [0, 1]
          .map((k) =>
            btn(
              'variants',
              roleName(k).split(' ')[0] + ' · ' + side(k),
              '',
              num(k * 10 + g) + ' ' + pressed(k === i),
            ),
          )
          .join('') +
        '</div><div class="studyTabs flex">' +
        tabs +
        '</div><div class="studyIntro flex"><div><b>' +
        title(g) +
        '</b> · ' +
        hint +
        '<br><small>' +
        t(
          'Your reply can change these numbers.|Ditt svar kan ändra siffrorna.|Ваш ответ может изменить эти числа.',
        ) +
        '</small></div></div><div class="lessons">' +
        cards +
        '</div>',
    );
  }
  function practicePair() {
    const s = studyCase();
    const m = studyM;
    const b = studyB;
    const d = goals[s.c];
    const offer = play(s, m, d, 0);
    const e = play(offer, b, 0).log[0];
    const p = pairing(s, m, b, d).p;
    box(
      'Classic · ' + rnd() + ' 1',
      '<p><b>' +
        side(0) +
        ' · ' +
        label(0, m) +
        '</b><br>“' +
        say(s, 0, m, m === 3 ? d : 0) +
        '”</p>' +
        '<p><b>' +
        side(1) +
        ' · ' +
        label(1, b) +
        '</b><br>“' +
        say(offer, 1, b, m === 3 ? d : 0) +
        '”</p>' +
        '<article><b>' +
        outcome(e.o) +
        ' · ' +
        p[e.o] +
        '%</b><p>' +
        roundResult(s, e) +
        '</p>' +
        pairText(s, m, b, d) +
        '</article>' +
        btn('practice', I('restart', 16) + t('Play again|Spela igen|Повторить'), 'primary') +
        btn('dismiss', academyTitle(), 'option'),
    );
  }
  function academyPage() {
    const s = studyCase();
    const d = goals[s.c];
    const m = studyM;
    const b = studyB;
    const a = pairing(s, m, b, d);
    const title = 'Classic · ' + t('Pairing table|Kortkombinationer|Таблица сочетаний');
    return `<div class="academy"><div class="flex line"><h1>${academyTitle()}</h1>${btn('exitAcademy', atMenu() ? mainLabel() : t('Back to game|Till spelet|Вернуться в игру'), 'secondary')}</div>
 <p>${t('Choose a card on each side to test a pair. Open the variations to compare wording and effects.|Välj ett kort på varje sida för att testa ett par. Öppna varianterna för att jämföra formuleringar och effekter.|Выберите по карте с каждой стороны, чтобы проверить сочетание. Откройте варианты, чтобы сравнить формулировки и эффекты.')}</p>
 ${studyHand(s, 0, m)}${studyHand(s, 1, b)}
 <div class="handhead flex"><h2>${title}</h2><div class="rule"></div></div>
 <p>${scenarios(s.c)} · ${t('First round at the target discount|Första rundan med målrabatten|Первый раунд с целевой скидкой')} ${d}%</p>
 <div class="studygrid"><div class="matrix"><table><thead><tr><th>${side(0)} / ${side(1)}</th>${all.map((j) => '<th>' + label(1, j) + '</th>').join('')}</tr></thead>
 <tbody>${all.map((x) => '<tr><th>' + label(0, x) + '</th>' + all.map((y) => '<td>' + btn('pair', plus(grid[x][y]), grid[x][y] > 15 ? 'strongcell' : grid[x][y] < 0 ? 'weakcell' : '', num(x * 5 + y) + ' ' + pressed(x === m && y === b) + ' aria-label="' + label(0, x) + ' × ' + label(1, y) + ' ' + plus(grid[x][y]) + '"') + '</td>').join('') + '</tr>').join('')}</tbody></table>
 <p>${t('Each cell adds percentage points to progress, or to signing in the last column. Context and probability limits apply.|Varje ruta ändrar framsteg i procentenheter, eller avtal i sista kolumnen. Läget och gränsvärden påverkar.|В ячейках — изменение шанса прогресса в процентных пунктах. Последний столбец меняет шанс подписания. Действуют поправки и ограничения.')}</p></div>
 <div>${odds(a.p, null, t('Round 1|Runda 1|Раунд 1'), '')}<p>${pairText(s, m, b, d)}</p>${btn('practice', t('Practice this pair|Öva på kortparet|Отработать пару'), 'primary')}</div></div>
 <article>${lens(0, m, s.c)}<p>${lens(1, b, s.c)}</p></article></div>`;
  }
  function visit(on) {
    academy = on;
    history.replaceState(null, '', location.pathname + (on ? '#cards' : atMenu() ? '' : '#play'));
    draw();
    window.scrollTo(0, 0);
  }
  function briefBox() {
    const s = original();
    const target = money(price(s, goals[s.c]));
    box(
      scenarios(s.c),
      openingScene(s.c, cap(s)) +
        '<p>' +
        meetingTitle() +
        ' · ' +
        rnd() +
        ' ' +
        s.meeting +
        '</p><h3>' +
        side(0) +
        '</h3><p>' +
        t(
          'Sign within the round limit for at least |Slut avtal inom tidsgränsen för minst |До конца игры заключите контракт минимум на ',
        ) +
        target +
        ' / ' +
        yr() +
        '.</p><h3>' +
        side(1) +
        '</h3><p>' +
        t(
          'Get trial evidence and a price no higher than |Få testresultat och ett pris på högst |Получите результаты пилота и цену не выше ',
        ) +
        target +
        ' / ' +
        yr() +
        '.</p><h3>' +
        t(
          'Buyer’s alternative · BATNA|Köparens alternativ · BATNA|Альтернатива покупателя · BATNA',
        ) +
        '</h3><p>' +
        fallback(s.c) +
        '</p><h3>' +
        t('90-day success measure|Mät efter 90 dagar|Критерий успеха через 90 дней') +
        '</h3><p>' +
        needs(s.c) +
        '</p>' +
        btn('setup', modes(), 'primary'),
    );
  }
  function rules() {
    box(
      t('How to play|Så spelar du|Как играть'),
      '<p>' +
        t(
          'Each round starts with a seller card. The buyer then plays a response. Only Seek approval can lead to a signature. A walkout ends the game. Reaching the limit without approval means no deal.|Säljaren börjar varje runda. Köparen svarar med ett kort. Bara Sök godkännande kan ge ett avtal. Avbrott avslutar spelet. Vid tidsgränsen utan beslut blir det inget avtal.|Раунд начинает продавец, затем отвечает покупатель. Только карта «На согласование» позволяет подписать договор. Отказ завершает игру. По истечении времени без одобрения сделки нет.',
        ) +
        '</p><p>' +
        t(
          'The seller sees a forecast weighted by the buyer strategy. The buyer sees the actual pair probabilities and the difference in percentage points. People can choose any card.|Säljaren ser en prognos viktad efter köparens strategi. Köparen ser sannolikheter för kortparet och skillnaden i procentenheter. Du kan välja vilket kort som helst.|Продавец видит прогноз с учётом стратегии покупателя. Покупатель видит шансы пары и разницу в процентных пунктах. Человек может выбрать любую карту.',
        ) +
        '</p><p>' +
        t(
          'Progress starts at 35%, approval at 18%. Add the card pairing and context. Each prior advance adds 4 points. Repeating a card costs 8. Early closing adds 15 points of exit risk. Odds are capped to leave room for other outcomes. All weights are training assumptions.|Framsteg börjar på 35 %, godkännande på 18 %. Lägg till kortparet och läget. Tidigare framsteg ger 4 poäng var. Upprepning kostar 8. Tidigt avslut ökar avbrottsrisken med 15. Gränser ger utrymme för andra utfall. Vikterna är övningsantaganden.|База прогресса — 35%, подписания — 18%. Добавляются эффекты пары и ситуации. Каждый успех даёт 4 пункта, повтор карты отнимает 8. Раннее закрытие повышает риск отказа на 15 пунктов. Шансы ограничены, чтобы сохранить другие исходы. Все веса учебные.',
        ) +
        '</p>' +
        btn('brief', t('Deal brief|Affärsmål|Цели сторон'), 'option') +
        btn('academy', academyTitle(), 'option') +
        btn('setup', modes(), 'primary'),
    );
  }
  function compare() {
    const s = live();
    const i = currentSide();
    box(
      t('Compare cards|Jämför kort|Сравнить карты'),
      '<p>' +
        t(
          'Select a tactic to preview the move. All values are simulated percentages.|Välj ett kort för att se draget. Alla värden är simulerade procenttal.|Выберите карту для просмотра хода. Все проценты рассчитаны в модели.',
        ) +
        '</p><table class="comparison"><thead><tr><th></th>' +
        results.map((j) => '<th>' + outcome(j) + '</th>').join('') +
        '</tr></thead><tbody>' +
        all
          .map(
            (j) =>
              '<tr class="' +
              (selection === j ? 'curr' : '') +
              '"><td>' +
              btn('card', label(i, j), '', num(j)) +
              '</td>' +
              prob(s, j)
                .map(
                  (v, x) =>
                    '<td class="o' +
                    x +
                    ' ' +
                    (v === (x === 3 ? Math.min : Math.max)(...all.map((n) => prob(s, n)[x]))
                      ? 'best'
                      : '') +
                    '">' +
                    v +
                    '%</td>',
                )
                .join('') +
              '</tr>',
          )
          .join('') +
        '</tbody></table>' +
        btn('rules', t('How odds work|Så beräknas oddsen|Как считаются шансы'), 'gold'),
    );
  }
  const messages = {
    invalid:
      'That code doesn’t look right. Check it and try again.|Koden verkar inte stämma. Kolla den och försök igen.|Похоже, в коде ошибка. Проверьте его и попробуйте ещё раз.',
    expired:
      'This game is over or the link is too old. Ask your friend for a new one.|Spelet är slut eller länken för gammal. Be din vän om en ny.|Игра закончилась или ссылка устарела. Попросите у друга новую.',
    full: 'Two people are already playing here. Start your own game and invite someone.|Två spelar redan här. Starta ett eget spel och bjud in någon.|Здесь уже играют двое. Начните свою игру и пригласите друга.',
    stale: 'The turn changed. Syncing…|Turen ändrades. Synkar…|Ход изменился. Обновление…',
    offline:
      'Can’t connect. Check the connection and try again.|Ingen kontakt. Kontrollera anslutningen och försök igen.|Нет связи. Проверьте подключение и повторите.',
  };
  const link = () => location.origin + location.pathname + '#join=' + game.code;
  function lobby() {
    return (
      '<div class="lobby"><h2>' +
      t('Invite a friend|Bjud in en vän|Пригласить друга') +
      '</h2><p>' +
      t('Your side|Din sida|Ваша сторона') +
      ' · ' +
      side(game.seat) +
      '</p><div class="roomcode">' +
      game.code.slice(0, 5) +
      ' ' +
      game.code.slice(5) +
      '</div><div class="actions flex">' +
      btn('copycode', t('Copy code|Kopiera kod|Копировать код'), 'secondary') +
      btn('copylink', t('Copy invite link|Kopiera inbjudan|Копировать ссылку'), 'primary') +
      '</div><p id="copymsg" role="status"></p><input readonly aria-label="URL" class="url" value="' +
      link() +
      '"><p>' +
      t(
        'Send this link to a friend and keep this tab open. The game starts when they join. The link works for 24 hours.|Skicka länken till en vän och låt fliken vara öppen. Spelet börjar när din vän är med. Länken gäller i 24 timmar.|Отправьте ссылку другу и не закрывайте вкладку. Игра начнётся, когда друг войдёт. Ссылка работает 24 часа.',
      ) +
      '</p></div>'
    );
  }
  async function request(data) {
    const res = await fetch('/api/room', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(10000),
    });
    const v = await res.json();
    if (!res.ok || !v.s) {
      throw Error(v.error || 'offline');
    }
    return v;
  }
  async function online(a, pitch = null) {
    if (busy && a === 'sync') {
      poll();
      return;
    }
    if (busy) {
      return;
    }
    const prev = game;
    const code = a === 'join' ? $('#code').value.toUpperCase().replace(/[\s-]/g, '') : game.code;
    busy = true;
    try {
      const archiveId = a === 'join' || a === 'create' ? crypto.randomUUID() : game.id;
      const v = await request({
        a,
        pitch,
        device: owner,
        archiveId,
        edition: modern ? 3 : 2,
        action: a === 'move' && game.s.edition ? pitch : null,
        code,
        key: a === 'join' || a === 'create' ? undefined : game.key,
        c: tabCase,
        limit: tabLimit,
        pack,
        seat: tabSeat,
        rev: game.rev,
        i: selection,
        d: cut,
      });
      if (prev !== game) {
        return;
      }
      const opening = a === 'create' || a === 'join';
      const changed = opening || game.rev !== v.rev;
      if (opening) {
        disconnect();
        save();
        enterGame();
        game = { ...empty(), id: archiveId, mode: 1, showBrief: true };
        playback = null;
        map = false;
        invite = '';
        modal.close();
      }
      if (changed) {
        if (modal.open && !opening && $('#copymsg')) {
          modal.close();
        }
        Object.assign(game, v);
        if (v.s.edition) {
          game.s = v.s;
          resetTurn();
          save();
        } else {
          change(v.s);
        }
      }
      const update = netError || changed;
      netError = '';
      busy = false;
      if (update && !playback && !academy && !atMenu()) {
        draw();
        if (changed) {
          window.scrollTo(0, 0);
        }
      }
    } catch (e) {
      const msg = t(messages[e.message] || messages.offline);
      if (a === 'join' || a === 'create') {
        if ($('#error')) {
          $('#error').textContent = msg;
        }
      } else if (game === prev) {
        netError = msg;
        busy = false;
        draw();
      }
    } finally {
      busy = false;
      poll();
    }
  }
  function poll() {
    clearTimeout(waitTimer);
    if (game.mode === 1 && !(game.s.edition ? game.s.over : end(game.s))) {
      waitTimer = setTimeout(() => online('sync'), document.hidden ? 10000 : 2300);
    }
  }
  function fork(s, k, m, b, d) {
    const originalGame = record();
    save();
    enterGame();
    game = {
      ...empty(),
      s: rewind(s, k),
      rolls: originalGame.rolls,
      aiRolls: originalGame.aiRolls,
    };
    playback = null;
    paused = false;
    map = false;
    netError = '';
    clearTimeout(waitTimer);
    pack = m == null ? (s.log[k]?.pack ?? 0) : pkg(game.s);
    if (m != null) {
      game.s = play(game.s, m, d, 0, null, pack, s.log[k]?.pitch ?? infer(game.s));
      selection = b;
      cut = d;
    } else {
      selection = s.log[k].m;
      cut = selection === 3 ? s.log[k].d : nextCut(game.s);
    }
    save();
    draw();
    window.scrollTo(0, 0);
  }
  function move(force = null, pitch = null) {
    if (busy || watching() || computer() || end(live())) {
      return;
    }
    if (meetingNow(live()) && pitch === null) {
      pitchBox(live());
      return;
    }
    if (game.mode === 1) {
      if (game.joined && game.seat === currentSide()) {
        online('move', pitch);
      }
      return;
    }
    const s = live();
    change(play(s, selection, cut, game.rolls[s.log.length], force, pack, pitch));
    if (game.s.pending) {
      selection = game.s.pending.m;
    }
    draw();
    window.scrollTo(0, 0);
  }
  document.addEventListener('change', (ev) => {
    if (ev.target.id === 'scenario') {
      const choice = Number(ev.target.value);
      randomMode = choice < 0;
      tabCase = randomMode ? storyFor() : choice;
      setup();
    }
    if (ev.target.id === 'offerType') {
      pack = Number(ev.target.value);
      offerBox();
      draw();
    }
  });
  function offerBox() {
    const s = live();
    box(
      terms(),
      '<h3>' +
        t('Buyer commitment|Köparens åtagande|Обязательство покупателя') +
        '</h3><select id="offerType" aria-label="' +
        t('Buyer commitment|Köparens åtagande|Обязательство покупателя') +
        '">' +
        Array.from(
          { length: 10 },
          (_, i) =>
            '<option value="' +
            i +
            '" ' +
            (i === pack ? 'selected' : '') +
            '>' +
            packName(i) +
            '</option>',
        ).join('') +
        '</select><p>' +
        t('Preferred terms|Önskat villkor|Предпочтение') +
        ' · ' +
        packName(deals[s.c][2]) +
        ' (+7 ' +
        pp() +
        ')</p><p>' +
        say(s, 0, 3, cut, pack) +
        '</p>' +
        [5, 10, 15]
          .filter((v) => v >= discount(s))
          .map((v) =>
            btn(
              'cut',
              v + '% · ' + money(price(s, v)) + ' / ' + yr() + (cut === v ? I('check') : ''),
              'option',
              num(v),
            ),
          )
          .join('') +
        '<p>' +
        t('Seller target|Säljarens mål|Цель продавца') +
        ' · ' +
        money(price(s, goals[s.c])) +
        '</p>',
    );
  }
  function handle(a, n, id) {
    const s = original();
    if (a === 'home') {
      goHome();
      return;
    }
    if (a === 'takeSeat' && waitingForBrief()) {
      game.showBrief = false;
      save();
      draw();
      window.scrollTo(0, 0);
      return;
    }
    if (a === 'quick') {
      const again = !atMenu() && s.edition && game.mode !== 1 && !playback;
      disconnect();
      save();
      modern = true;
      tabLimit = again && limits.includes(cap(game.s)) ? cap(game.s) : 5;
      start(
        again ? game.mode : 2,
        again ? game.seat : 0,
        nextStory(hasMatch ? game.s.c : Number(localStorage.getItem('parley-last') ?? -1)),
      );
      return;
    }
    if (a === 'resumeGame') {
      enterGame();
      draw();
      window.scrollTo(0, 0);
      poll();
      return;
    }
    if (a.startsWith('lesson')) {
      lessons.handle(a, n);
      return;
    }
    if (a === 'guide' || a === 'help') {
      ruleBook();
      return;
    }
    if (a === 'fullRules') {
      box(t('Player guide|Spelguide|Правила игры'), fullRules[lang]);
      return;
    }
    if (handleLibrary(a, n, id)) {
      return;
    }
    if (a === 'leader') {
      rankMode = -1;
      watchable = false;
      scoresPage();
      return;
    }
    if (a === 'postScore') {
      postDialog();
      return;
    }
    if (a === 'publishScore') {
      sendResult();
      return;
    }
    if (a === 'unpost') {
      scoreRequest({ a: 'remove', matchid: id })
        .then(scoresPage)
        .catch(() => box(ranking(), '<p>' + scoreFail() + '</p>'));
      return;
    }
    if (a === 'medals') {
      medals();
      return;
    }
    if (a === 'bestRun') {
      openFilm(id, true);
      return;
    }
    if (a === 'activate') {
      activate(n);
      return;
    }
    if (a === 'freeAI') {
      freeAI(!!n);
      return;
    }
    if (a === 'demo') {
      disconnect();
      if (academy) {
        visit(false);
      }
      save();
      start(3, 0, tabCase);
      return;
    }
    if (a === 'challenge') {
      challengeBox();
      return;
    }
    if (a === 'rescue') {
      save();
      disconnect();
      clearTimeout(waitTimer);
      history.replaceState(null, '', location.pathname);
      modern = true;
      enterGame();
      playback = null;
      game = { ...empty(), s: rescueDeal(), mode: 2, practice: true };
      resetTurn();
      save();
      draw();
      window.scrollTo(0, 0);
      return;
    }
    if (a === 'edition') {
      modern = !!n;
      setup();
      return;
    }
    if (academy && a === 'rules') {
      rules();
      return;
    }
    if (s.edition && handleDeal(a, n, id)) {
      return;
    }
    switch (a) {
      case 'depth':
        horizon = n;
        localStorage.setItem('parley-depth', n);
        draw();
        break;
      case 'route':
        focusRow = n;
        draw('[data-act="route"][data-n="' + n + '"]');
        break;
      case 'pin':
        baseline = baseline ? null : { steps: structuredClone(plan.steps), method: meetingPlan };
        draw();
        break;
      case 'resetplan':
        plan = null;
        draw();
        break;
      case 'planGuide':
        guidePlan();
        break;
      case 'board':
      case 'map':
        if (academy) {
          visit(false);
        }
        if (watching() && a === 'map') {
          studyM = scene()?.e.m ?? 0;
          studyB = scene()?.e.b ?? 0;
          visit(true);
          break;
        }
        map = a === 'map';
        draw();
        break;
      case 'language':
        box(
          'English · Svenska · Русский',
          ['English', 'Svenska', 'Русский']
            .map((l, i) => btn('lang', l + (i === lang ? I('check') : ''), 'option', num(i)))
            .join(''),
        );
        break;
      case 'lang':
        lang = n;
        localStorage.setItem('parley-language', n);
        history.replaceState(null, '', langPaths[n] + location.search + location.hash);
        draw();
        break;
      case 'setup':
        modern = atMenu() || !!s.edition;
        tabMode = atMenu() ? 2 : game.mode;
        tabSeat = atMenu() ? 0 : game.seat;
        tabCase = storyFor();
        randomMode = true;
        tabLimit = !atMenu() && limits.includes(cap(game.s)) ? cap(game.s) : 5;
        setup();
        break;
      case 'mode':
        tabMode = n;
        setup();
        break;
      case 'limit':
        tabLimit = n;
        setup();
        break;
      case 'level':
        tabLevel = n;
        randomMode = true;
        tabCase = storyFor();
        setup();
        break;
      case 'seat':
        tabSeat = n;
        setup();
        break;
      case 'start':
        if (modern && tabMode === 3) {
          modelBox();
          break;
        }
        disconnect();
        if (academy) {
          visit(false);
        }
        save();
        start(tabMode, tabSeat, tabCase);
        break;
      case 'brief':
        briefBox();
        break;
      case 'rules':
        rules();
        break;
      case 'academy':
        if (s.edition) {
          const i = atMenu() || playback ? 0 : viewer(s);
          showVariants(i * 10 + (atMenu() ? 0 : Math.min(group, 5)));
        } else {
          visit(true);
        }
        break;
      case 'exitAcademy':
        visit(false);
        break;
      case 'learnS':
      case 'learnB':
      case 'pair':
        if (a === 'learnS') {
          studyM = n;
        } else if (a === 'learnB') {
          studyB = n;
        } else {
          studyM = Math.floor(n / 5);
          studyB = n % 5;
        }
        draw('[data-act="' + a + '"][data-n="' + n + '"]');
        break;
      case 'variants':
        showVariants(n);
        break;
      case 'practice':
        practicePair();
        break;
      case 'coach':
        box(
          coach(),
          '<p>' +
            effect(currentSide(), selection) +
            '</p><p>' +
            lens(currentSide(), selection, s.c) +
            '</p><p>' +
            fallback(s.c) +
            '</p>' +
            btn('academy', academyTitle(), 'option'),
        );
        break;
      case 'terms':
        offerBox();
        break;
      case 'cut':
        cut = n;
        draw();
        break;
      case 'card':
        selection = n;
        draw('[data-act="card"][data-n="' + n + '"]');
        $('#announce').textContent = $('.reply').innerText;
        break;
      case 'play':
        move();
        break;
      case 'pitch':
        move(null, n);
        break;
      case 'notes':
        notebook(
          watching() && scene()
            ? { ...scene().post, log: s.log.slice(0, scene().k + (scene().stage === 2 ? 1 : 0)) }
            : s,
        );
        break;
      case 'compare':
        compare();
        break;
      case 'branch':
        box(
          outcome(n) + ' · ' + prob(s, selection)[n] + '%',
          '<p>' +
            roundResult(s, { o: n }) +
            '</p>' +
            btn(
              'force',
              t('Explore this branch|Testa utfallet|Проверить исход'),
              'primary',
              num(n),
            ),
        );
        break;
      case 'force':
        move(n);
        break;
      case 'archive':
        archive();
        break;
      case 'history':
        historyBox();
        break;
      case 'watch':
        watch(record());
        break;
      case 'load': {
        const r = read(recordPrefix + id, null);
        if (r) {
          academy = false;
          history.replaceState(null, '', location.pathname);
          watch(r);
        }
        break;
      }
      case 'seek':
        watch(record(), 3 * n);
        break;
      case 'fork':
        fork(s, n);
        break;
      case 'try':
        fork(s, s.log.length - 1, n, s.log.at(-1).b, nextCut(rewind(s, s.log.length - 1)));
        break;
      case 'prev':
      case 'next':
      case 'jump':
        paused = true;
        goTo(a === 'jump' ? n : scene().pos + (a === 'next' ? 1 : -1));
        break;
      case 'fromStart':
        watch(record());
        break;
      case 'pause':
        paused = !paused;
        draw();
        break;
      case 'speed':
        speed = speed === 1 ? 2 : speed === 2 ? 4 : speed === 4 ? 0.5 : 1;
        draw();
        break;
      case 'exitWatch':
        if (playback) {
          const shared = !!record().publicView;
          const fromArchive = playback.fromArchive;
          restore();
          if (shared) {
            scoresPage();
          } else if (fromArchive) {
            archive();
          }
        } else {
          archive();
        }
        break;
      case 'create':
      case 'join':
        online(a);
        break;
      case 'room':
        box(
          modeName(1),
          game.joined
            ? '<p>' +
                game.code +
                ' · ' +
                side(game.seat) +
                '</p>' +
                btn('history', matchLabel(), 'option')
            : lobby(),
        );
        break;
      case 'copylink':
      case 'copycode': {
        const el = $('#copymsg');
        const str = a === 'copylink' ? link() : game.code;
        navigator.clipboard
          ?.writeText(str)
          .then(() => (el.textContent = t('Copied|Kopierat|Скопировано')))
          .catch(() => (el.textContent = str));
        if (!navigator.clipboard) {
          el.textContent = str;
        }
        break;
      }
    }
  }
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('button[data-act],a.brand');
    if (b?.tagName === 'A') {
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) {
        return;
      }
      ev.preventDefault();
    }
    if (!b) {
      return;
    }
    const a = b.dataset.act;
    if (
      modal.open &&
      !a.startsWith('lesson') &&
      ![
        'variants',
        'practice',
        'create',
        'join',
        'copylink',
        'copycode',
        'activate',
        'freeAI',
        'publishScore',
        'connectLink',
        'makePin',
        'disconnectLink',
        'revokeLinks',
      ].includes(a)
    ) {
      modal.close();
    }
    handle(a, Number(b.dataset.n), b.dataset.id);
  });
  modal.addEventListener('click', (ev) => {
    if (ev.target === modal) {
      const r = modal.getBoundingClientRect();
      if (
        ev.clientX < r.left ||
        ev.clientX > r.right ||
        ev.clientY < r.top ||
        ev.clientY > r.bottom
      ) {
        modal.close();
      }
    }
  });
  let modern = !!game.s.edition;
  let group = 0;
  let choiceId = -1;
  let answer = -1;
  let rate = 95;
  let term = 0;
  let curtain = !!(game.s.edition && game.mode === 0 && game.s.log.length);
  let thinking = false;
  let apiError = '';
  let sessionKey = '';
  function resetTurn() {
    const s = game.s;
    group = 0;
    choiceId = -1;
    answer = -1;
    rate = s.rate === 100 ? 95 : s.rate;
    term = s.term || 0;
    curtain = false;
    map = false;
    planning = null;
    paused = false;
  }
  const dealModes = () =>
    list(
      'Take turns on one screen. Your cards stay hidden while you pass it over.;Send a friend a link. Neither of you sees the other’s secrets.;The computer plays the other side. A match takes a few minutes.;Sit back and watch two AIs try to make a deal.|Turas om vid samma skärm. Korten döljs när ni byter plats.;Skicka en länk till en vän. Ingen ser den andras hemligheter.;Datorn spelar den andra sidan. En match tar några minuter.;Luta dig tillbaka och se två AI försöka göra affär.|Ходите по очереди за одним экраном. Пока передаёте его, карты скрыты.;Отправьте другу ссылку. Чужих секретов никто не увидит.;За другую сторону играет компьютер. Партия займёт несколько минут.;Устройтесь поудобнее и смотрите, как торгуются два ИИ.',
    )[tabMode];
  const dealStatus = (x) =>
    t(
      {
        signed: 'It’s a deal!|Affären är klar!|Договорились!',
        risk: 'Too risky, no deal|För riskabelt, ingen affär|Слишком рискованно, сделки нет',
        trust:
          'Trust is gone, no deal|Förtroendet är borta, ingen affär|Доверие потеряно, сделки нет',
        time: 'Time’s up, no deal|Tiden är ute, ingen affär|Время вышло, сделки нет',
        walk: 'Walked away, no deal|Någon gick, ingen affär|Кто-то ушёл, сделки нет',
      }[x] || 'Still talking|Ni pratar än|Разговор идёт',
    );
  const eventText = (x) =>
    list(
      'Nothing new;Surprise! Maya’s safety team has new questions. Maya’s risk +31;Surprise! Alex’s crew got another job. Alex’s risk +30;Surprise! The big boss loves this idea. Trust +8 for both;Surprise! The deadline just moved closer. Risk +19 for both;Surprise! The rival just called with a new offer. Maya’s trust −10|Inget nytt;Oj! Mayas säkerhetsteam har nya frågor. Mayas risk +31;Oj! Alex folk fick ett annat jobb. Alex risk +30;Oj! Högsta chefen gillar idén. Förtroende +8 för båda;Oj! Det blev bråttom. Risk +19 för båda;Oj! Konkurrenten ringde nyss med ett nytt bud. Mayas förtroende −10|Ничего нового;Сюрприз! У безопасников Майи новые вопросы. Риск Майи +31;Сюрприз! Команду Алекса забрали на другую работу. Риск Алекса +30;Сюрприз! Большому начальнику нравится идея. Доверие +8 у обоих;Сюрприз! Сроки сдвинули. Риск +19 у обоих;Сюрприз! Конкурент только что позвонил с новым предложением. Доверие Майи −10',
    )[x];
  const bonusTime = () =>
    t(
      'Bonus if you sign by round|Bonus om ni skriver på senast runda|Бонус, если подписать не позже раунда',
    );
  const privateName = () => t('Your secret limits|Dina hemliga gränser|Ваши тайные границы');
  const intelName = () => t('Clues|Ledtrådar|Подсказки');
  const moneyName = (i) =>
    i
      ? t('Maya’s top price|Mayas högsta pris|Предел цены для Майи')
      : t('Alex’s lowest price|Alex lägsta pris|Минимальная цена Алекса');
  const trustName = () => t('Trust|Förtroende|Доверие');
  const viewer = (s) => ([1, 2].includes(game.mode) ? game.seat : s.turn);
  const gateName = (x) =>
    ({
      proof: t('proof|bevis|факты'),
      offer: t('a price|ett pris|цена'),
      budget: t('the price|priset|цена'),
      floor: t('the price|priset|цена'),
      security: riskName(1),
      delivery: riskName(0),
      trust: t('trust|förtroendet|доверие'),
    })[x];
  // The public opening is fixed by the case. Never read a hand, a private limit or a later price here.
  const caseLabel = () => t('The story|Berättelsen|История');
  const caseButton = (c) =>
    btn(
      'brief',
      I('case', 18) + '<strong>' + scenarios(c) + '</strong><small>' + caseLabel() + '</small>',
      'title caseLink',
      'aria-haspopup="dialog"',
    );
  const waitingForBrief = () => !!game.showBrief && !playback && (game.mode !== 1 || game.joined);
  function openingWords(c) {
    const v = money(prices[c]);
    const kind = stories[c][0];
    if (kind === OVERCHARGED) {
      return t(
        'We’d love to keep you. It’s ' +
          v +
          ' for the next year.|Vi vill gärna ha er kvar. Nästa år kostar det ' +
          v +
          '.|Мы очень хотим, чтобы вы остались. Следующий год стоит ' +
          v +
          '.',
      );
    }
    if (kind === AGAIN) {
      return t(
        'Welcome back! This year it’s ' +
          v +
          '.|Välkommen tillbaka! I år kostar det ' +
          v +
          '.|С возвращением! В этом году цена ' +
          v +
          '.',
      );
    }
    if (c >= 3) {
      return (
        testResult(c) +
        ' ' +
        t(
          'We can do this for ' +
            v +
            ' a year.|Vi kan göra det för ' +
            v +
            ' om året.|Наша цена — ' +
            v +
            ' в год.',
        )
      );
    }
    return list(
      'We can help all 120 people for ' +
        v +
        ' a year, weekends too.;We can get all eight teams going for ' +
        v +
        ' a year.;We can move your orders to the new system before October for ' +
        v +
        ' a year.|Vi kan hjälpa alla 120 för ' +
        v +
        ' per år, även på helgen.;Vi kan få i gång alla åtta team för ' +
        v +
        ' per år.;Vi kan flytta era beställningar till det nya systemet före oktober för ' +
        v +
        ' per år.|Поможем всем 120 сотрудникам за ' +
        v +
        ' в год, и по выходным тоже.;Подключим все восемь команд за ' +
        v +
        ' в год.;Перенесём заказы в новую систему до октября за ' +
        v +
        ' в год.',
    )[c];
  }
  // The mood is for everyone. The tip helps the person playing the seller.
  const situation = (c, seat) =>
    '<div class="situation"><b>' +
    situationName(c) +
    '</b> <span class="level">' +
    '★'.repeat(stories[c][1] + 1) +
    ' ' +
    levelName(stories[c][1]) +
    '</span><p>' +
    situationMood(c) +
    (seat === 1 ? '' : ' <em>' + situationTip(c) + '</em>') +
    '</p></div>';
  function openingScene(c, limit, seat = -1) {
    const goals = [
      t(
        'Wants to sell without losing money.|Vill sälja utan att gå back.|Хочет продать и не остаться в убытке.',
      ),
      t(
        'Wants it to work, at a price the team can pay.|Vill att det funkar till ett pris teamet har råd med.|Хочет, чтобы всё работало и хватило денег.',
      ),
    ];
    const lines = [openingWords(c), openLine(c)];
    const row = (k) =>
      '<div class="caseSpeaker"><div class="portrait">' +
      art(k, 5) +
      '</div><div><div class="caseIdentity"><b>' +
      roleName(k) +
      '</b><strong>' +
      side(k) +
      (seat === k ? ' · ' + t('You|Du|Вы') : '') +
      '</strong></div><div class="caseGoal">' +
      goals[k] +
      '</div><blockquote>“' +
      lines[k] +
      '”</blockquote></div></div>';
    return (
      '<section class="caseScene"><div class="caseFacts"><b>' +
      t('Starting price|Startpris|Начальная цена') +
      ' · ' +
      money(prices[c]) +
      ' / ' +
      yr() +
      '</b><b>' +
      t('Rounds|Rundor|Раундов') +
      ' · ' +
      limit +
      '</b></div><p>' +
      (c >= 3 ? metric(c) : brief(c)) +
      '</p>' +
      row(0) +
      row(1) +
      (original().edition && original().story ? situation(c, seat) : '') +
      '</section>'
    );
  }
  function beforeTurn(s) {
    const obs = game.mode === 3;
    const seat = obs ? -1 : game.mode === 0 ? 0 : game.seat;
    const action = obs
      ? t('Watch the game|Se spelet|Смотреть игру')
      : t('Let’s talk|Nu pratar vi|Начать разговор');
    const first = obs
      ? t('Can Alex win Maya over?|Kan Alex vinna över Maya?|Сможет ли Алекс убедить Майю?')
      : seat === 0
        ? t(
            'You’re Alex. Maya isn’t sure yet. Pick a card and answer her.|Du är Alex. Maya tvekar. Välj ett kort och svara henne.|Вы — Алекс. Майя пока сомневается. Выберите карту и ответьте ей.',
          )
        : t(
            'You’re Maya. Alex talks first, then it’s your turn.|Du är Maya. Alex börjar prata, sedan är det din tur.|Вы — Майя. Сначала говорит Алекс, потом вы.',
          );
    return (
      '<section class="caseSheet"><div class="seatTag">' +
      I('case', 18) +
      caseLabel() +
      '</div><h1>' +
      scenarios(s.c) +
      '</h1>' +
      openingScene(s.c, cap(s), seat) +
      '<div class="caseStart"><p>' +
      first +
      '</p>' +
      btn('takeSeat', I('play', 16) + action, 'primary') +
      '</div></section>'
    );
  }
  const titleDeal = (s, i) =>
    '<div class="dealTitle flex line"><div class="flex">' +
    caseButton(s.c) +
    '<span>' +
    money(cash(s)) +
    ' / ' +
    yr() +
    '</span></div><b>' +
    rnd() +
    ' ' +
    Math.min(cap(s), 1 + Math.floor(s.log.length / 2)) +
    ' / ' +
    cap(s) +
    '</b>' +
    btn('setup', I('slider', 16) + modeName(record().mode) + I('down', 14), 'gold') +
    '</div>';
  function panel(s, i) {
    const p = s.secret[i];
    if (!p) {
      return '';
    }
    const most = (x) => t('max |max |до ') + x;
    const least = (x) => t('min |minst |от ') + x;
    const rows = [
      [
        t('Price now|Pris nu|Цена сейчас'),
        money(cash(s)),
        (i ? most : least)(money(cash(s, p.money))),
        i ? s.rate > p.money : s.rate < p.money,
      ],
      [riskName(i), s.risk[i], most(p.risk), s.risk[i] > p.risk],
      [trustOf(i), s.trust[i], least(p.trust), s.trust[i] < p.trust],
    ];
    return (
      '<div class="mandate"><div class="flex line"><b>' +
      (i === viewer(s) && !s.over && !playback
        ? privateName()
        : t('Secret limits|Hemliga gränser|Тайные границы') + ' · ' + roleName(i).split(' ')[0]) +
      '</b>' +
      I('target', 18) +
      '</div>' +
      rows
        .map(
          ([name, v, max, bad]) =>
            '<div class="meter ' +
            (bad ? 'danger' : '') +
            '"><span>' +
            name +
            '</span><b>' +
            v +
            '</b><small>' +
            max +
            '</small></div>',
        )
        .join('') +
      '<div class="wish">' +
      I('star', 13) +
      t('Wish|Önskar|Желание') +
      ': ' +
      contractName(p.priority) +
      '<br>' +
      bonusTime() +
      ' ' +
      p.by +
      '</div></div>'
    );
  }
  function evidence(s, i) {
    const p = s.secret[i];
    const q = s.secret[1 - i];
    const text = [
      moneyName(1 - i) + ' · ' + money(cash(s, q?.money ?? p.facts?.[0])),
      t('Wishes for|Önskar|Желание') + ' · ' + contractName(q?.priority ?? p.facts?.[1]),
      riskName(1 - i) + ' · ' + t('max |max |до ') + (q?.risk ?? p.facts?.[2]),
      bonusTime() + ' ' + (q?.by ?? p.facts?.[3]),
    ];
    return (
      '<p>' +
      t('What you found out|Det här vet du|Что вы узнали') +
      ' · ' +
      p.intel.length +
      '/4</p>' +
      p.intel.map((n) => '<article>' + I('check', 16) + ' ' + text[n] + '</article>').join('') +
      '<h3>' +
      t('Cards you spotted|Kort du har sett|Карты, которые вы подсмотрели') +
      '</h3>' +
      (p.reveals
        .map(
          (x) =>
            '<article>' +
            nameDeal(1 - i, x) +
            '<p>' +
            lineDeal(s, 1 - i, x, s.rate, s.term) +
            '</p></article>',
        )
        .join('') || '—') +
      '<p>' +
      (i
        ? t('Play Needs or Costs|Spela Behov eller Kostnader|Сыграйте «Нужды» или «Расходы»')
        : t('Play Ask or Benefit|Spela Fråga eller Nytta|Сыграйте «Вопрос» или «Пользу»')) +
      t(
        ' to find a new clue. Often you’ll spot one of their cards too.| för att få en ny ledtråd. Ofta ser du ett av motspelarens kort också.|, чтобы получить подсказку. Часто удаётся подсмотреть и карту соперника.',
      ) +
      '</p>'
    );
  }
  function message(s, e, prev) {
    const { rate: r, term: t0 } = e.after;
    return (
      (e.rx >= 0 ? replyFor(s, prev, e.rx, e.id, r, t0) + ' ' : '') +
      spokenCard(s, e.i, e.id, r, t0, !prev)
    );
  }
  function speaker(s, l = s.log.length) {
    const e = s.log[l - 1];
    const i = e?.i ?? 1;
    return (
      '<div class="talk flex"><div class="portrait">' +
      art(i, 5) +
      '</div><div><div class="identity"><b>' +
      roleName(i) +
      '</b> · ' +
      side(i) +
      '</div><blockquote>“' +
      (e ? message(s, e, s.log[l - 2]) : openLine(s.c)) +
      '”</blockquote><div class="tag">' +
      I('chat', 16) +
      (e
        ? (e.rx >= 0 ? responseNames()[e.rx] + ' + ' : '') + nameDeal(i, e.id)
        : t('First words|Första orden|Первые слова')) +
      '</div></div></div>'
    );
  }
  function dealBrief(s, i) {
    box(
      privateName(),
      panel(s, i) +
        '<p>' +
        t(
          'Only you can see these. Stay inside all three and get a signature. Get your star wish too and the deal is worth more to you.|Bara du ser dem. Håll dig inom alla tre och få en underskrift. Går önskan vid stjärnan också igenom blir affären mer värd för dig.|Их видите только вы. Не выходите за все три и получите подпись. Если исполнится и желание со звездой, сделка станет выгоднее.',
        ) +
        '</p><details><summary>' +
        caseLabel() +
        '</summary>' +
        openingScene(s.c, cap(s), i) +
        '</details>' +
        btn('help', t('How to play|Så spelar du|Как играть'), 'secondary'),
    );
  }
  function disposition(s, i) {
    const c = s.c;
    const e = s.edition ? s.log.at(-1) : s.pending || s.log.at(-1);
    const source = s.edition ? (e?.i ?? 1) : s.pending ? 0 : 1;
    const me = t('You|Du|Вы');
    const ai = t('AI|AI|ИИ');
    const goal = [
      t(
        'Show why it’s worth the price.|Visa varför det är värt priset.|Показать, что это стоит своих денег.',
      ),
      t(
        'Make sure it works and you can afford it.|Se till att det funkar och att ni har råd.|Убедиться, что всё работает и денег хватит.',
      ),
    ];
    if (c >= 3) {
      const value = money(deals[c][8]);
      goal[0] = t(
        'Show how this could be worth ' +
          value +
          ' a year.|Visa hur det kan bli värt ' +
          value +
          ' per år.|Покажите, откуда возьмётся выгода в ' +
          value +
          ' за год.',
      );
      goal[1] = t(
        'Make sure it works for everyone and fits your budget.|Se till att det fungerar för alla och ryms i budgeten.|Проверьте, что это сработает для всех и денег хватит.',
      );
    }
    const prior = s.edition && e ? s.log.at(-2) : null;
    const thread =
      s.edition && e
        ? '<div class="lastWords"><b>' +
          roleName(1 - source).split(' ')[0] +
          '</b> “' +
          (prior
            ? spokenCard(s, prior.i, prior.id, prior.after.rate, prior.after.term, false)
            : openLine(c)) +
          '”</div>'
        : '';
    const who = (k) =>
      '<div class="party flex ' +
      (i === k ? 'isYou' : '') +
      '"><div class="portrait">' +
      art(k, 5) +
      '</div><div><div class="seatTag">' +
      side(k) +
      (i === k ? ' · ' + me : game.mode === 2 ? ' · ' + ai : '') +
      '</div><h2>' +
      roleName(k) +
      '</h2><p>' +
      goal[k] +
      '</p></div></div>';
    const words = s.edition ? (e ? message(s, e, s.log.at(-2)) : openLine(c)) : quote(s);
    const facts =
      (s.story ? '<b>' + situationName(c) + '</b> · ' : '') +
      (c >= 3 ? t('Test result|Testresultat|Итог теста') + ' · ' + metric(c) : brief(c));
    const intro = !e
      ? t('First words|Första orden|Первые слова')
      : s.edition
        ? nameDeal(e.i, e.id)
        : label(source, source ? e.b : e.m);
    return (
      '<section class="scene">' +
      who(0) +
      '<div class="exchange">' +
      thread +
      '<div class="seatTag">' +
      roleName(source) +
      ' · ' +
      intro +
      '</div><blockquote>“' +
      words +
      '”</blockquote><div class="metric">' +
      facts +
      '</div></div>' +
      who(1) +
      '</section>'
    );
  }
  function impacts(i, fx) {
    const values = [
      [trustOf(1 - i), fx.trust],
      [riskName(i), fx.mine],
      [riskName(1 - i), fx.other],
    ];
    return (
      '<div class="impacts">' +
      values
        .map(
          ([k, v], n) =>
            '<div><span>' +
            k +
            '</span><b class="' +
            (!v ? '' : (n ? -v : v) > 0 ? 'improve' : 'worsen') +
            '">' +
            plus(v) +
            '</b></div>',
        )
        .join('') +
      '</div>'
    );
  }
  // Both the Academy and a live hand use the same face and effect calculations.
  function intentFace(s, i, id, rx, r, t0) {
    const bonus = id >= 50;
    const g = bonus ? 2 + (id % 2) : which(id);
    const fx = intentEffect(s, i, id, rx, t0, r);
    const tag = bonus ? t('Luck card|Turkort|Карта удачи') : suit(i, g);
    const badge = fx.twist
      ? '! ' + twistName(s.c)
      : fx.combo
        ? '✦ ' + t('Great match|Bra ihop|Отлично сочетается')
        : fx.pressure
          ? t('Too pushy|För påträngande|Слишком напористо')
          : '';
    return (
      cardArt(i, id, g) +
      '<div class="paper"><div class="suit">' +
      tag +
      '</div><strong>' +
      nameDeal(i, id) +
      '</strong><div class="script">“' +
      lineDeal(s, i, id, r, t0) +
      '”</div>' +
      (badge ? '<div class="signal ' + (fx.twist ? 'twist' : '') + '">' + badge + '</div>' : '') +
      cardRule(s, i, id) +
      impacts(i, fx) +
      '</div>'
    );
  }
  let flippedCard = '';
  function fan(s, i, hand) {
    const mid = (hand.length - 1) / 2;
    const index = hand.indexOf(choiceId);
    return (
      '<div class="spread" style="--steps:' +
      Math.max(1, hand.length - 1) +
      '">' +
      hand
        .map((id, k) => {
          const offset = k - mid;
          const active = id === choiceId;
          const dir = k < index ? 'beforePick' : 'afterPick';
          const g = id >= 50 ? 2 + (id % 2) : which(id);
          const fresh = s.secret[i].fresh === id;
          const turnKey = [s.c, s.log.length, id].join();
          const flip = fresh && flippedCard !== turnKey;
          if (flip) {
            flippedCard = turnKey;
          }
          const detail = intentFace(
            s,
            i,
            id,
            answer,
            g === 3 && id < 50 ? rate : s.rate,
            g === 3 && id < 50 ? term : s.term,
          );
          const token =
            (flip ? '<i class="cardBack"></i>' : '') +
            (fresh ? '<span class="fresh">' + t('New|Nytt|Новая') + '</span>' : '') +
            ['', 'other']
              .map(
                (x) =>
                  '<span class="rank ' +
                  x +
                  '"' +
                  (x ? ' aria-hidden="true"' : '') +
                  '>' +
                  (id >= 50 ? '✦' : String((id % 10) + 1).padStart(2, '0')) +
                  '</span>',
              )
              .join('');
          return btn(
            'intent',
            detail + token + (active ? '<div class="tick">' + I('check', 16) + '</div>' : ''),
            'card actionFace ' +
              (flip ? 'flipIn ' : '') +
              (id >= 50 ? 'lucky ' : '') +
              'suit' +
              g +
              ' ' +
              (active ? 'chosen' : dir),
            num(id) +
              ' ' +
              pressed(active) +
              ' style="--pos:' +
              offset +
              ';--drop:' +
              offset * offset +
              ';--far:' +
              Math.abs(k - index) +
              ';--z:' +
              (10 - Math.abs(k - index)) +
              '"',
          );
        })
        .join('') +
      '</div>'
    );
  }
  // Sweeping the mouse over the hand lifts the card whose open part is under it, like running a thumb along real cards.
  // Working from the open parts, not from what is on top, lets you move on to the next card without leaving the hand.
  function sweep(ev) {
    const hand = ev.pointerType === 'mouse' && ev.target.closest?.('.spread');
    const cards = hand ? [...hand.querySelectorAll('.actionFace')] : [];
    let over = null;
    if (cards.length && innerWidth > 1100) {
      const box = hand.getBoundingClientRect();
      const size = cards[0].offsetWidth;
      const step = Math.min((box.width - size - 24) / Math.max(1, cards.length - 1), size + 10);
      const mid = (cards.length - 1) / 2;
      const center = (k) => box.left + box.width / 2 + (k - mid) * step;
      const at = cards.findIndex((c) => c.classList.contains('chosen'));
      const covers = (k) => Math.abs(ev.clientX - center(k)) <= size / 2;
      if (at >= 0 && covers(at)) {
        over = cards[at];
      } else {
        // The card nearest the chosen one lies on top, so it is the first match going outwards.
        const dir = ev.clientX < center(at) ? -1 : 1;
        for (let k = at + dir; cards[k]; k += dir) {
          if (covers(k)) {
            over = cards[k];
            break;
          }
        }
      }
      const top = over?.getBoundingClientRect();
      if (top && (ev.clientY < top.top - 12 || ev.clientY > top.bottom + 12)) {
        over = null;
      }
    }
    for (const c of document.querySelectorAll('.spread .peek,.spread .shine')) {
      if (c !== over) {
        c.classList.remove('peek', 'shine');
      }
    }
    if (!over) {
      return;
    }
    const r = over.getBoundingClientRect();
    const x = clamp((ev.clientX - r.left) / r.width, 0, 1);
    const y = clamp((ev.clientY - r.top) / r.height, 0, 1);
    over.classList.add('peek', 'shine');
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) {
      return;
    }
    for (const [k, v] of [
      ['--ty', (x - 0.5) * 9 + 'deg'],
      ['--tx', (0.5 - y) * 7 + 'deg'],
      ['--gx', 100 * x + '%'],
      ['--gy', 100 * y + '%'],
    ]) {
      over.style.setProperty(k, v);
    }
  }
  function turnChoices(s, i) {
    const p = s.secret[i];
    const prev = s.log.at(-1);
    if (group === 5 && !p.bonus.length) {
      group = 0;
    }
    warmArt(i, catalog(p));
    const hand = group === 5 ? p.bonus : p.hand[group];
    if (!hand.includes(choiceId)) {
      const mid = Math.floor(hand.length / 2);
      choiceId = hand[mid] === 4 && !i ? (hand[mid - 1] ?? hand[mid + 1]) : hand[mid];
    }
    const j = which(choiceId);
    const enabled = !prev || answer >= 0;
    const rx = prev
      ? '<div id="responses" class="reactionRow ' +
        (enabled ? 'answered' : 'unanswered') +
        '"><h2><i>' +
        (enabled ? I('check', 16) : 1) +
        '</i>' +
        t('Respond|Svara|Ответьте') +
        '<small>' +
        (enabled
          ? t('Reply chosen|Svar valt|Ответ выбран')
          : t('Pick one|Välj ett|Выберите один')) +
        '</small></h2><div class="reactions">' +
        responseNames()
          .map((name, k) =>
            btn(
              'rx',
              '<b>' +
                I(['target', 'check', 'case'][k], 16) +
                name +
                '</b><span>' +
                replyFor(s, prev, k, choiceId, rate, term) +
                '</span>',
              'rx',
              num(k) + ' ' + pressed(answer === k),
            ),
          )
          .join('') +
        '</div></div>'
      : '';
    const groups = p.bonus.length ? [...suits, 5] : suits;
    const stacks = groups
      .map((g) =>
        btn(
          'suit',
          (g === 5 ? I('star', 24) : art(i, g)) +
            '<b>' +
            (g === 5 ? earnedLabel() : suit(i, g)) +
            '</b><small>' +
            (g === 5 ? p.bonus.length : p.hand[g].length) +
            '</small>' +
            (p.fresh != null && g === which(p.fresh)
              ? '<span class="freshDot" title="' + t('New card|Nytt kort|Новая карта') + '"></span>'
              : ''),
          'pile suit' + g,
          num(g) + ' ' + pressed(group === g),
        ),
      )
      .join('');
    const terms =
      j === 3
        ? '<div class="bidFields"><label>' +
          t('Price per year|Pris per år|Цена за год') +
          planPickerX(
            'rate',
            [100, 95, 90, 85, 80].map((x) => [x, money(cash(s, x))]),
            rate,
            moneyName(i),
          ) +
          '</label><label>' +
          termsLabel() +
          planPickerX(
            'term',
            [0, 1].map((x) => [x, contractName(x)]),
            term,
            termsLabel(),
          ) +
          '</label></div>'
        : '';
    const clue = btn(
      'intel',
      I('chat', 16) +
        intelName() +
        ' · ' +
        p.intel.length +
        '/4  ' +
        (p.reveals.length ? '✦ ' + p.reveals.length : ''),
      'gold',
    );
    const status = lightRow(s, true);
    const play = enabled
      ? btn(
          'commit',
          I('play', 16) + t('Play turn|Spela drag|Сыграть ход'),
          'primary',
          busy ? 'disabled' : '',
        )
      : btn(
          'needReply',
          I('chat', 18) + t('Choose a reply first|Välj ett svar först|Сначала выберите ответ'),
          'primary goReply',
          'aria-controls="responses"',
        );
    const tools =
      btn('walk', nameDeal(i, 80), 'gold') +
      (prev && prev.id !== 60
        ? btn('listen', I('chat', 15) + nameDeal(i, 60), 'gold', enabled ? '' : 'disabled')
        : '');
    const nudge =
      !localStorage.getItem('parley-planned') && s.log.length < 3
        ? '<button data-act="testMove" class="planNudge">' +
          I('map', 18) +
          '<span><b>' +
          t('Not sure what to say?|Osäker på vad du ska säga?|Не знаете, что сказать?') +
          '</b> ' +
          t(
            'Try it in What if? first and see how ' +
              roleName(1 - i).split(' ')[0] +
              ' might answer.|Prova i Tänk om? först och se vad ' +
              roleName(1 - i).split(' ')[0] +
              ' kan svara.|Сначала проверьте в «А что, если?» и посмотрите, что могут ответить.',
          ) +
          '</span></button>'
        : '';
    return (
      nudge +
      rx +
      '<section class="handArea"><div class="playhead flex line"><h2><i>' +
      (prev ? 2 : 1) +
      '</i>' +
      (i ? buyerSide() : sellerSide()) +
      ' · ' +
      catalog(p).length +
      '</h2><div class="rule"></div>' +
      btn('testMove', I('map', 17) + t('What if?|Tänk om?|А что, если?'), 'gold testMove') +
      btn('academy', I('cards', 17) + academyTitle(), 'gold') +
      btn('history', I('history', 16) + t('Our chat|Samtalet|Разговор'), 'gold') +
      '</div>' +
      '<div class="field"><div class="piles">' +
      stacks +
      '</div>' +
      fan(s, i, hand) +
      '<div class="controlRail">' +
      panel(s, i) +
      '<div class="flex line">' +
      clue +
      btn('brief', I('target', 16) + privateName(), 'gold') +
      '</div>' +
      status +
      terms +
      '<div class="moveBox">' +
      (!enabled
        ? '<div class="prompt" role="status">' +
          t(
            'Pick 1 of 3 replies to unlock Play turn.|Välj ett av tre svar för att spela ditt drag.|Выберите один из трёх ответов, чтобы сыграть ход.',
          ) +
          '</div>'
        : '') +
      play +
      '<div class="below flex line">' +
      tools +
      '</div></div></div></div></section>'
    );
  }
  const termsLabel = () => t('Terms|Villkor|Условия');
  const planPickerX = (key, choices, v, aria) =>
    '<select data-dpick="' +
    key +
    '" aria-label="' +
    aria +
    '">' +
    choices
      .map(
        ([value, name]) =>
          '<option value="' +
          value +
          '" ' +
          (value === v ? 'selected' : '') +
          '>' +
          name +
          '</option>',
      )
      .join('') +
    '</select>';
  function effectLine(i, fx, c = null) {
    return (
      (fx.twist && c != null
        ? '! ' + twistName(c) + ' · '
        : fx.combo
          ? '✦ ' + t('Great match|Bra ihop|Отлично сочетается') + ' · '
          : fx.pressure
            ? t('Too pushy|För påträngande|Слишком напористо') + ' · '
            : '') +
      trustOf(1 - i) +
      ' ' +
      plus(fx.trust) +
      '  /  ' +
      riskName(i) +
      ' ' +
      plus(fx.mine) +
      '  /  ' +
      riskName(1 - i) +
      ' ' +
      plus(fx.other)
    );
  }
  // Tell both players how a luck card turned out and when an old trick catches up.
  function luckNote(s, k) {
    const e = s.log[k];
    const x = s.cards && e ? ruleOf(e.i, e.id) : null;
    return (
      (x?.luck && e.luck != null
        ? '<div class="luckNote ' +
          (e.luck ? 'good' : 'bad') +
          '"><i>' +
          (e.luck ? '☀' : '☁') +
          '</i><span><b>' +
          nameDeal(e.i, e.id) +
          ': ' +
          luckLine(e.i, e.id, e.luck) +
          '</b> ' +
          fxWords(e.i, x.luck[e.luck ? 1 : 2]) +
          '</span></div>'
        : '') +
      (e?.late || [])
        .map(
          (id) =>
            '<div class="luckNote bad"><i>↩</i><span><b>' +
            nameDeal(e.i, id) +
            ': ' +
            t('the trick caught up.|tricket slog tillbaka.|уловка аукнулась.') +
            '</b> ' +
            fxWords(e.i, ruleOf(e.i, id)?.later) +
            '</span></div>',
        )
        .join('')
    );
  }
  function luckNews(s, i) {
    const n = s.log.length;
    const p = s.secret[i];
    const drew = p?.fresh != null && s.turn === i && n > 1;
    return (
      (n > 1 ? luckNote(s, n - 2) : '') +
      (n ? luckNote(s, n - 1) : '') +
      (drew
        ? '<div class="drew">' +
          I('cards', 16) +
          ' ' +
          t('You drew a new card|Du drog ett nytt kort|Вы взяли новую карту') +
          ': <b>' +
          nameDeal(i, p.fresh) +
          '</b></div>'
        : '')
    );
  }
  function boardDeal(s, i) {
    const prev = s.log.at(-1);
    const p = s.secret[i];
    const eligible = s.canAccept ?? (prev?.kind === 4 && !gates(s).length);
    // Only the player in trouble may see the exact limit.
    const critical = s.crisis
      .map((x, k) =>
        x
          ? '<div class="warning">' +
            (k === i
              ? s.turn === i
                ? t(
                    'Too risky! Get your risk down to ' +
                      p.risk +
                      ' or less this turn, or the deal is off.|För riskabelt! Få ner din risk till ' +
                      p.risk +
                      ' eller lägre i det här draget, annars spricker affären.|Слишком рискованно! Снизьте свой риск до ' +
                      p.risk +
                      ' или ниже этим ходом, иначе сделка сорвётся.',
                  )
                : t(
                    'Your risk is too high. You’ll get one turn to fix it.|Din risk är för hög. Du får ett drag på dig att fixa det.|Ваш риск слишком высок. У вас будет один ход, чтобы это исправить.',
                  )
              : t(
                  roleName(k).split(' ')[0] +
                    ' is about to give up. Help bring that risk down.|' +
                    roleName(k).split(' ')[0] +
                    ' är på väg att ge upp. Hjälp till att sänka risken.|' +
                    ['Алекс', 'Майя'][k] +
                    ' вот-вот откажется. Помогите снизить риск.',
                )) +
            '</div>'
          : '',
      )
      .join('');
    const notices =
      (prev?.event ? '<div class="warning">' + eventText(prev.event) + '</div>' : '') +
      luckNews(s, i) +
      critical;
    let call = '';
    if (prev?.kind === 4 && s.turn === i) {
      call = eligible
        ? '<div class="sign flex line"><b>' +
          money(cash(s)) +
          ' · ' +
          contractName(s.term) +
          '</b>' +
          btn('sign', I('check') + nameDeal(i, 70), 'primary') +
          '</div>'
        : '<div class="warning">' +
          t(
            'You can’t sign yet. Sort out: |Det går inte att skriva på än. Lös först: |Подписать пока нельзя. Сначала решите: ',
          ) +
          ([...new Set(gates(visible(s, i)).map(gateName))].join(', ') ||
            t(
              'something on the other side. Ask what’s wrong|något hos motparten. Fråga vad som är fel|что-то смущает другую сторону. Спросите, что не так',
            )) +
          '.' +
          '</div>';
    }
    const waiting = i !== s.turn;
    const warning =
      s.log.length === 2 * s.limit - 1 && !eligible
        ? '<div class="warning">' +
          t(
            'This is the last turn, and there’s nothing to sign. Next time, ask a little earlier.|Det här är sista draget och det finns inget att skriva på. Fråga lite tidigare nästa gång.|Это последний ход, а подписывать нечего. В следующий раз попросите подпись чуть раньше.',
          ) +
          '</div>'
        : '';
    const crisisNote =
      s.challenge && s.log.length === 4
        ? '<div class="warning">' +
          I('star', 14) +
          ' ' +
          challengeName() +
          ' · ' +
          t(
            'Cut your risk by at least 14 this turn. Then find a price Maya can pay.|Sänk din risk med minst 14 i det här draget. Hitta sedan ett pris som Maya har råd med.|Снизьте свой риск минимум на 14 этим ходом. Потом найдите цену, которая по карману Майе.',
          ) +
          '</div>'
        : notices;
    return (
      warning +
      crisisNote +
      disposition(s, i) +
      call +
      (waiting
        ? '<div class="waitingMove"><i></i><i></i><i></i> ' +
          t('Waiting for|Väntar på|Ожидаем') +
          ' ' +
          roleName(s.turn) +
          '…</div>'
        : turnChoices(s, i))
    );
  }
  function explainEvent(s, k) {
    const e = s.log[k];
    const i = e.i;
    return (
      (e.id >= 70
        ? dealStatus(e.after.over)
        : effectLine(
            i,
            intentEffect(
              { ...e.before, c: s.c, story: s.story, cards: s.cards, log: s.log.slice(0, k) },
              i,
              e.id,
              e.rx,
              e.after.term,
              e.after.rate,
            ),
            s.c,
          )) +
      (e.event ? '<p>' + eventText(e.event) + '</p>' : '') +
      luckNote(s, k) +
      '<p>' +
      [0, 1]
        .map(
          (z) =>
            riskName(z) +
            ' ' +
            e.before.risk[z] +
            ' → ' +
            e.after.risk[z] +
            ' · ' +
            trustOf(z) +
            ' ' +
            e.before.trust[z] +
            ' → ' +
            e.after.trust[z],
        )
        .join('<br>') +
      '</p>'
    );
  }
  // One thing to remember from the match, taken from what actually happened.
  function takeaway(s) {
    const e = s.log.at(-1);
    const name = (k) => roleName(k).split(' ')[0];
    const ru = (k) => ['Алекс', 'Майя'][k];
    const to = (k) => ['Алексу', 'Майе'][k];
    const pushed = s.log.some((x) => x.pressure);
    if (s.over === 'trust') {
      const lost = s.failed ?? 1;
      return pushed
        ? t(
            name(1 - lost) +
              ' pushed too soon and ' +
              name(lost) +
              ' said no. Next time, show some proof before you push.|' +
              name(1 - lost) +
              ' pressade på för tidigt och ' +
              name(lost) +
              ' sa nej. Visa bevis innan du trycker på nästa gång.|' +
              to(lost) +
              ' не понравился напор. В следующий раз сначала покажите факты, а потом настаивайте.',
          )
        : t(
            name(lost) +
              ' stopped believing it. A good question or “I hear you” wins trust back.|' +
              name(lost) +
              ' slutade tro på det. En bra fråga eller ”Jag hör dig” bygger upp förtroendet igen.|' +
              ru(lost) +
              ' больше не верит. Хороший вопрос или «Понимаю» возвращают доверие.',
          );
    }
    if (s.over === 'risk') {
      return t(
        'It got too scary for ' +
          name(s.failed) +
          '. When risk climbs, play it safe or show proof before anything else.|Det blev för läskigt för ' +
          name(s.failed) +
          '. När risken stiger: ta det lugnt eller visa bevis först av allt.|' +
          to(s.failed) +
          ' стало слишком страшно. Когда риск растёт, сначала осторожность и факты, остальное потом.',
      );
    }
    const fits = !s.secret?.[0] || !s.secret[1] || canAgree(s.secret[0].money, s.secret[1].money);
    if (goodWalk(s)) {
      return s.secret[e.i].intel.includes(0)
        ? t(
            'No price could work for both, and you found out before wasting time. Leave as friends, and they may call you next year.|Inget pris kunde passa båda, och det kom ni på utan att slösa tid. Skiljs som vänner, så kanske telefonen ringer nästa år.|Ни одна цена не подошла бы обоим, и вы поняли это вовремя. Расстались друзьями, а значит, через год вам могут позвонить.',
          )
        : t(
            'Right move, lucky guess! Next time, find out the other side’s price limit before you leave.|Rätt drag, men en chansning! Ta reda på motpartens prisgräns innan du går nästa gång.|Верно, но наугад! В следующий раз сначала узнайте предел цены другой стороны.',
          );
    }
    if (!fits) {
      return t(
        'No price could have worked here. Find the other side’s limit early, and leave as friends when nothing fits.|Inget pris hade fungerat här. Ta reda på motpartens gräns tidigt och skiljs som vänner när inget passar.|Здесь не подошла бы ни одна цена. Узнавайте предел заранее и расставайтесь друзьями, если ничего не сходится.',
      );
    }
    if (s.over === 'time') {
      return t(
        'So close! Ask to sign while there’s still a turn left to say yes.|Så nära! Be om underskrift medan det finns ett drag kvar att säga ja på.|Почти получилось! Просите подпись, пока остаётся ход, чтобы сказать «да».',
      );
    }
    if (s.over === 'walk') {
      return t(
        name(e.i) +
          ' left the table. Sometimes that’s right, but try one more question first.|' +
          name(e.i) +
          ' lämnade bordet. Ibland är det rätt, men prova en fråga till först.|' +
          ru(e.i) +
          ' уходит из-за стола. Иногда это верно, но сначала задайте ещё один вопрос.',
      );
    }
    const a = scoreDeal(s);
    const big = a.share[0] >= 50 ? 0 : 1;
    const quiet = [0, 1].filter((i) => !askedFirst(s, i));
    const me = [1, 2].includes(game.mode) && !playback ? game.seat : 0;
    if (s.log.some((x) => x.before.crisis.some(Boolean))) {
      return t(
        'Nice save! It nearly fell apart, and you calmed things down in time.|Snyggt räddat! Det höll på att spricka, men ni lugnade ner det i tid.|Отлично выкрутились! Всё чуть не сорвалось, но вы успели всех успокоить.',
      );
    }
    if (quiet.includes(me)) {
      return t(
        name(me) +
          ' talked price before asking a single question. Ask first next time. You may not need the discount.|' +
          name(me) +
          ' pratade pris innan en enda fråga var ställd. Fråga först nästa gång. Rabatten kanske inte behövs.|' +
          ru(me) +
          ' говорит о цене, не задав ни одного вопроса. В следующий раз сначала спросите: вдруг скидка и не нужна.',
      );
    }
    if (a.share[big] >= 65) {
      return t(
        name(big) +
          ' got most of the pie. Leave the other side a bigger slice and you both score more.|' +
          name(big) +
          ' fick det mesta av kakan. Ge motparten en större bit, så får båda fler poäng.|' +
          to(big) +
          ' досталась почти вся выгода. Поделитесь, и очков станет больше у обоих.',
      );
    }
    return t(
      'You asked first and talked price later. That’s how good deals happen, in real life too.|Du frågade först och pratade pris sedan. Så blir det bra affärer, på riktigt också.|Сначала вопрос, потом цена. Так и получаются хорошие сделки, и в жизни тоже.',
    );
  }
  function recap(s) {
    const summary = scoreDeal(s);
    const winner = s.signed;
    const left = goodWalk(s);
    const reveal = s.secret.map((p, i) => (p ? panel(s, i) : '')).join('');
    const log = s.log
      .map((e, k) =>
        e.before.crisis.some(Boolean) || e.after.crisis.some(Boolean) || e.pressure || e.after.over
          ? k
          : -1,
      )
      .filter((k) => k >= 0);
    return (
      '<div class="summary">' +
      (s.challenge ? btn('challenge', I('restart', 16) + challengeName(), 'gold') : '') +
      '<h1>' +
      (left ? t('Good call!|Rätt beslut!|Верное решение!') : dealStatus(s.over)) +
      (winner || left ? ' · ' + summary.points + '/100' : '') +
      '</h1><p class="takeaway">' +
      takeaway(s) +
      '</p>' +
      (s.signed && tricks(s).length
        ? '<p class="lesson"><b>' +
          t('Tricks used|Använda trick|Уловки') +
          ': ' +
          tricks(s).length +
          ' · −' +
          TRICK_COST * tricks(s).length +
          '.</b> ' +
          t(
            'They work once. People remember them.|De funkar en gång. Folk minns dem.|Срабатывают один раз. А помнят их долго.',
          ) +
          '</p>'
        : '') +
      (s.story && !s.challenge
        ? '<p class="lesson"><b>' + situationName(s.c) + '.</b> ' + situationTip(s.c) + '</p>'
        : '') +
      ((winner || left) && [1, 2].includes(game.mode) && !playback
        ? '<p class="progress">' + progressText() + '</p>'
        : '') +
      '' +
      (winner
        ? '<div class="flex line"><b>' +
          side(0) +
          ' ' +
          summary.share[0] +
          '% · ' +
          money(summary.gain[0]) +
          '</b><b>' +
          side(1) +
          ' ' +
          summary.share[1] +
          '% · ' +
          money(summary.gain[1]) +
          '</b></div><div class="split"><div style="width:' +
          summary.share[0] +
          '%"></div></div><p>' +
          t('Won together|Vunnet ihop|Выгода на двоих') +
          ' ' +
          money(summary.total) +
          ' · ' +
          money(cash(s)) +
          ' / ' +
          yr() +
          ' · ' +
          contractName(s.term) +
          '</p>'
        : left
          ? ''
          : '<p>' +
            t(
              'No deal means zero points for both.|Ingen affär ger noll poäng till båda.|Без сделки у обоих ноль очков.',
            ) +
            '</p>') +
      ribbons(achievements(s)) +
      '<div class="actions flex">' +
      scoreButton(record()) +
      btn('leader', ranking(), 'gold') +
      '</div><div class="actions flex">' +
      btn('quick', I('play', 16) + t('Play again|Spela igen|Сыграть ещё'), 'primary') +
      btn(
        'watch',
        I('history') + t('Watch it again|Se matchen igen|Посмотреть ещё раз'),
        'secondary',
      ) +
      '</div><details class="numbers"><summary>' +
      t('See everyone’s secrets|Se allas hemligheter|Раскрыть все секреты') +
      '</summary><div class="ends">' +
      reveal +
      '</div><p>' +
      t('Cards played|Spelade kort|Сыграно карт') +
      ' · ' +
      side(0) +
      ' ' +
      s.count[0] +
      ' / ' +
      side(1) +
      ' ' +
      s.count[1] +
      '</p></details>' +
      (log.length
        ? '<p>' +
          t('Jump to a big moment|Hoppa till ett viktigt ögonblick|Перейти к важному моменту') +
          '</p>'
        : '') +
      '<div class="actions flex">' +
      log
        .slice(-4)
        .map((k) =>
          btn(
            'seek',
            I('play', 12) + (k + 1) + ' · ' + nameDeal(s.log[k].i, s.log[k].id),
            'secondary',
            num(k),
          ),
        )
        .join('') +
      '</div><div class="actions flex">' +
      btn('setup', t('Change the game|Ändra spelet|Другая партия'), 'gold') +
      '</div></div>'
    );
  }
  function story(s) {
    const replay = !!playback;
    const pos = replay ? playback.pos : s.log.length - 1;
    const e = s.log[pos];
    const liveAI = !replay && game.model && !s.over;
    if (replay && pos >= s.log.length && record().publicView) {
      return publicEnd(record());
    }
    if (replay && pos >= s.log.length) {
      return (
        '<div class="actions flex">' +
        btn('exitWatch', t('Back to game|Till spelet|Вернуться в игру'), 'secondary') +
        btn('fromStart', t('Replay|Repris|Повтор'), 'primary') +
        '</div>' +
        (s.over ? recap(s) : '')
      );
    }
    const controls =
      '<div class="transport flex line"><b>' +
      (replay
        ? t('Replay|Repris|Повтор')
        : game.model
          ? modelLabel(game.model)
          : t('Computer against computer|Dator mot dator|Компьютер против компьютера')) +
      '</b><div class="flex">' +
      (replay
        ? btn(
            'prev',
            '◀',
            '',
            'aria-label="' + t('Back|Tillbaka|Назад') + '" ' + (!pos ? 'disabled' : ''),
          )
        : '') +
      btn('pause', paused ? t('Play|Spela|Пуск') : t('Pause|Paus|Пауза'), 'secondary') +
      btn(
        'next',
        '▶',
        '',
        'aria-label="' + t('Next|Nästa|Дальше') + '" ' + (thinking ? 'disabled' : ''),
      ) +
      btn('speed', speed + '×') +
      '</div>' +
      (replay
        ? btn('exitWatch', t('Exit|Stäng|Выйти'), 'gold')
        : liveAI
          ? btn('disconnect', t('Disconnect|Koppla från|Отключить'), 'gold')
          : btn('setup', modes(), 'gold')) +
      '</div>';
    const retry =
      replay && e && s.over && s.openingHands
        ? '<div class="actions flex">' +
          btn(
            'retryMove',
            I('restart', 16) +
              t('Replay from this turn|Spela från detta drag|Переиграть с этого хода'),
            'secondary',
            num(pos),
          ) +
          '</div>'
        : '';
    const play = e
      ? '<div class="stage step1 story" key="' +
        pos +
        '"><div class="actor land">' +
        art(e.i, 5) +
        '<h2>' +
        roleName(e.i) +
        '</h2>' +
        side(e.i) +
        '</div><div class="focus"><div class="kicker">' +
        (pos + 1) +
        ' · ' +
        (e.rx >= 0 ? responseNames()[e.rx] + ' + ' : '') +
        nameDeal(e.i, e.id) +
        '</div><blockquote>“' +
        message(s, e, s.log[pos - 1]) +
        '”</blockquote><div class="explain">' +
        explainEvent(s, pos) +
        '</div></div><div class="card">' +
        cardArt(e.i, e.id, Math.min(e.kind, 4)) +
        '<div class="paper"><strong>' +
        nameDeal(e.i, e.id) +
        '</strong><span>' +
        money(cash(s, e.after.rate)) +
        '</span></div></div></div>'
      : speaker(s, 0);
    const warn =
      liveAI && (apiError || !sessionKey)
        ? '<div class="warning">' +
          (apiError ||
            t('Reconnect to continue.|Anslut för att fortsätta.|Подключитесь для продолжения.')) +
          ' ' +
          btn('resumeKey', t('Connect|Anslut|Подключить'), 'gold') +
          '</div>'
        : '';
    return (
      controls +
      warn +
      play +
      (replay && e ? studyStrip(s, pos) : '') +
      retry +
      (thinking ? '<div class="waitingMove">' + modelLabel(game.model) + ' …</div>' : '')
    );
  }
  function historyDeal(s) {
    const transcript = s.log
      .map((e, k) => {
        const change =
          e.kind === 3
            ? '<small>' +
              money(cash(s, e.before.rate)) +
              ' → ' +
              money(cash(s, e.after.rate)) +
              ' · ' +
              contractName(e.after.term) +
              '</small>'
            : '';
        const event = e.event ? '<div class="caseEvent">' + eventText(e.event) + '</div>' : '';
        return (
          '<article class="chatLine seat' +
          e.i +
          '"><div>' +
          art(e.i, 5) +
          '</div><div><header><b>' +
          roleName(e.i) +
          '</b><small>' +
          (k + 1) +
          ' · ' +
          nameDeal(e.i, e.id) +
          '</small>' +
          btn('seek', I('play', 13) + t('Watch|Visa|Смотреть'), 'gold', num(k)) +
          '</header><p>' +
          message(s, e, s.log[k - 1]) +
          '</p>' +
          change +
          '</div></article>' +
          event
        );
      })
      .join('');
    box(
      t('Our chat|Samtalet|Разговор'),
      '<h3>' +
        scenarios(s.c) +
        '</h3>' +
        openingScene(s.c, cap(s)) +
        '<div class="chatLog">' +
        transcript +
        '</div>',
    );
  }
  const reduced = () =>
    typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  function motion(el, frames, duration = 360, delay = 0) {
    if (!reduced() && el?.animate) {
      return el.animate(frames, {
        duration,
        delay,
        fill: 'backwards',
        easing: 'cubic-bezier(.2,.8,.25,1)',
      });
    }
  }
  function lift(el) {
    motion(el, [
      { translate: '0 10px', scale: 0.95 },
      { translate: '0 -5px', scale: 1.02 },
      { translate: '0', scale: 1 },
    ]);
  }
  function sendCard() {
    const card = $('.spread .chosen');
    const to = $('.exchange');
    if (!card || !to || reduced()) {
      return;
    }
    const b = card.getBoundingClientRect();
    const a = to.getBoundingClientRect();
    const ghost = card.cloneNode(true);
    ghost.inert = true;
    ghost.setAttribute('aria-hidden', 'true');
    ghost.classList.remove('chosen');
    Object.assign(ghost.style, {
      position: 'fixed',
      width: b.width + 'px',
      height: b.height + 'px',
      left: b.left + 'px',
      top: b.top + 'px',
      zIndex: 90,
      pointerEvents: 'none',
    });
    document.body.append(ghost);
    const x = a.left + a.width / 2 - b.left - b.width / 2;
    const y = a.top + a.height / 2 - b.top - b.height / 2;
    const anim = motion(
      ghost,
      [
        { transform: 'none' },
        { transform: 'translate(' + x + 'px,' + y + 'px) rotate(9deg) scale(.23)', opacity: 0 },
      ],
      510,
    );
    if (anim) {
      anim.onfinish = anim.oncancel = () => ghost.remove();
    } else {
      ghost.remove();
    }
  }
  let lastFrame = '';
  function renderDeal() {
    const oldScroll = $('.piles')?.scrollLeft || 0;
    const s = original();
    const i = viewer(s);
    const obs = playback || game.mode === 3;
    if (!obs && !s.over && s.turn === i && !curtain && (game.mode !== 1 || game.joined)) {
      $('.switch').innerHTML =
        btn('board', I('board') + t('Game board|Spelbord|Игровой стол'), '', pressed(!map)) +
        btn('map', I('map') + t('What if?|Tänk om?|А что, если?'), '', pressed(map));
    } else {
      $('.switch').innerHTML =
        btn('board', I('board') + t('Game board|Spelbord|Игровой стол'), '', pressed(!academy)) +
        btn('academy', I('cards') + academyTitle(), '', pressed(academy));
    }
    let body = '';
    if (playback) {
      body = story(s);
    } else if (s.over) {
      body = (game.mode === 3 ? speaker(s) : '') + recap(s);
    } else if (game.mode === 1 && !game.joined) {
      body = lobby();
    } else if (curtain) {
      body =
        '<div class="handoff">' +
        art(i, 5) +
        '<h1>' +
        side(i) +
        ' · ' +
        roleName(i) +
        '</h1><p>' +
        t(
          'Pass the screen over. Your cards are hidden.|Lämna över skärmen. Dina kort är dolda.|Передайте экран. Ваши карты скрыты.',
        ) +
        '</p>' +
        btn('uncover', t('Show my cards|Visa mina kort|Показать мои карты'), 'primary') +
        '</div>';
    } else if (game.mode === 3) {
      body = story(s);
    } else if (map && s.turn === i) {
      body = mapDeal(s, i);
    } else {
      body = boardDeal(s, i);
    }
    app.innerHTML =
      (playback ? titleFilm(record()) : titleDeal(s, i)) +
      (netError ? '<p role="alert">' + netError + '</p>' : '') +
      (storeError
        ? '<p role="alert">' +
          t('Replay could not be saved.|Kunde inte spara reprisen.|Не удалось сохранить повтор.') +
          '</p>'
        : '') +
      body;
    if ($('.piles')) {
      $('.piles').scrollLeft = oldScroll;
    }
    if ($('.treeStage')) {
      drawTree(s, i);
    }
    const chosen = $('.spread .chosen');
    if (chosen && chosen.parentNode.scrollWidth > chosen.parentNode.clientWidth + 20) {
      chosen.parentNode.scrollLeft =
        chosen.offsetLeft + (chosen.offsetWidth - chosen.parentNode.clientWidth) / 2;
    }
    const rail = $('.filmRail');
    const step = $('.filmStep[aria-pressed=true]');
    if (rail && step) {
      rail.scrollLeft =
        step.offsetLeft - rail.offsetLeft - (rail.clientWidth - step.clientWidth) / 2;
    }
    const frame =
      game.id +
      ':' +
      s.log.length +
      ':' +
      (obs ? 'film' : curtain ? 'hidden' : map ? 'map' : 'turn');
    if (lastFrame !== frame) {
      lastFrame = frame;
      motion(
        $('.exchange'),
        [
          { opacity: 0, translate: (s.turn ? '-24px' : '24px') + ' 0' },
          { opacity: 1, translate: '0' },
        ],
        450,
      );
      motion(
        $('.spread'),
        [
          { opacity: 0, translate: '0 25px' },
          { opacity: 1, translate: '0' },
        ],
        420,
        110,
      );
      lift($('.summary'));
      if (!reduced()) {
        document.querySelectorAll('.rx,.stepTile').forEach((el, k) =>
          motion(
            el,
            [
              { opacity: 0, translate: '0 12px' },
              { opacity: 1, translate: '0' },
            ],
            300,
            75 * k,
          ),
        );
      }
      $('#announce').textContent = $('.exchange')?.innerText || '';
    }
    dealTimer();
  }
  function dealTimer() {
    clearTimeout(timer);
    if (
      atMenu() ||
      waitingForBrief() ||
      academy ||
      modal.open ||
      document.hidden ||
      paused ||
      thinking
    ) {
      return;
    }
    if (playback) {
      if (playback.pos < original().log.length) {
        timer = setTimeout(advanceDeal, 5200 / speed);
      }
      return;
    }
    const s = game.s;
    if (s.over) {
      return;
    }
    if (game.mode === 3 && (!game.model || (sessionKey && !apiError))) {
      timer = setTimeout(advanceDeal, (s.log.length ? 6200 : 900) / speed);
    }
    if (game.mode === 2 && s.turn !== game.seat) {
      timer = setTimeout(advanceDeal, 3000);
    }
  }
  function advanceDeal() {
    if (playback) {
      playback.pos++;
      draw();
      return;
    }
    if (game.model) {
      runOpenAI();
      return;
    }
    submitDeal(aiMove(game.s));
  }
  function submitDeal(action) {
    if (busy || playback || game.s.over) {
      return;
    }
    if (game.mode === 1) {
      online('move', action);
      return;
    }
    const wasPaused = paused;
    game.s = moveDeal(game.s, action);
    resetTurn();
    paused = wasPaused;
    if (game.mode === 0 && !game.s.over) {
      curtain = true;
    }
    if (game.s.over) {
      disconnect();
    }
    save();
    draw();
    window.scrollTo(0, 0);
  }
  function handleDeal(a, n, id) {
    const s = original();
    const i = viewer(s);
    switch (a) {
      case 'brief':
        if (playback || curtain || game.mode === 3) {
          box(scenarios(s.c), openingScene(s.c, cap(s)));
        } else {
          dealBrief(s, i);
        }
        break;
      case 'rules':
        ruleBook();
        break;
      case 'retryMove': {
        const fresh = practiceAt(s, n);
        disconnect();
        clearTimeout(waitTimer);
        save();
        enterGame();
        game = { ...empty(), s: fresh, practice: true };
        playback = null;
        resetTurn();
        save();
        draw();
        window.scrollTo(0, 0);
        break;
      }
      case 'intel':
        box(intelName(), evidence(s, i));
        break;
      case 'uncover':
        curtain = false;
        draw();
        break;
      case 'needReply': {
        const area = $('#responses');
        area?.scrollIntoView?.({ block: 'center', behavior: reduced() ? 'instant' : 'smooth' });
        area?.querySelector?.('button')?.focus({ preventScroll: true });
        motion(area, [{ backgroundColor: '#edc68145' }, { backgroundColor: 'transparent' }], 700);
        break;
      }
      case 'rx':
        answer = n;
        draw();
        $('.rx[aria-pressed=true]')?.focus?.({ preventScroll: true });
        lift($('.rx[aria-pressed=true]'));
        lift($('[data-act=commit]'));
        break;
      case 'suit':
        group = n;
        choiceId = -1;
        draw();
        $('.spread')?.classList.add('dealing');
        $('.pile[aria-pressed=true]')?.focus({ preventScroll: true });
        break;
      case 'intent':
        choiceId = n;
        draw();
        $('.chosen')?.focus({ preventScroll: true });
        lift($('.spread .chosen'));
        break;
      case 'walk':
        box(
          nameDeal(i, 80),
          '<p>' +
            (s.story && stories[s.c][0] === LEAVE
              ? t(
                  'Leave as friends? It’s the right move only if no price works for both of you. If one does, you both get zero.|Skiljas som vänner? Det är rätt bara om inget pris passar er båda. Om det finns ett får båda noll.|Расстаться друзьями? Это верно, только если ни одна цена не подходит обоим. Если подходит, у обоих ноль.',
                )
              : t(
                  'End this game with zero points for both sides?|Avsluta med noll poäng för båda?|Завершить игру с нулём очков для обеих сторон?',
                )) +
            '</p>' +
            btn('quit', nameDeal(i, 80), 'primary'),
        );
        break;
      case 'quit':
      case 'sign':
      case 'commit':
      case 'listen':
        if (['commit', 'listen'].includes(a) && s.log.length && answer < 0) {
          handleDeal('needReply');
          break;
        }
        if (a === 'commit' && !busy) {
          sendCard();
        }
        submitDeal({
          rx: answer,
          id: a === 'quit' ? 80 : a === 'listen' ? 60 : a === 'sign' ? 70 : choiceId,
          rate,
          term,
        });
        break;
      case 'room':
        box(modeName(1), '<p>' + game.code + '</p>');
        break;
      case 'history':
        historyDeal(s);
        break;
      case 'seek':
        watch(record(), n);
        paused = true;
        draw();
        break;
      case 'prev':
      case 'next':
        paused = true;
        if (a === 'prev') {
          playback.pos--;
          draw();
        } else {
          advanceDeal();
        }
        break;
      case 'pause':
        paused = !paused;
        draw();
        break;
      case 'node': {
        // Tap a card to follow that branch. The first tap is the player's own guess, so scores appear only after it.
        const [level, at] = [Math.floor(n / 10), n % 10];
        const p = planning;
        const top = scrollY;
        if (level === 0 && !p.guess) {
          p.guess = p.tree ? p.tree[at].k : planPiles(visible(s, i), i)[at];
        }
        p.path = p.path.slice(0, level).concat(at);
        p.focus = level;
        followBest(p);
        draw();
        window.scrollTo(0, top);
        $('[data-act=node][data-n="' + n + '"]')?.focus?.({ preventScroll: true });
        break;
      }
      case 'bestLine': {
        const top = scrollY;
        planning.path = [];
        planning.focus = 0;
        followBest(planning);
        draw();
        window.scrollTo(0, top);
        break;
      }
      case 'resumeKey':
        modelBox(true);
        break;
      case 'disconnect':
        disconnect();
        paused = true;
        draw();
        break;
      case 'forecastHelp':
        explainMap();
        break;
      case 'testMove':
        map = true;
        draw();
        window.scrollTo(0, 0);
        break;
      case 'newPlan':
        usePlan(s, i);
        break;
      case 'planRx': {
        const top = scrollY;
        answer = n;
        draw();
        window.scrollTo(0, top);
        $('[data-act=planRx][data-n="' + n + '"]')?.focus?.({ preventScroll: true });
        break;
      }
      default:
        return false;
    }
    return true;
  }
  const mapName = () => t('What if?|Tänk om?|А что, если?');
  // Proof, price, trust and calm. All four must be fine before anyone can sign.
  const lightNames = () =>
    list('Proof;Price;Trust;Calm|Bevis;Pris;Förtroende;Lugn|Факты;Цена;Доверие;Спокойствие');
  const lightState = (v) =>
    list(
      'missing;fine;in trouble;close to the limit|saknas;bra;i fara;nära gränsen|нет;всё хорошо;беда;близко к пределу',
    )[v];
  const lightIcon = (k) =>
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    [
      'M4 12l5 5L20 6',
      'M12 3v18M16 7q-2-2-5-1.5t-3 3 3 3.200 4 1.300 1.500 3.700-4 2.300-5-1.800',
      'M12 20C3 13 4 5 8.500 5 11 5 12 8 12 8s1-3 3.500-3C20 5 21 13 12 20Z',
      'M12 3l8 3v6q0 6-8 9-8-3-8-9V6Z',
    ][k] +
    '"/></svg>';
  const lamps = (v) =>
    '<span class="lamps">' +
    v.map((x, k) => '<i class="lamp l' + x + '">' + lightIcon(k) + '</i>').join('') +
    '<span class="sr">' +
    v.map((x, k) => lightNames()[k] + ': ' + lightState(x)).join(', ') +
    '</span></span>';
  const lightRow = (s, named) =>
    '<div class="lightRow">' +
    lights(visible(s, viewer(s)))
      .map(
        (x, k) =>
          '<span class="lightItem" title="' +
          lightNames()[k] +
          ': ' +
          lightState(x) +
          '"><i class="lamp l' +
          x +
          '">' +
          lightIcon(k) +
          '</i>' +
          (named ? lightNames()[k] : '') +
          '<span class="sr">: ' +
          lightState(x) +
          '</span></span>',
      )
      .join('') +
    '</div>';
  function explainMap() {
    const me = viewer(game.s) || 0;
    const they = me ? 'Alex' : 'Maya';
    const ru = me ? 'Алекс' : 'Майя';
    const rules = [
      [
        t('Think like a chess player|Tänk som en schackspelare|Думайте как шахматист'),
        t(
          '“If I say this, ' +
            they +
            ' says that, and then I say…” The tree shows your next three turns and ' +
            they +
            '’s most likely answers in between.|”Om jag säger det här, säger ' +
            they +
            ' det där, och sen säger jag…” Trädet visar dina tre nästa drag och de troligaste svaren däremellan.|«Если я скажу это, ' +
            ru +
            ' ответит то, и тогда я скажу…» Дерево показывает три ваших хода и самые вероятные ответы между ними.',
        ),
      ],
      [
        t('1 · Pick what you’d say|1 · Välj vad du skulle säga|1 · Выберите, что сказать'),
        t(
          'Trust your gut first. The scores show up after your pick.|Lita på magkänslan först. Poängen syns när du har valt.|Сначала доверьтесь чутью. Очки появятся после выбора.',
        ),
      ],
      [
        t('2 · Read the scores|2 · Läs poängen|2 · Посмотрите на очки'),
        t(
          'The number is how many points out of 100 you can expect that way. Green is great, yellow is okay, red is a trap.|Siffran visar hur många poäng av 100 du kan vänta dig den vägen. Grönt är toppen, gult är okej, rött är en fälla.|Число — сколько очков из 100 можно ждать на этом пути. Зелёный — отлично, жёлтый — нормально, красный — ловушка.',
        ),
      ],
      [
        t('3 · Follow a branch|3 · Följ en gren|3 · Идите по ветке'),
        t(
          'Tap any card to see what comes next. The % on ' +
            they +
            '’s cards tells you how likely that answer is.|Tryck på ett kort för att se vad som händer sen. Procenten på ' +
            they +
            (me ? '' : 's') +
            ' kort visar hur troligt svaret är.|Нажмите на любую карту и увидите, что будет дальше. Процент на картах собеседника — вероятность такого ответа.',
        ),
      ],
      [t('The four lights|De fyra lamporna|Четыре огонька'), lights4()],
      [
        t('Is it always right?|Stämmer det alltid?|Это всегда верно?'),
        t(
          'No. The game tries hundreds of possible talks and guesses the cards you can’t see. The real ' +
            they +
            ' can still surprise you.|Nej. Spelet provar hundratals möjliga samtal och gissar korten du inte ser. Den riktiga ' +
            they +
            ' kan ändå överraska dig.|Нет. Игра проверяет сотни возможных разговоров и угадывает карты, которых вы не видите. В настоящей игре вас всё равно могут удивить.',
        ),
      ],
    ];
    box(
      mapName(),
      '<div class="mapRules">' +
        rules.map(([a, b]) => '<h3>' + a + '</h3><p>' + b + '</p>').join('') +
        btn('dismiss', t('Try it|Prova|Попробовать'), 'primary') +
        '</div>',
    );
  }
  const lights4 = () =>
    lamps([1, 1, 1, 1]) +
    ' ' +
    t(
      'A deal needs all four: proof, a price that fits, trust and calm. Dark is missing, yellow is close to the limit, red breaks the deal if nobody fixes it.|En affär behöver alla fyra: bevis, ett pris som passar, förtroende och lugn. Mörk saknas, gul är nära gränsen, röd spräcker affären om ingen fixar det.|Для сделки нужны все четыре: факты, подходящая цена, доверие и спокойствие. Тёмный — чего-то не хватает, жёлтый — близко к пределу, красный сорвёт сделку, если ничего не сделать.',
    );
  // What the planning screen is showing: the player's first guess, the scored tree and the open branch.
  let planning = null;
  let planRun = 0;
  const planKey = (s, i) => [game.id, s.log.length, i, answer, rate, term].join('|');
  const topOf = (a) => a.reduce((b, x, k) => (x.v > a[b].v ? k : b), 0);
  function followBest(p) {
    if (!p.tree) {
      return;
    }
    if (p.path[0] == null) {
      p.path[0] = topOf(p.tree);
    }
    let kids = p.tree;
    for (let k = 0; k < 5; k++) {
      if (!kids?.length) {
        p.path.length = k;
        break;
      }
      if (!(p.path[k] < kids.length)) {
        p.path[k] = k % 2 ? 0 : topOf(kids);
      }
      kids = kids[p.path[k]].kids;
    }
  }
  function planLevels(p) {
    const out = [];
    let kids = p.tree;
    for (let k = 0; k < 5 && kids?.length; k++) {
      out.push(kids);
      if (p.path[k] == null) {
        break;
      }
      kids = kids[p.path[k]].kids;
    }
    return out;
  }
  // Works in short slices so taps and scrolling stay smooth.
  function growTree(s, i, p) {
    const run = ++planRun;
    const job = planTree(visible(s, i), i, {
      id: choiceId,
      rx: s.log.length ? answer : -1,
      rate,
      term,
    });
    const slice = () => {
      if (run !== planRun || planning !== p) {
        return;
      }
      const until = Date.now() + 14;
      while (Date.now() < until) {
        const x = job.next();
        if (x.done) {
          p.tree = x.value;
          if (p.guess != null) {
            const at = p.tree.findIndex((o) => o.k === p.guess);
            p.path = [at < 0 ? topOf(p.tree) : at];
            p.focus = 0;
            followBest(p);
          }
          if (map && game.s === s) {
            draw();
          }
          return;
        }
      }
      setTimeout(slice, 0);
    };
    setTimeout(slice, 30);
  }
  const planLabel = (i, k) =>
    k === SIGN
      ? t('Say yes|Säg ja|Согласие')
      : k === 5
        ? t('Luck card|Turkort|Удача')
        : k === 6
          ? nameDeal(i, 60)
          : k === 8
            ? nameDeal(i, 80)
            : suit(i, k);
  const grade = (v) => (v >= 78 ? 'good' : v >= 60 ? 'fair' : 'poor');
  function mapDeal(s, i) {
    try {
      localStorage.setItem('parley-planned', '1');
    } catch {}
    const key = planKey(s, i);
    const clean = visible(s, i);
    if (planning?.key !== key) {
      planning = {
        key,
        guess:
          planning?.key.split('|').slice(0, 3).join() === key.split('|').slice(0, 3).join()
            ? planning.guess
            : null,
        tree: null,
        path: [],
        focus: 0,
      };
    }
    const p = planning;
    const they = roleName(1 - i).split(' ')[0];
    const prev = s.log.at(-1);
    const mine = s.secret[i];
    const theirs = clean.secret[i].facts?.[0];
    const noFit =
      mine.intel.includes(0) &&
      theirs != null &&
      !canAgree(...(i ? [theirs, mine.money] : [mine.money, theirs]));
    const reply =
      prev && !clean.canAccept
        ? '<div class="planReply"><b>' +
          t('Your reply|Ditt svar|Ваш ответ') +
          '</b>' +
          responseNames()
            .map((n, k) => btn('planRx', n, 'option', num(k) + ' ' + pressed(answer === k)))
            .join('') +
          '</div>'
        : '';
    const opening = p.tree && p.guess != null ? p.tree[p.path[0]]?.k : p.guess;
    const terms =
      opening === 3
        ? '<div class="terms flex">' +
          planPickerX(
            'rate',
            [100, 95, 90, 85, 80].map((x) => [x, money(cash(s, x))]),
            rate,
            t('Price per year|Pris per år|Цена за год'),
          ) +
          planPickerX(
            'term',
            [0, 1].map((x) => [x, contractName(x)]),
            term,
            termsLabel(),
          ) +
          '</div>'
        : '';
    return (
      '<section class="planpane forecast"><div class="planhead flex line"><h2>' +
      t('Plan your next moves|Planera dina nästa drag|Спланируйте следующие ходы') +
      '</h2>' +
      btn(
        'forecastHelp',
        I('help', 16) + t('How does this work?|Hur funkar det här?|Как это работает?'),
        'gold',
      ) +
      '</div>' +
      '<p class="planSaid">' +
      they +
      ': <q>' +
      (prev ? message(s, prev, s.log.at(-2)) : openLine(s.c)) +
      '</q></p>' +
      (noFit
        ? '<div class="planVerdict"><strong>' +
          t(
            'You know enough. No price fits both of you, so walking away is the smart move.|Du vet tillräckligt. Inget pris passar er båda, så det smarta är att gå.|Вы знаете достаточно. Ни одна цена не подходит обоим, так что разумнее уйти.',
          ) +
          '</strong></div>'
        : '') +
      reply +
      '<div class="treeStage" data-ready="' +
      !!p.tree +
      '"></div><div class="planVerdict" role="status">' +
      planWords(s, i) +
      '</div>' +
      terms +
      '<div class="planEnd"><div>' +
      lights4() +
      '</div><div class="planGo">' +
      (p.guess != null && p.tree
        ? btn(
            'bestLine',
            I('star', 15) + t('Show the best line|Visa bästa vägen|Показать лучший путь'),
            'secondary',
          )
        : '') +
      btn(
        'newPlan',
        opening === SIGN
          ? t('Go and sign|Gå och skriv på|К подписанию')
          : t('Use this card|Ta det här kortet|Взять эту карту'),
        'primary',
        p.guess == null ? 'disabled' : '',
      ) +
      '</div></div></section>'
    );
  }
  function planWords(s, i) {
    const p = planning;
    const they = roleName(1 - i).split(' ')[0];
    if (p.guess == null) {
      return (
        '<strong>' +
        t('What would you say?|Vad skulle du säga?|Что бы вы сказали?') +
        '</strong> ' +
        t(
          'Pick a card. Then you’ll see how each choice could end.|Välj ett kort. Sedan ser du hur varje val kan sluta.|Выберите карту. Потом увидите, чем может кончиться каждый выбор.',
        )
      );
    }
    if (!p.tree) {
      return '<strong>' + t('Playing it out…|Spelar igenom…|Проигрываем варианты…') + '</strong>';
    }
    const levels = planLevels(p);
    const k = Math.min(p.focus, levels.length - 1);
    const a = levels[k];
    const n = a[p.path[k]];
    const best = a[topOf(a)];
    const who = (i + k) % 2;
    const r = k ? 90 : rate;
    const line =
      n.id === 60 || n.id >= 70 || n.id < 60
        ? lineDeal(
            s,
            who,
            n.id,
            which(n.id) === 3 && k ? (who ? 90 : 95) : r,
            which(n.id) === 3 ? (k ? s.secret[i].priority : term) : s.term,
          )
        : '';
    const turn =
      '<b>' +
      t('Turn|Drag|Ход') +
      ' ' +
      (k + 1) +
      ' · ' +
      (k % 2 ? they : t('You|Du|Вы')) +
      '.</b> “' +
      line +
      '” ';
    if (k % 2) {
      return (
        turn +
        t(
          'That’s the answer about ' +
            Math.round(100 * n.share) +
            ' times in 100. Play well from here and you can expect ' +
            n.v +
            ' points.|Så svarar ' +
            they +
            ' ungefär ' +
            Math.round(100 * n.share) +
            ' gånger av 100. Spelar du bra härifrån kan du vänta dig ' +
            n.v +
            ' poäng.|Так отвечают примерно ' +
            Math.round(100 * n.share) +
            ' раз из 100. Если дальше играть хорошо, можно ждать ' +
            n.v +
            ' очков.',
        )
      );
    }
    return (
      turn +
      (n.v >= best.v - 2
        ? '<strong>' +
          t(
            'Great choice: about ' +
              n.v +
              ' points.|Bra val: ungefär ' +
              n.v +
              ' poäng.|Отличный выбор: около ' +
              n.v +
              ' очков.',
          ) +
          '</strong>'
        : t(
            'About ' +
              n.v +
              ' points. <strong>' +
              planLabel(who, best.k) +
              '</strong> gets you ' +
              best.v +
              '.|Ungefär ' +
              n.v +
              ' poäng. <strong>' +
              planLabel(who, best.k) +
              '</strong> ger ' +
              best.v +
              '.|Около ' +
              n.v +
              ' очков. <strong>' +
              planLabel(who, best.k) +
              '</strong> даст ' +
              best.v +
              '.',
          )) +
      (n.lights.includes(2)
        ? ' ' +
          t(
            'Watch out, a light turns red here.|Se upp, en lampa blir röd här.|Осторожно, здесь загорается красный огонёк.',
          )
        : '')
    );
  }
  // Draws the open branch. Wide screens read left to right, phones top to bottom.
  function drawTree(s, i) {
    const stage = $('.treeStage');
    const p = planning;
    if (!stage || !p) {
      return;
    }
    if (!p.tree && p.grown !== p.key) {
      p.grown = p.key;
      growTree(s, i, p);
    }
    const W = stage.clientWidth;
    const tall = W < 700;
    const first = p.tree || planPiles(visible(s, i), i).map((k) => ({ k }));
    const shown = p.guess != null && !!p.tree;
    const levels = shown ? planLevels(p) : [first];
    const rows = Math.max(...levels.map((a) => a.length));
    const they = roleName(1 - i).split(' ')[0];
    const bend = (x0, y0, x1, y1) =>
      tall
        ? 'M' +
          x0 +
          ' ' +
          y0 +
          'C' +
          x0 +
          ' ' +
          (y0 + y1) / 2 +
          ' ' +
          x1 +
          ' ' +
          (y0 + y1) / 2 +
          ' ' +
          x1 +
          ' ' +
          y1
        : 'M' +
          x0 +
          ' ' +
          y0 +
          'C' +
          (x0 + x1) / 2 +
          ' ' +
          y0 +
          ' ' +
          (x0 + x1) / 2 +
          ' ' +
          y1 +
          ' ' +
          x1 +
          ' ' +
          y1;
    const cw = Math.min(172, (W - 4 * 30) / 5);
    const gap = (W - 5 * cw) / 4;
    const rh = 62;
    // Phones spread a wide choice over even rows, so every name stays readable.
    const per = (a) =>
      Math.ceil(a.length / Math.ceil(a.length / Math.max(3, Math.floor((W + 5) / 75))));
    const size = (a) => Math.min(104, (W - 5 * (per(a) - 1)) / per(a));
    const inRow = (a, k) => Math.min(per(a), a.length - Math.floor(k / per(a)) * per(a));
    const left = (a, k) =>
      (W - inRow(a, k) * size(a) - 5 * (inRow(a, k) - 1)) / 2 + (k % per(a)) * (size(a) + 5);
    const row = (a, k) => Math.floor(k / per(a)) * 104;
    const tops = [0];
    levels.forEach((a, k) => tops.push(tops[k] + 142 + row(a, a.length - 1)));
    const H = tall ? tops[levels.length] : rows * rh + 34;
    const mid = (H + 30) / 2;
    let lines = '';
    let nodes = '';
    levels.forEach((a, k) => {
      const who = (i + k) % 2;
      nodes +=
        '<div class="treeTurn" style="' +
        (tall ? 'left:0;top:' + tops[k] + 'px' : 'left:' + k * (cw + gap) + 'px;top:0') +
        '">' +
        (k + 1) +
        ' · ' +
        (k % 2 ? they + ' ' + t('answers|svarar|отвечает') : t('You say|Du säger|Вы говорите')) +
        '</div>';
      a.forEach((n, m) => {
        const on = shown ? p.path[k] === m : p.guess === n.k;
        const x = tall ? left(a, m) : k * (cw + gap);
        const y = tall ? tops[k] + 23 + row(a, m) : mid + (m - (a.length - 1) / 2) * rh - 26;
        const w = tall ? size(a) : cw;
        if (k) {
          const b = levels[k - 1];
          const q = p.path[k - 1];
          const from = tall
            ? [left(b, q) + size(b) / 2, tops[k - 1] + 121 + row(b, q)]
            : [(k - 1) * (cw + gap) + cw, mid + (q - (b.length - 1) / 2) * rh];
          const to = tall ? [x + w / 2, y] : [x, y + 26];
          lines +=
            '<path d="' +
            bend(...from, ...to) +
            '" class="' +
            (on ? 'on' : '') +
            '" style="stroke-width:' +
            (k % 2 ? 1.5 + 6 * n.share : on ? 3.5 : 1.6) +
            '"/>';
        }
        const j = n.k === SIGN ? 4 : n.k;
        const score = shown
          ? '<em class="score ' + grade(n.v) + '">' + n.v + '</em>'
          : '<em class="score">?</em>';
        nodes += btn(
          'node',
          (j < 5 ? art(who, j) : art(who, 5)) +
            '<span class="treeText"><b>' +
            planLabel(who, n.k) +
            '</b>' +
            (k % 2
              ? '<small>' + Math.round(100 * n.share) + (lang === 1 ? ' %' : '%') + '</small>'
              : '') +
            (shown ? lamps(n.lights) : '') +
            '</span>' +
            score,
          'treeNode ' + (tall ? 'tall ' : '') + (on ? 'on' : ''),
          num(10 * k + m) +
            ' ' +
            pressed(on) +
            ' style="left:' +
            x +
            'px;top:' +
            y +
            'px;width:' +
            w +
            'px"',
        );
      });
    });
    stage.style.height = H + 'px';
    stage.innerHTML = '<svg class="treeLines" aria-hidden="true">' + lines + '</svg>' + nodes;
  }
  let treeWidth = 0;
  window.addEventListener('resize', () => {
    const w = $('.treeStage')?.clientWidth || 0;
    if (w && w !== treeWidth) {
      treeWidth = w;
      drawTree(game.s, viewer(game.s));
    }
  });
  function usePlan(s, i) {
    const p = planning;
    const k = p?.guess;
    if (k == null) {
      return;
    }
    const at = p.tree?.[p.path[0]];
    const pile = at ? at.k : k;
    if (pile !== SIGN) {
      group = pile;
      const hand = pile === 5 ? s.secret[i].bonus : s.secret[i].hand[pile];
      choiceId = hand.includes(at?.id)
        ? at.id
        : planMove(s, pile, { id: choiceId, rx: answer, rate, term }).id;
    }
    map = false;
    draw();
    window.scrollTo(0, 0);
    lift($(pile === SIGN ? '[data-act=sign]' : '.spread .chosen'));
  }
  document.addEventListener('change', (ev) => {
    const key = ev.target.dataset.dpick;
    const v = +ev.target.value;
    if (!key) {
      return;
    }
    if (key === 'rank') {
      rankMode = v;
      scoresPage();
      return;
    }
    if (key === 'term') {
      term = v;
    } else if (key === 'rate') {
      rate = v;
    }
    draw();
    $('[data-dpick="' + key + '"]')?.focus?.({ preventScroll: true });
  });
  function focusGuide(action, n) {
    const selector =
      'button[data-act="' + action + '"]' + (Number.isInteger(n) ? '[data-n="' + n + '"]' : '');
    const target = modal.querySelector?.(selector);
    target?.focus({ preventScroll: true });
    if (target && target.getBoundingClientRect().bottom > modal.getBoundingClientRect().bottom) {
      target.scrollIntoView({ block: 'nearest' });
    }
  }
  const lessons = createGuide({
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
    classicRules: rules,
    focusGuide,
  });
  function ruleBook() {
    const active = !atMenu() && !academy;
    lessons.open(
      active && !original().edition,
      active && original().edition && !playback && game.mode !== 3 ? viewer(original()) : 0,
    );
  }
  const modelLabel = (m) =>
    m === 'openrouter-free' ? t('Free AI|Gratis-AI|Бесплатный ИИ') : 'GPT-5.4 mini';
  function modelBox(resume = false) {
    const free = btn(
      'freeAI',
      I('star', 16) +
        t(
          'Free AI: sign in with OpenRouter|Gratis-AI: logga in med OpenRouter|Бесплатный ИИ: войти через OpenRouter',
        ),
      resume ? 'primary' : 'secondary',
      num(+resume),
    );
    const own =
      '<details><summary>' +
      t('I have an OpenAI key|Jag har en OpenAI-nyckel|У меня есть ключ OpenAI') +
      '</summary><p>' +
      t(
        'Each turn is one small call to GPT-5.4 mini, paid from your OpenAI account. At most |Varje drag är ett litet anrop till GPT-5.4 mini som dras från ditt OpenAI-konto. Högst |Каждый ход — небольшой запрос к GPT-5.4 mini за счёт вашего аккаунта OpenAI. Не больше ',
      ) +
      (resume ? 2 * cap(game.s) - game.s.log.length : 2 * tabLimit) +
      t(' turns.| drag.| ходов.') +
      '</p><input id="apiToken" type="password" maxlength="500" autocomplete="off" placeholder="sk-…" aria-label="' +
      t('OpenAI key|OpenAI-nyckel|Ключ OpenAI') +
      '">' +
      btn(
        'activate',
        resume
          ? t('Continue|Fortsätt|Продолжить')
          : t('Start with GPT-5.4 mini|Starta med GPT-5.4 mini|Начать с GPT-5.4 mini'),
        'secondary',
        num(+resume),
      ) +
      '</details>';
    box(
      modeName(3),
      (resume
        ? ''
        : '<p>' +
          t(
            'Two AIs, one deal. Who gives in first?|Två AI och en affär. Vem ger sig först?|Два ИИ, одна сделка. Кто уступит первым?',
          ) +
          '</p>' +
          btn(
            'demo',
            I('play', 16) +
              t('Watch now, no sign-in|Titta nu utan inloggning|Смотреть сразу, без входа'),
            'primary',
          )) +
        free +
        '<p>' +
        t(
          'OpenRouter is free to join and gives you about 50 free turns a day. The AI only sees the game, never your name.|OpenRouter är gratis och ger dig ungefär 50 gratis drag om dagen. AI:n ser bara spelet, aldrig ditt namn.|Регистрация в OpenRouter бесплатна, и каждый день доступно около 50 ходов. ИИ видит только игру, но не ваше имя.',
        ) +
        '</p><p id="keyerror" role="alert"></p>' +
        own,
    );
  }
  // OpenRouter sign-in (OAuth with PKCE). The secret half stays in this tab, and the key it
  // creates expires after a day and can never spend more than a dollar.
  const b64url = (bytes) =>
    btoa(String.fromCharCode(...new Uint8Array(bytes)))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replaceAll('=', '');
  async function freeAI(resume) {
    try {
      const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
      const state = crypto.randomUUID();
      const challenge = b64url(
        await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)),
      );
      if (resume) {
        save();
      }
      sessionStorage.setItem(
        'parley-signin',
        JSON.stringify({ verifier, state, resume, limit: tabLimit, c: tabCase }),
      );
      location.href =
        'https://openrouter.ai/auth?' +
        new URLSearchParams({
          callback_url: location.origin + location.pathname,
          code_challenge: challenge,
          code_challenge_method: 'S256',
          key_label: 'Parley',
          limit: '1',
          expiration: '1-day',
          state,
        });
    } catch {
      if ($('#keyerror')) {
        $('#keyerror').textContent = connectFailed();
      }
    }
  }
  const connectFailed = () =>
    t(
      'That didn’t work. Please try again.|Det gick inte. Försök igen.|Не получилось. Попробуйте ещё раз.',
    );
  async function finishSignIn() {
    const url = new URL(location.href);
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    let saved = null;
    try {
      saved = JSON.parse(sessionStorage.getItem('parley-signin') || 'null');
    } catch {}
    if (!saved) {
      return;
    }
    sessionStorage.removeItem('parley-signin');
    url.searchParams.delete('code');
    url.searchParams.delete('state');
    history.replaceState(null, '', url.pathname + url.search + url.hash);
    modern = true;
    tabMode = 3;
    tabLimit = limits.includes(saved.limit) ? saved.limit : 5;
    tabCase = deals[saved.c] ? saved.c : randomCase();
    const resume = !!saved.resume && hasMatch && game.model;
    if (resume) {
      enterGame();
      draw();
    }
    modelBox(resume);
    // Coming back without a code means the player changed their mind.
    if (!code) {
      return;
    }
    $('#keyerror').textContent = t('Connecting…|Ansluter…|Подключаемся…');
    try {
      if (state !== saved.state) {
        throw Error('state');
      }
      const res = await fetch('https://openrouter.ai/api/v1/auth/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          code_verifier: saved.verifier,
          code_challenge_method: 'S256',
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) {
        throw Error(res.status);
      }
      await connectModel((await res.json()).key, 'openrouter-free', resume);
    } catch {
      if ($('#keyerror')) {
        $('#keyerror').textContent = connectFailed();
      }
    }
  }
  async function modelRequest(a, data, match = game.id) {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ a, match, ...data }),
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) {
      throw Error(res.status);
    }
    return res.json();
  }
  function disconnect() {
    if (sessionKey) {
      modelRequest('close', {}).catch(() => {});
    }
    sessionKey = '';
    apiError = '';
    thinking = false;
  }
  async function connectModel(token, model, resume) {
    const id = resume ? game.id : crypto.randomUUID();
    const result = await modelRequest('open', { token }, id);
    if (!modal.open) {
      return;
    }
    if (!resume) {
      disconnect();
      save();
      if (academy) {
        visit(false);
      }
      start(3, 0, tabCase);
      game.id = id;
    }
    game.model = model;
    sessionKey = result.grant;
    apiError = '';
    paused = false;
    save();
    modal.close();
    draw();
  }
  async function activate(resume) {
    const el = $('#apiToken');
    const token = el.value.trim();
    const msg = $('#keyerror');
    if (!/^sk-[A-Za-z0-9_-]{12,500}$/.test(token) || token.startsWith('sk-or-')) {
      msg.textContent = t(
        'That doesn’t look like an OpenAI key. It starts with sk-.|Det ser inte ut som en OpenAI-nyckel. Den börjar med sk-.|Это не похоже на ключ OpenAI. Он начинается с sk-.',
      );
      return;
    }
    el.value = '';
    try {
      await connectModel(token, 'gpt-5.4-mini', resume);
    } catch {
      if (msg.isConnected) {
        msg.textContent = connectFailed();
      }
    }
  }
  async function runOpenAI() {
    if (!sessionKey || thinking || apiError || playback) {
      return;
    }
    const g = game;
    const s = g.s;
    const i = s.turn;
    const p = s.secret[i];
    const grant = sessionKey;
    const ids = catalog(p);
    if (s.log.at(-1)?.kind === 4 && !gates(s).length) {
      ids.push(70);
    }
    const info = [
      i,
      s.log.length,
      s.limit * 2 - s.log.length,
      p.money,
      s.risk[i],
      p.risk,
      s.trust[i],
      p.trust,
      p.priority,
      s.rate,
      s.term,
      +s.seen[2],
      +s.seen[3],
      s.log.at(-1)?.id ?? -1,
      ...visible(s, i).secret[i].facts.map((v) => v ?? -1),
    ];
    thinking = true;
    let helped = false;
    draw();
    try {
      const ask = () => modelRequest('move', { ids, info, c: s.c, grant });
      // A model sometimes answers with an illegal move. Ask once more, then let the computer choose.
      const move = await ask()
        .catch((e) => {
          if (e.message !== '502') {
            throw e;
          }
          return ask();
        })
        .catch((e) => {
          if (e.message !== '502') {
            throw e;
          }
          helped = true;
          return aiMove(s);
        });
      if (g !== game || sessionKey !== grant) {
        return;
      }
      thinking = false;
      if (playback) {
        paused = true;
        draw();
        return;
      }
      submitDeal(move);
      if (helped) {
        $('#announce').textContent = t(
          'The AI got tongue-tied, so the computer picked this move.|AI:n tappade tråden, så datorn valde det här draget.|ИИ запнулся, и этот ход выбрал компьютер.',
        );
      }
    } catch (e) {
      if (g !== game || sessionKey !== grant) {
        return;
      }
      thinking = false;
      paused = true;
      apiError =
        e.message === '429'
          ? game.model === 'openrouter-free'
            ? t(
                'Today’s free turns are used up, or the free AI is busy. Try again a little later.|Dagens gratisdrag är slut eller så är gratis-AI:n upptagen. Försök igen lite senare.|Бесплатные ходы на сегодня закончились, или ИИ сейчас занят. Попробуйте чуть позже.',
              )
            : t(
                'Your OpenAI account has hit its limit.|Ditt OpenAI-konto har nått sin gräns.|Ваш аккаунт OpenAI исчерпал лимит.',
              )
          : t(
              'The AI stopped answering. Connect again to continue.|AI:n slutade svara. Anslut igen för att fortsätta.|ИИ перестал отвечать. Подключитесь снова, чтобы продолжить.',
            );
      draw();
    }
  }

  let watchable = false;
  const returning = () => t('Back to leaderboard|Till topplistan|К рейтингу');
  const exampleName = () => t('Luma · Guided replay|Luma · Guidad repris|Luma · Учебный разбор');
  function guidedFilm() {
    // A playable teaching example, outside the rankings.
    let s = rescueDeal();
    const fixed = () => 0.77;
    s = moveDeal(s, { id: 50, rx: 2 }, fixed);
    s = moveDeal(s, aiMove(s, fixed), fixed);
    s = moveDeal(s, { id: s.secret[0].hand[4][0], rx: 1 }, fixed);
    s = moveDeal(s, { id: 70 }, fixed);
    const score = scoreDeal(s);
    const film = {
      edition: 3,
      c: s.c,
      limit: s.limit,
      turn: s.turn,
      log: s.log,
      signed: true,
      over: 'signed',
      rate: s.rate,
      term: s.term,
      count: s.count,
    };
    startStudy({
      mode: 2,
      publicView: true,
      sample: true,
      points: score.points,
      split: score.share[0],
      badges: achievements(s),
      s: film,
    });
  }
  function startStudy(r) {
    academy = false;
    history.replaceState(null, '', location.pathname);
    watch(r);
    window.scrollTo(0, 0);
  }
  async function publicWatch(id) {
    box(
      watchName(),
      '<p id="publicLoad">' + t('Loading replay…|Hämtar repris…|Загружаем повтор…') + '</p>',
    );
    const el = $('#publicLoad');
    try {
      const result = await scoreRequest({ a: 'watch', id });
      if (!el.isConnected || !modal.open) {
        return;
      }
      modal.close();
      startStudy(result.record);
    } catch {
      if (el.isConnected) {
        box(
          watchName(),
          '<p>' +
            t(
              'Replay unavailable. The player may have withdrawn it.|Reprisen är inte tillgänglig. Spelaren kan ha tagit bort den.|Повтор недоступен. Возможно, игрок его скрыл.',
            ) +
            '</p>' +
            btn('leader', returning(), 'primary'),
        );
      }
    }
  }
  function lessonFor(s, k) {
    const e = s.log[k];
    const z = e.i;
    if (e.id === 70) {
      return t(
        'Both sides cleared the price and risk checks. Signing now locks in the split without spending another card.|Pris och risk är godkända. Underskriften låser fördelningen utan att kosta ett kort.|Цена и риски устроили обе стороны. Подпись закрепляет раздел выгоды без расхода карты.',
      );
    }
    if (e.before.crisis[z] && !e.after.crisis[z]) {
      return t(
        'A last-chance move. Compare the other replies below and check how much risk each would have left.|Sista chansen. Jämför svaren nedan och se hur mycket risk som hade blivit kvar.|Последний шанс. Сравните, какой риск остался бы после других ответов.',
      );
    }
    if (e.event === 1 || e.event === 2 || e.event === 4) {
      return t(
        'A surprise changed the risk after the cards resolved. Pause and plan how to handle the next turn.|En händelse ändrade risken efter korten. Pausa och planera nästa drag.|После карт событие изменило риск. Сделайте паузу и продумайте следующий ход.',
      );
    }
    if (e.pressure) {
      return t(
        'The wording added pressure. Look at the other side’s trust before asking for a decision again.|Formuleringen ökade pressen. Kontrollera motpartens förtroende före nästa beslut.|Формулировка усилила давление. Перед новой просьбой о решении оцените доверие другой стороны.',
      );
    }
    if (e.kind === 3) {
      return (
        t(
          'The latest offer replaces the previous terms. Compare the price change with the change in delivery risk.|Det nya budet ersätter tidigare villkor. Jämför prisändringen med leveransrisken.|Новое предложение заменяет прошлые условия. Сравните изменение цены и риска внедрения.',
        ) +
        ' ' +
        money(cash(s, e.before.rate)) +
        ' → ' +
        money(cash(s, e.after.rate))
      );
    }
    if (e.kind === 4) {
      return t(
        'A closing request leaves the decision with the other party. They can accept or reopen the conversation.|Motparten kan nu skriva på eller fortsätta förhandla.|Ход передан другой стороне. Она может подписать договор или продолжить переговоры.',
      );
    }
    if (e.kind === 2) {
      return t(
        'This move puts evidence on the table. Watch how it changes the risk for each side.|Underlaget är på bordet. Se hur parternas risk ändras.|Появились доказательства. Сравните, как изменились риски обеих сторон.',
      );
    }
    if (e.id === 60) {
      return t(
        'Listening keeps a card in hand but uses a turn.|Lyssna sparar kort men kostar ett drag.|Слушание экономит карту, но расходует ход.',
      );
    }
    if (e.id >= 50) {
      return t(
        'This single-use card lowers risk on both sides without replacing a regular card.|Engångskortet sänker bådas risk utan att ersätta ett vanligt kort.|Одноразовый бонус снижает оба риска, не меняя обычную руку.',
      );
    }
    return t(
      'This move can reveal a hidden constraint. What would you ask before changing the price?|Draget kan visa en dold gräns. Vad skulle du fråga innan du ändrade priset?|Этот ход может раскрыть ограничение. Что стоит узнать, прежде чем менять цену?',
    );
  }
  const keyTurn = (e) =>
    e.event || e.pressure || e.kind === 4 || e.before.crisis[e.i] || e.id >= 50;
  function studyStrip(s, pos) {
    const e = s.log[pos];
    const z = e.i;
    const strip = s.log
      .map((a, k) =>
        btn(
          'filmJump',
          '<small>' +
            String(k + 1).padStart(2, '0') +
            ' · ' +
            side(a.i) +
            '</small><b>' +
            nameDeal(a.i, a.id) +
            '</b>',
          'filmStep' + (keyTurn(a) ? ' landmark' : ''),
          num(k) + ' ' + pressed(k === pos),
        ),
      )
      .join('');
    const frames =
      e.rx >= 0
        ? responseNames()
            .map((name, rx) => {
              const change = intentEffect(
                { ...e.before, c: s.c, story: s.story, cards: s.cards, log: s.log.slice(0, pos) },
                z,
                e.id,
                rx,
                e.after.term,
                e.after.rate,
              );
              return (
                '<div class="alt ' +
                (rx === e.rx ? 'chosen' : '') +
                '"><b>' +
                (rx === e.rx ? '✓ ' : '') +
                name +
                '</b><small>' +
                riskName(z) +
                ' ' +
                plus(change.mine) +
                '</small><small>' +
                side(1 - z) +
                ' · ' +
                trustName() +
                ' ' +
                plus(change.trust) +
                '</small></div>'
              );
            })
            .join('')
        : '';
    return (
      '<section class="studyStrip"><div class="flex line"><b>' +
      t('Turn|Drag|Ход') +
      ' ' +
      (pos + 1) +
      ' / ' +
      s.log.length +
      '</b><span>' +
      t('Gold marks turning points|Guld markerar vändpunkter|Золотым отмечены поворотные моменты') +
      '</span></div><div class="filmRail">' +
      strip +
      '</div><div class="studyInsight"><div><div class="kicker">' +
      I('coach', 17) +
      t('Strategy note|Strategitips|Разбор хода') +
      '</div><p>' +
      lessonFor(s, pos) +
      '</p></div>' +
      (frames
        ? '<div><div class="alternatives">' +
          frames +
          '</div><small>' +
          t(
            'Same card, different reactions. Changes shown before events.|Samma kort, olika svar. Ändringar före händelser.|Та же карта, разные реакции. Изменения до событий.',
          ) +
          '</small></div>'
        : '') +
      '</div></section>'
    );
  }
  function publicEnd(r) {
    const s = r.s;
    return (
      '<div class="summary"><div class="kicker">' +
      (r.sample ? exampleName() : safeAlias(r.alias)) +
      '</div><h1>' +
      dealStatus('signed') +
      ' · ' +
      r.points +
      '/100</h1><div class="flex line"><b>' +
      side(0) +
      ' ' +
      r.split +
      '%</b><b>' +
      side(1) +
      ' ' +
      (100 - r.split) +
      '%</b></div><div class="split"><div style="width:' +
      r.split +
      '%"></div></div>' +
      ribbons(r.badges) +
      '<p>' +
      money(cash(s)) +
      ' / ' +
      yr() +
      ' · ' +
      contractName(s.term) +
      '</p><div class="actions flex">' +
      btn('exitWatch', returning(), 'primary') +
      btn('fromStart', I('restart', 16) + watchName(), 'secondary') +
      (r.sample ? btn('challenge', challengeName(), 'gold') : '') +
      '</div><h2>' +
      t('Turning points|Vändpunkter|Поворотные моменты') +
      '</h2>' +
      s.log
        .map((e, k) =>
          keyTurn(e)
            ? btn(
                'filmJump',
                '<span><b>' +
                  (k + 1) +
                  ' · ' +
                  nameDeal(e.i, e.id) +
                  '</b><small>' +
                  lessonFor(s, k) +
                  '</small></span>' +
                  I('play', 16),
                'option',
                num(k),
              )
            : '',
        )
        .join('') +
      '</div>'
    );
  }
  function titleFilm(r) {
    const p = playback.pos;
    const e = r.s.log[p];
    return (
      '<div class="dealTitle flex line"><div class="flex"><b>' +
      (r.publicView ? (r.sample ? exampleName() : safeAlias(r.alias)) : filmName()) +
      '</b><span>' +
      scenarios(r.s.c) +
      '</span></div><b>' +
      money(cash(r.s, e?.after.rate ?? r.s.rate)) +
      ' / ' +
      yr() +
      '</b>' +
      (r.publicView && p >= r.s.log.length
        ? ''
        : btn(
            'exitWatch',
            r.publicView
              ? returning()
              : playback.fromArchive
                ? matchLabel()
                : t('Back to game|Till spelet|Вернуться в игру'),
            'gold',
          )) +
      '</div>'
    );
  }
  function handleLibrary(a, n, id) {
    switch (a) {
      case 'devices':
        devices();
        break;
      case 'connectLink':
      case 'makePin':
      case 'disconnectLink':
      case 'revokeLinks':
        manageLink(a);
        break;
      case 'openFilm':
        openFilm(id);
        break;
      case 'filmJump':
        playback.pos = n;
        paused = true;
        draw();
        break;
      case 'viewPublic':
        publicWatch(id);
        break;
      case 'sampleFilm':
        guidedFilm();
        break;
      case 'filterFilm':
        watchable = !watchable;
        scoresPage();
        break;
      case 'hideFilm':
        scoreRequest({ a: 'hide', matchid: id })
          .then(scoresPage)
          .catch(() => box(ranking(), '<p>' + scoreFail() + '</p>'));
        break;
      default:
        return false;
    }
    return true;
  }

  const trophy = () =>
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3q0 7 5 7m9-7h4q0 7-5 7M12 14v6m-5 1h10"/></svg>';
  const ranking = () => t('Leaderboard|Topplista|Рейтинг');
  const postLabel = () => t('Share score|Dela resultat|Опубликовать результат');
  const removeLabel = () => t('Remove score|Ta bort resultat|Убрать результат');
  const boardModes = () => [
    ...results.map(modeName),
    t('Luma challenge|Luma-utmaning|Испытание Luma'),
    t('Practice|Övning|Тренировка'),
  ];
  const awardNames = () =>
    list(
      'Deal maker;Fair split;Four cards or fewer;Crisis averted;Both on time;Mutual trust;Detective|Avtal klart;Jämn fördelning;Högst fyra kort;Kris avvärjd;Båda i tid;Ömsesidigt förtroende;Detektiv|Сделка;Честный раздел;До четырёх карт;Кризис спасён;Оба в срок;Взаимное доверие;Детектив',
    );
  const awardText = () =>
    list(
      'Sign a deal;Each side gets at least 45%;Use at most four cards together;Recover from a risk crisis;Meet both bonus dates;Finish with both trust levels at 65 or above;Uncover three facts on one side|Skriv avtal;Minst 45 % var;Använd högst fyra kort ihop;Lös en riskkris;Klara båda bonusdatumen;Båda har minst 65 i förtroende;Upptäck tre fakta på en sida|Заключить сделку;У каждого минимум 45%;Использовать до четырёх карт на двоих;Выйти из кризиса;Успеть к обоим бонусным срокам;Доверие каждой стороны от 65;Узнать три факта за одну сторону',
    );
  const ribbons = (mask) =>
    '<div class="ribbons">' +
    awardNames()
      .map((name, k) =>
        mask & (1 << k)
          ? '<span title="' + awardText()[k] + '">' + I('star', 12) + name + '</span>'
          : '',
      )
      .join('') +
    '</div>';
  const safeAlias = (str) =>
    String(str)
      .replace(/[^\p{L}\p{N} _.-]/gu, '')
      .slice(0, 22);
  const standingsMode = (r) => (r.s.challenge ? 4 : r.practice ? 5 : r.mode);
  const matchId = (r) => (r.mode === 1 ? r.s.matchid?.[r.seat] : r.id);
  const scoreButton = (r) =>
    !r.publicView && r.s.signed && matchId(r) && (r.mode !== 1 || r.verified || r.id === game.id)
      ? btn('postScore', trophy() + postLabel(), 'secondary')
      : '';
  const owner = deviceToken || read('parley-owner', null) || crypto.randomUUID();
  let rankMode = -1;
  try {
    if (!deviceToken) {
      localStorage.setItem('parley-owner', JSON.stringify(owner));
    }
  } catch {}
  const defaultAlias = () => read('parley-name', null) || 'Player ' + owner.slice(-4);
  function pastWins() {
    const wins = new Map(
      [...cloudRecords.values()].filter((r) => r.points != null).map((r) => [r.id, r]),
    );
    for (const local of localMatches()) {
      if (local.s.edition && local.s.signed) {
        wins.set(local.id, {
          id: local.id,
          points: scoreDeal(local.s).points,
          badges: achievements(local.s),
        });
      }
    }
    return [...wins.values()];
  }
  async function scoreRequest(data) {
    const resp = await fetch('/api/results', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, owner }),
      signal: AbortSignal.timeout(10000),
    });
    if (!resp.ok) {
      throw Error(resp.status);
    }
    return resp.json();
  }
  const scoreFail = () =>
    t(
      'Could not update standings. Check your connection. Online results need an active room.|Kunde inte uppdatera listan. Kontrollera anslutningen. Onlineresultat kräver ett aktivt rum.|Не удалось обновить рейтинг. Проверьте соединение. Для сетевого результата нужна активная комната.',
    );
  function publicRow(x, k) {
    return (
      '<article class="result"><div class="rank">' +
      (k < 3 ? trophy() : '') +
      (k + 1) +
      '</div><div><b>' +
      safeAlias(x.alias) +
      '</b> · ' +
      scenarios(x.scenario) +
      '<small>' +
      boardModes()[x.mode] +
      (x.mode === 2 || x.mode === 1 ? ' · ' + side(x.seat) : '') +
      ' · ' +
      x.cards +
      ' ' +
      t('cards|kort|карт') +
      ' · ' +
      side(0) +
      ' ' +
      x.split +
      '% / ' +
      side(1) +
      ' ' +
      (100 - x.split) +
      '%</small>' +
      ribbons(x.badges) +
      (x.watchid
        ? '<div class="filmLinks">' +
          btn('viewPublic', I('play', 14) + watchName(), 'gold', 'data-id="' + x.watchid + '"') +
          (x.mine
            ? btn(
                'hideFilm',
                t('Withdraw replay|Dölj repris|Скрыть повтор'),
                'gold',
                'data-id="' + x.mine + '"',
              )
            : '') +
          '</div>'
        : '') +
      '</div><div class="rankscore">' +
      x.points +
      '<small>/100</small>' +
      (x.mine ? btn('unpost', removeLabel(), 'gold', 'data-id="' + x.mine + '"') : '') +
      '</div></article>'
    );
  }
  function rankStats() {
    const wins = pastWins();
    const total = wins.reduce((m, r) => m | r.badges, 0);
    const best = wins.sort((a, b) => b.points - a.points)[0];
    const complete = awardNames().filter((_, k) => total & (1 << k)).length;
    return {
      stats:
        '<div class="myStats"><b>' +
        trophy() +
        ' ' +
        t('Your best|Ditt bästa|Ваш рекорд') +
        ' ' +
        (best ? best.points + '/100' : '—') +
        '</b><span>' +
        t('Wins|Vinster|Победы') +
        ' · ' +
        wins.length +
        '</span>' +
        btn('medals', I('star', 15) + complete + '/7', 'gold') +
        '</div>',
      cta: best
        ? btn(
            'bestRun',
            t('Review personal best|Visa ditt rekord|Мой рекорд'),
            'secondary',
            'data-id="' + best.id + '"',
          )
        : '',
    };
  }
  async function scoresPage() {
    const { stats, cta } = rankStats();
    box(
      ranking(),
      '<div id="statsHolder">' +
        stats +
        '</div><p>' +
        t(
          'Top 50 shared deals. Both players share the score. Fewer cards break ties. Online results are verified against the room. Other modes are practice results from players’ devices.|Topp 50 delade avtal. Båda delar poängen. Färre kort vinner vid lika resultat. Onlinedueller verifieras i spelrummet. Övriga resultat är övning från spelarnas enheter.|50 лучших сделок с общим счётом. При равенстве выигрывает пара с меньшим числом карт. Сетевые партии проверяются по комнате. Остальные результаты тренировочные, с устройств игроков.',
        ) +
        '</p><div class="standToolbar">' +
        planPickerX(
          'rank',
          [[-1, t('All modes|Alla lägen|Все режимы')], ...boardModes().map((name, k) => [k, name])],
          rankMode,
          ranking(),
        ) +
        btn(
          'filterFilm',
          I('play', 15) + t('With replay|Med repris|С повтором'),
          'filterFilm',
          pressed(watchable),
        ) +
        '</div>' +
        btn('sampleFilm', I('play', 15) + exampleName(), 'sampleFilm') +
        '<div id="standings"  role="status">…</div><div class="actions flex">' +
        '<span id="bestLink">' +
        cta +
        '</span>' +
        btn('medals', t('Achievements|Prestationer|Достижения'), 'secondary') +
        btn('challenge', challengeName(), 'gold') +
        '</div>',
    );
    modal.classList.add('rankDialog');
    const el = $('#standings');
    listCloud()
      .then(() => {
        if (!el.isConnected) {
          return;
        }
        const updated = rankStats();
        $('#statsHolder').innerHTML = updated.stats;
        $('#bestLink').innerHTML = updated.cta;
      })
      .catch(() => {});
    try {
      const { rows, mine } = await scoreRequest({ a: 'board', mode: rankMode, watchable });
      el.innerHTML = rows.length
        ? rows.map(publicRow).join('')
        : '<div class="emptyRanks">' +
          trophy() +
          '<h3>' +
          (watchable
            ? t('No shared replays yet|Inga delade repriser än|Пока нет общих повторов')
            : t('The first place is open|Förstaplatsen är ledig|Первое место свободно')) +
          '</h3><p>' +
          t(
            'Finish a Mandates deal and select Share score in the review.|Slutför en affär i Mandat och välj Dela resultat.|Завершите сделку в режиме Мандаты и опубликуйте результат в разборе.',
          ) +
          '</p></div>';
      if (mine.some((id) => !rows.some((x) => x.mine === id))) {
        el.innerHTML +=
          '<details><summary>' +
          t('Manage my other scores|Hantera övriga resultat|Остальные мои результаты') +
          '</summary>' +
          mine
            .filter((id) => !rows.some((x) => x.mine === id))
            .map((id) =>
              btn(
                'unpost',
                removeLabel() + ' · ' + id.slice(0, 7),
                'option',
                'data-id="' + id + '"',
              ),
            )
            .join('') +
          '</details>';
      }
    } catch {
      el.textContent = scoreFail();
    }
  }
  function medals() {
    const all = pastWins().reduce((m, r) => m | r.badges, 0);
    box(
      t('Achievements|Prestationer|Достижения'),
      awardNames()
        .map(
          (name, k) =>
            '<article><b class="' +
            (all & (1 << k) ? 'gold' : '') +
            '">' +
            I(all & (1 << k) ? 'star' : 'target', 15) +
            ' ' +
            name +
            '</b><p>' +
            awardText()[k] +
            '</p></article>',
        )
        .join('') + btn('leader', ranking(), 'primary'),
    );
  }
  function postDialog() {
    const r = record();
    const s = r.s;
    const a = scoreDeal(s);
    box(
      postLabel(),
      '<h3>' +
        scenarios(s.c) +
        ' · ' +
        a.points +
        '/100 · ' +
        a.share.join('/') +
        '</h3>' +
        ribbons(achievements(s)) +
        '<p>' +
        t(
          'Everyone will see your nickname, score and awards, plus which story and side you played. Your secret limits stay secret.|Alla ser ditt smeknamn, dina poäng och utmärkelser, och vilken berättelse och sida du spelade. Dina hemliga gränser förblir hemliga.|Все увидят ваш ник, очки и награды, а ещё историю и сторону, за которую вы играли. Тайные границы останутся тайными.',
        ) +
        '</p><input id="alias" maxlength="22" aria-label="' +
        t('Nickname|Smeknamn|Ник') +
        '" value="' +
        safeAlias(defaultAlias()) +
        '"><label class="shareReplay"><input type="checkbox" id="shareReplay"><span><b>' +
        t('Let others watch this game|Låt andra se matchen|Разрешить смотреть эту игру') +
        '</b><small>' +
        t(
          'They’ll see the cards, the chat and the prices. Leave it off to share only your score.|De ser korten, samtalet och priserna. Lämna rutan tom för att bara dela poängen.|Будут видны карты, разговор и цены. Не ставьте галочку, если хотите поделиться только счётом.',
        ) +
        '</small></span></label><p id="rankError"  role="alert"></p>' +
        btn('publishScore', postLabel(), 'primary'),
    );
  }
  async function sendResult() {
    const r = record();
    const s = r.s;
    const el = $('#rankError');
    const alias = $('#alias').value.trim();
    if (alias.length < 2 || alias !== safeAlias(alias)) {
      el.textContent = t(
        'Use 2–22 letters, numbers, spaces or . _ -|Använd 2–22 bokstäver, siffror, mellanslag eller . _ -|Введите 2–22 буквы, цифры, пробелы или . _ -',
      );
      return;
    }
    const b = modal.querySelector('[data-act=publishScore]');
    b.disabled = true;
    try {
      const data = {
        a: 'post',
        share: $('#shareReplay').checked,
        archiveId: r.id,
        matchid: matchId(r),
        mode: standingsMode(r),
        alias,
        seat: r.seat,
      };
      if (r.mode === 1) {
        if (game.id === r.id) {
          Object.assign(data, { key: game.key, code: game.code });
        }
      } else {
        Object.assign(data, {
          challenge: !!s.challenge,
          cards: s.cards,
          opening: s.openingHands,
          event: s.surprise,
          limit: s.limit,
          c: s.c,
          moves: s.log.map((e, k) => ({
            id: e.id,
            rx: e.rx,
            rate: e.after.rate,
            term: e.after.term,
            rolls: s.rollTape?.[k],
          })),
        });
      }
      await scoreRequest(data);
      localStorage.setItem('parley-name', JSON.stringify(alias));
      if (modal.open && el === $('#rankError')) {
        rankMode = data.mode;
        watchable = false;
        scoresPage();
      }
    } catch {
      el.textContent = scoreFail();
      b.disabled = false;
    }
  }

  const challengeName = () =>
    t('Puzzle: save the deal|Klurig: rädda affären|Задачка: спасти сделку');
  function challengeBox() {
    box(
      challengeName(),
      '<div class="rescueArt">' +
        art(0, 2) +
        '</div><p>' +
        t(
          'Trouble! Your crew was sent to another job, and Maya asks what happens if the start goes wrong. The price on the table is $71,250.|Kris! Ditt folk skickades till ett annat jobb, och Maya undrar vad som händer om starten går fel. Priset på bordet är 71 250 dollar.|Беда! Вашу команду забрали на другую работу, а Майя спрашивает, что будет, если запуск сорвётся. На столе цена 71 250 долларов.',
        ) +
        '</p><div class="warning">' +
        riskName(0) +
        ' <b>76</b> · ' +
        t('max|max|максимум') +
        ' 62</div><p>' +
        t(
          'You get one turn to calm things down. After that, three turns are left to sign, counting Maya’s. Tip: look at your star card.|Du har ett drag på dig att lugna läget. Sedan återstår tre drag för att skriva på, Mayas inräknade. Tips: titta på ditt stjärnkort.|У вас один ход, чтобы всех успокоить. Потом останется три хода до подписи, считая ходы Майи. Совет: посмотрите на карту со звездой.',
        ) +
        '</p>' +
        btn(
          'rescue',
          I('play', 16) + t('Play as seller|Spela som säljare|Играть за продавца'),
          'primary',
        ),
    );
  }
  window.addEventListener('online', syncOld);
  window.addEventListener('storage', (e) => {
    if (e.key === 'parley-device') {
      location.reload();
    }
  });

  save();
  draw();
  poll();
  syncOld();
  finishSignIn();
  if (location.hash === '#guide') {
    ruleBook();
  }
  if (location.hash === '#history') {
    archive();
  }
  if (location.hash === '#rescue') {
    challengeBox();
  }
  if (location.hash === '#scores') {
    scoresPage();
  }
  window.addEventListener('hashchange', () => {
    if (location.hash === '#guide') {
      ruleBook();
    }
    if (location.hash === '#history') {
      archive();
    }
    if (location.hash === '#rescue') {
      challengeBox();
    }
    if (location.hash === '#scores') {
      scoresPage();
    }
  });
  // Links from the "what to say" pages open the easiest unplayed story about that situation.
  function practise() {
    const kind = location.hash.match(/^#practice=(\d+)$/)?.[1];
    if (kind == null) {
      return;
    }
    const pool = stories
      .map((_, c) => c)
      .filter((c) => stories[c][0] === Number(kind))
      .sort((a, b) => stories[a][1] - stories[b][1]);
    history.replaceState(null, '', location.pathname);
    if (!pool.length) {
      return;
    }
    disconnect();
    modern = true;
    tabLimit = 5;
    start(2, 0, pool.find((c) => !closed().includes(c)) ?? pool[0]);
  }
  practise();
  window.addEventListener('hashchange', practise);
  // Fetch the full sheets once the start screen has settled. The build adds the version inside url().
  window.addEventListener('load', () =>
    setTimeout(() => {
      for (const x of picture === 'avif'
        ? ['url(atlas.avif)', 'url(buyer.avif)']
        : ['url(atlas.webp)', 'url(buyer.webp)']) {
        new Image().src = x.slice(4, -1);
      }
    }, 2500),
  );
  if (invite && invite !== game.code) {
    tabMode = 1;
    box(
      modeName(1),
      '<p>' +
        t(
          'A friend wants to make a deal with you. Ready?|En vän vill göra affär med dig. Är du redo?|Друг хочет заключить с вами сделку. Готовы?',
        ) +
        '</p>' +
        joinForm(),
    );
  }
})();
