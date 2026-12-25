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
  const LANGUAGES = ['en', 'sv', 'ru'];
  const pathLanguage = LANGUAGES.indexOf((location.pathname || '').replace(/^\/|\/$/g, ''));
  if (pathLanguage >= 0) {
    lang = pathLanguage;
  } else if (location.pathname === '/') {
    if (localStorage.getItem('parley-language') === null) {
      // The server picked it from the browser's settings.
      lang = Math.max(0, LANGUAGES.indexOf(document.documentElement.lang));
    }
    history.replaceState(null, '', '/' + LANGUAGES[lang] + location.search + location.hash);
  }

  // ---------- Words for the numbers the rules use ----------
  // Matches are saved with these numbers, so they can never change.
  const SELLER = 0;
  const BUYER = 1;
  const SHARED_SCREEN = 0;
  const ONLINE = 1;
  const COMPUTER = 2;
  const WATCH_AI = 3;
  const MODES = [SHARED_SCREEN, ONLINE, COMPUTER, WATCH_AI];
  const CHALLENGE_BOARD = 4;
  const PRACTICE_BOARD = 5;
  const PROOF = 2;
  const PRICE = 3;
  const CLOSING = 4;
  const LUCK = 5;
  const FIRST_LUCK_CARD = 50;
  const LUCK_CARDS = [50, 51, 52, 53, 54, 55];
  const NO_REPLY = -1;
  const NO_CARD = -1;
  // `art` draws a person instead of a card for this number.
  const PERSON = 5;
  // Stories from this number on describe a test result instead of a brief.
  const FIRST_TESTED_STORY = 3;
  const DEFAULT_ROUNDS = 5;
  const RISING_RISK_EVENTS = [1, 2, 4];
  const FREE_MODEL = 'openrouter-free';
  const OPENAI_MODEL = 'gpt-5.4-mini';

  const isLuckCard = (id) => id >= FIRST_LUCK_CARD;
  // Luck cards have no stack of their own colour, so they borrow one of two.
  const faceStack = (id) => (isLuckCard(id) ? 2 + (id % 2) : which(id));
  const storyKind = (c) => stories[c][0];
  const storyLevel = (c) => stories[c][1];

  // ---------- Small building blocks for markup ----------
  const paths = {
    board: 'M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z',
    map: 'M3 9h6v6H3z M15 3h6v6h-6z M15 15h6v6h-6z M9 12h3V6h3 M12 12v6h3',
    history: 'M3 11a9 9 0 1 1 2 7M3 4v7h6M12 7v5l3 2',
    restart: 'M4 10a8.5 8.5 0 1 1 2 8 M4 4v6h6',
    help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14M12 17v.2',
    case: 'M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2 M8 7V4q0-1 1-1h6q1 0 1 1v3 M2 12q10 4 20 0 M12 13v3',
    down: 'm6 9 6 6 6-6',
    close: 'M6 6l12 12M6 18 18 6',
    coach: 'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9H9M9 20h6M11 23h2',
    cards:
      'M6 3H4Q2 3 2 5v13q0 2 2 2h2 M11 3h9q2 0 2 2v14q0 2-2 2h-9q-2 0-2-2V5q0-2 2-2 M15.5 8 18 12l-2.5 4-2.5-4z',
    check: 'm4 12 5 5 11-11',
    play: 'M6 3L20 12 6 21Z',
    chat: 'M20 3H4Q2 3 2 5v11q0 2 2 2h3v4l6-4h7q2 0 2-2V5q0-2-2-2M7 9h10M7 13h6',
    target: 'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l9-9m-4 0v4h4',
    slider:
      'M2 7h4m4 0h12M2 17h12m4 0h4M10 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
    star: 'm12 1 2.8 8.2 8.2 2.8-8.2 2.8L12 23l-2.8-8.2L1 12l8.2-2.8Z',
  };
  const icon = (name, size = 19) => {
    const fill = name === 'play' || name === 'star' ? 'currentColor' : 'none';
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  };
  const markupValue = (value) => {
    if (value === false) {
      return '';
    }
    return Array.isArray(value) ? value.join('') : value;
  };
  // Lets markup span several lines, like JSX: line breaks and indentation are left out,
  // a list is joined, and `false` shows nothing.
  const markup = (parts, ...values) =>
    parts.reduce(
      (text, part, k) => text + (k ? markupValue(values[k - 1]) : '') + part.replace(/\n\s*/g, ''),
      '',
    );
  const $ = (q) => document.querySelector(q);
  const app = $('#app');
  const modal = $('dialog');
  const btn = (act, text, classes = '', attrs = '') =>
    `<button data-act="${act}" class="${classes}" ${attrs}>${text}</button>`;
  const num = (n) => `data-n="${n}"`;
  const dataId = (id) => `data-id="${id}"`;
  const pressed = (on) => `aria-pressed="${on}"`;
  const labelled = (text) => `aria-label="${text}"`;
  const labelledWithTip = (text) => `aria-label="${text}" title="${text}"`;
  // One picture holds the seller's art and one the buyer's. The portraits sit in the other one.
  const art = (seat, picture) => {
    const onBuyerSheet = picture === PERSON ? !seat : seat;
    return `<div aria-hidden="true" class="art ${onBuyerSheet ? 'buyArt ' : ''}a${picture}"></div>`;
  };
  const portrait = (seat) => `<div class="portrait">${art(seat, PERSON)}</div>`;
  const picker = (key, choices, chosen, label) => markup`
    <select data-dpick="${key}" aria-label="${label}">
      ${choices.map(
        ([value, name]) =>
          `<option value="${value}" ${value === chosen ? 'selected' : ''}>${name}</option>`,
      )}
    </select>`;

  // ---------- Words used on several screens ----------
  const roleName = (seat) => (seat ? 'Maya Chen' : 'Alex Reed');
  const firstName = (seat) => roleName(seat).split(' ')[0];
  const russianName = (seat) => ['Алекс', 'Майя'][seat];
  const russianNameTo = (seat) => ['Алексу', 'Майе'][seat];
  const roundLabel = () => t('Round|Runda|Раунд');
  const sellerSide = () => t('Seller’s hand|Säljarens kort|Карты продавца');
  const buyerSide = () => t('Buyer’s hand|Köparens kort|Карты покупателя');
  const matchLabel = () => t('Past games|Tidigare spel|Прошлые игры');
  const newGameLabel = () => t('New game|Nytt spel|Новая игра');
  const mainLabel = () => t('Main menu|Huvudmeny|Главное меню');
  const howLabel = () => t('How to play|Så spelar du|Как играть');
  const boardLabel = () => t('Game board|Spelbord|Игровой стол');
  const whatIfLabel = () => t('What if?|Tänk om?|А что, если?');
  const youLabel = () => t('You|Du|Вы');
  const priceLabel = () => t('Price per year|Pris per år|Цена за год');
  const firstWordsLabel = () => t('First words|Första orden|Первые слова');
  const backToGameLabel = () => t('Back to game|Till spelet|Вернуться в игру');
  const replayLabel = () => t('Replay|Repris|Повтор');
  const turnLabel = () => t('Turn|Drag|Ход');
  const loadingReplayLabel = () => t('Loading replay…|Hämtar repris…|Загружаем повтор…');
  const awardsLabel = () => t('Achievements|Prestationer|Достижения');
  const atMost = (x) => t('max |max |до ') + x;
  const atLeast = (x) => t('min |minst |от ') + x;
  const perYear = (amount) => `${money(amount)} / ${yr()}`;

  // ---------- Browser storage ----------
  const read = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      // Storage is blocked or holds something else. Carry on as if nothing was saved.
      return fallback;
    }
  };
  // For things that are nice to have. Storage can be full or blocked, and the game works without them.
  const remember = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Nothing depends on it.
    }
  };
  const lastStory = () => Number(localStorage.getItem('parley-last') ?? -1);
  const deviceToken = localStorage.getItem('parley-device');
  const deviceScope = deviceToken ? 'linked-' + deviceToken.slice(7, 22) + '-' : '';
  const activeSession = deviceScope + 'parley-game';
  const recordPrefix = deviceScope + 'parley-match-';

  // ---------- Requests ----------
  // Browsers refuse a request that should outlive the page when it is 64 KB or more.
  const KEEPALIVE_LIMIT = 49000;
  function postJson(url, data, { timeout, outlivesPage = false }) {
    const body = JSON.stringify(data);
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      signal: AbortSignal.timeout(timeout),
      keepalive: outlivesPage && body.length < KEEPALIVE_LIMIT,
    });
  }
  // The message of the error is the HTTP status, so callers can tell the reasons apart.
  async function postForJson(url, data, options) {
    const res = await postJson(url, data, options);
    if (!res.ok) {
      throw Error(String(res.status));
    }
    return res.json();
  }

  // ---------- The match on this screen ----------
  const empty = () => ({
    id: crypto.randomUUID(),
    date: Date.now(),
    mode: SHARED_SCREEN,
    seat: SELLER,
    s: null,
  });
  // A tab can still hold a match of the first version of Parley, which is gone.
  const lastSession = JSON.parse(sessionStorage.getItem(activeSession) || 'null');
  const savedMatch = lastSession?.s?.edition === 3 ? lastSession : null;
  const invitedTo = () => location.hash.match(/^#join=([A-Z2-9]{10})$/)?.[1] || '';
  let hasMatch = !!savedMatch;
  let menu = !(hasMatch && location.hash === '#play');
  let game = savedMatch || {
    ...empty(),
    s: mission(randomCase(lastStory()), 10),
  };
  let invite = invitedTo();
  let map = false;
  let storeError = false;

  // What is chosen under "New game".
  let tabLimit = cap(game.s);
  let randomMode = true;
  let tabMode = game.mode;
  let tabSeat = game.seat;
  let tabCase = game.s.c;
  let tabLevel = -1;

  // The turn being prepared.
  let group = 0;
  let choiceId = NO_CARD;
  let answer = NO_REPLY;
  let rate = 95;
  let term = 0;
  let curtain = game.mode === SHARED_SCREEN && game.s.log.length > 0;

  // Watching: a replay, or two AIs playing.
  let playback = null;
  let speed = 1;
  let paused = false;
  let timer;

  // The online room.
  let waitTimer;
  let busy = false;
  let netError = '';

  // The language model.
  let thinking = false;
  let apiError = '';
  let sessionKey = '';

  const record = () => playback?.record || game;
  const original = () => record().s;
  const atMenu = () => menu && !playback;
  const watching = () => !!playback || game.mode === WATCH_AI;
  // One person plays one side, against a friend online or the computer.
  const hasOwnSeat = () => [ONLINE, COMPUTER].includes(game.mode);
  const viewer = (state) => (hasOwnSeat() ? game.seat : state.turn);
  const waitingForFriend = () => game.mode === ONLINE && !game.joined;
  const waitingForBrief = () => !!game.showBrief && !playback && !waitingForFriend();
  const roundsLikeNow = () => (limits.includes(cap(game.s)) ? cap(game.s) : DEFAULT_ROUNDS);

  function rememberClosedStory() {
    const { s: state } = game;
    const isNewWin =
      (state.signed || goodWalk(state)) &&
      state.story &&
      hasOwnSeat() &&
      !game.practice &&
      !closed().includes(state.c);
    if (isNewWin) {
      remember('parley-closed', JSON.stringify(closed().concat(state.c)));
    }
  }
  function saveRecording() {
    if (!game.s.log.length) {
      return;
    }
    const recording = {
      practice: game.practice,
      model: game.model,
      id: game.id,
      date: game.date,
      mode: game.mode,
      seat: game.seat,
      s: game.s,
    };
    queueGame(recording);
    localStorage.setItem(recordPrefix + game.id, JSON.stringify(recording));
  }
  function save() {
    if (!hasMatch) {
      return;
    }
    rememberClosedStory();
    try {
      localStorage.setItem('parley-last', game.s.c);
      sessionStorage.setItem(activeSession, JSON.stringify(game));
    } catch {
      storeError = true;
    }
    try {
      saveRecording();
    } catch {
      storeError = true;
    }
  }
  function resetTurn() {
    const { s: state } = game;
    group = 0;
    choiceId = NO_CARD;
    answer = NO_REPLY;
    rate = state.rate === 100 ? 95 : state.rate;
    term = state.term || 0;
    curtain = false;
    map = false;
    planning = null;
    paused = false;
  }
  function enterGame() {
    menu = false;
    hasMatch = true;
    history.replaceState(null, '', location.pathname + '#play');
  }
  function goHome() {
    menu = true;
    playback = null;
    map = false;
    history.replaceState(null, '', location.pathname);
    drawFromTop();
  }
  function start(mode, seat, c) {
    enterGame();
    clearTimeout(timer);
    clearTimeout(waitTimer);
    playback = null;
    netError = '';
    game = { ...empty(), mode, seat, showBrief: true, s: mission(c, tabLimit) };
    resetTurn();
    save();
    drawFromTop();
  }
  // The match on screen is saved before another one takes its place.
  function leaveMatch() {
    disconnect();
    save();
  }
  // Practice starts in the middle of a match, so there is no story to read first.
  function startPractice(state, mode) {
    leaveMatch();
    clearTimeout(waitTimer);
    enterGame();
    playback = null;
    netError = '';
    game = { ...empty(), s: state, mode, practice: true };
    resetTurn();
    save();
    drawFromTop();
  }
  function watch(recording, pos = 0) {
    playback = {
      record: recording,
      pos,
      fromArchive: playback?.record === recording && playback?.fromArchive,
    };
    paused = false;
    map = false;
    draw();
  }

  // ---------- Start screen, header and dialog ----------
  function menuCard(picture, position) {
    const middle = position === 0;
    return markup`
      <div class="card suit${picture}" style="--slot:${position};--rise:${position * position};z-index:${5 - Math.abs(position)}">
        ${art(SELLER, picture)}
        <div class="paper">
          ${
            middle
              ? markup`
                <div class="suit">${suit(SELLER, picture)}</div>
                <strong>${t('Meet halfway|Mötas på mitten|Навстречу друг другу')}</strong>
                <span>“${t('What price would work for both of us?|Vilket pris funkar för oss båda?|Какая цена устроит нас обоих?')}”</span>`
              : `<div class="foil">${icon('star', 36)}</div>`
          }
        </div>
      </div>`;
  }
  function homeScreen() {
    const resumeButton = () =>
      btn(
        'resumeGame',
        `${icon('history', 18)}${t('Continue game|Fortsätt spelet|Продолжить игру')} · ${scenarios(game.s.c)}`,
        'secondary resumeGame',
      );
    return markup`
      <section class="startHall">
        <div class="menuCopy">
          <div class="kicker">${icon('star', 15)}${t('A quick card game about making deals|Ett snabbt kortspel om att göra affär|Быстрая карточная игра о сделках')}</div>
          <h1>${t('Make a deal|Gör en affär|Заключите сделку')}<em>.</em></h1>
          <p>${t('Every card is something you can say. Pick your words, read the other side and shake hands before time runs out.|Varje kort är något du kan säga. Välj dina ord, läs av motparten och skaka hand innan tiden tar slut.|Каждая карта — это реплика. Выбирайте слова, разгадайте собеседника и пожмите руки, пока не вышло время.')}</p>
          <div class="menuChoices">
            ${btn('quick', icon('play', 18) + t('Play now|Spela nu|Играть'), 'primary')}
            ${hasMatch && !game.s.over && resumeButton()}
            ${btn('setup', icon('slider', 18) + t('More ways to play|Fler sätt att spela|Другие режимы'), 'secondary')}
            ${btn('guide', icon('help') + howLabel(), 'secondary')}
          </div>
          ${closed().length > 0 && `<p class="progress">${progressText()}</p>`}
        </div>
        <div class="showHand" aria-hidden="true">
          <div class="medallion"></div>
          ${[2, 1, 3, 4, 0].map((picture, k) => menuCard(picture, k - 2))}
        </div>
      </section>`;
  }
  // The text under the start screen comes with the page, so a language change fetches the other version.
  function showAbout() {
    const about = $('#about');
    const code = LANGUAGES[lang];
    // Never show it in the wrong language while the right one is on its way.
    about.hidden = !atMenu() || about.lang !== code;
    if (about.dataset) {
      about.dataset.on = 1;
    }
    if (!atMenu() || about.lang === code || typeof DOMParser === 'undefined') {
      return;
    }
    fetch('/about/' + code)
      .then((res) => res.text())
      .then((page) => {
        const next = new DOMParser().parseFromString(page, 'text/html').querySelector('#about');
        // The language can change again while the text is on its way.
        if (next && next.lang === LANGUAGES[lang]) {
          about.lang = next.lang;
          about.innerHTML = next.innerHTML;
          about.hidden = !atMenu();
        }
      })
      .catch(() => {
        // The text stays hidden. The game itself needs nothing from it.
      });
  }
  const boardTab = (on) => btn('board', icon('board') + boardLabel(), '', pressed(on));
  const whatIfTab = () => btn('map', icon('map') + whatIfLabel(), '', pressed(map));
  const academyTab = () => btn('academy', icon('cards') + academyTitle());
  const archiveTool = (attrs) =>
    btn('archive', `${icon('history')}<span>${matchLabel()}</span>`, '', attrs);
  const leaderTool = (classes, attrs) =>
    btn('leader', `${trophy()}<span>${ranking()}</span>`, classes, attrs);
  const languageTool = () => {
    const code = LANGUAGES[lang].toUpperCase();
    return btn('language', code, 'language', labelled(code + ': English · Svenska · Русский'));
  };
  function nav() {
    document.documentElement.lang = LANGUAGES[lang];
    document.title = t(
      'Parley: a free card game for practising sales negotiation|Parley: gratis kortspel där du övar på att förhandla|Parley: бесплатная карточная игра о переговорах',
    );
    showAbout();
    $('.brand').title = mainLabel();
    $('.brand').ariaLabel = 'Parley · ' + mainLabel();
    if (atMenu()) {
      $('.tools').innerHTML =
        leaderTool('gold', labelled(ranking())) +
        archiveTool(labelled(matchLabel())) +
        languageTool();
      return;
    }
    $('.tools').innerHTML =
      leaderTool('boardTrophy', labelledWithTip(ranking())) +
      archiveTool(labelledWithTip(matchLabel())) +
      btn('setup', icon('restart'), '', labelledWithTip(newGameLabel())) +
      btn('help', icon('help'), '', labelled(t('Help|Hjälp|Помощь'))) +
      languageTool();
  }
  function draw() {
    clearTimeout(timer);
    nav();
    if (atMenu()) {
      $('.switch').innerHTML = '';
      app.innerHTML = homeScreen();
    } else if (waitingForBrief()) {
      $('.switch').innerHTML = '';
      app.innerHTML = beforeTurn(game.s);
    } else {
      renderDeal();
    }
  }
  function drawFromTop() {
    draw();
    window.scrollTo(0, 0);
  }
  // Drawing again can move the page. Planning keeps the place, so the tree stays under the finger.
  function drawInPlace() {
    const top = scrollY;
    draw();
    window.scrollTo(0, top);
  }
  const focusQuietly = (el) => el?.focus?.({ preventScroll: true });
  function box(title, body) {
    clearTimeout(timer);
    modal.classList.remove('rankDialog');
    modal.innerHTML = markup`
      <div class="flex line">
        <h2 id="modalHeading">${title}</h2>
        ${btn('dismiss', icon('close', 22), 'mini', labelled(t('Close|Stäng|Закрыть')))}
      </div>
      ${body}`;
    if (!modal.open) {
      modal.showModal();
    }
    modal.scrollTop = 0;
  }
  // Codes and keys must not stay in the page after the dialog closes.
  function clearSecrets() {
    if ($('#pinDisplay')) {
      $('#pinDisplay').textContent = '';
    }
    for (const field of ['#pairCode', '#apiToken']) {
      if ($(field)) {
        $(field).value = '';
      }
    }
  }

  // ---------- Card pictures ----------
  // AVIF pictures are smaller. Browsers that can't choose between formats get WebP.
  const pictureFormat =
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
  // Kept free of other helpers, because a test runs these two declarations on their own.
  const cardFile = (i, id) => {
    if (id in specialArt) {
      return `card-x-${specialArt[id] + (i && id < 60 ? 2 : 0)}`;
    }
    if (id >= 60) {
      return '';
    }
    return `card-${i ? 'b' : 's'}${which(id)}-${id % 10}`;
  };
  const cardAddress = (file) => `${file}.${pictureFormat}?v=__CARDS__`;
  const MIDDLE_OF_ART = 45;
  const cardArt = (seat, id, fallback) => {
    const file = cardFile(seat, id);
    if (!file) {
      return art(seat, fallback);
    }
    const focus = isLuckCard(id) ? MIDDLE_OF_ART : artFocus[seat][which(id)][id % 10];
    return `<div aria-hidden="true" class="art own" style="background-image:url(${cardAddress(file)});background-position-y:${focus ?? MIDDLE_OF_ART}%"></div>`;
  };
  // Fetch the rest of the hand early, so changing group never shows an empty frame.
  const fetchedArt = new Set();
  function warmArt(seat, ids) {
    for (const id of ids) {
      const file = cardFile(seat, id);
      if (file && !fetchedArt.has(file)) {
        fetchedArt.add(file);
        new Image().src = cardAddress(file);
      }
    }
  }

  // ---------- Choosing a story ----------
  // Stories this browser has closed. Play now starts easy and moves on through every situation.
  const closed = () => {
    const saved = read('parley-closed', []);
    return Array.isArray(saved) ? saved.filter((c) => stories[c]) : [];
  };
  const progressText = () =>
    `${t('Stories closed|Klara berättelser|Закрытые истории')}: ${closed().length} / ${stories.length}`;
  const storiesWhere = (test) => stories.map((_, c) => c).filter(test);
  const pickOne = (options) => options[Math.floor(Math.random() * options.length)];
  // Three easy stories open the medium ones, and four medium stories the hard ones.
  function reachedLevel() {
    const closedAt = (level) => closed().filter((c) => storyLevel(c) === level).length;
    if (closedAt(0) < 3) {
      return 0;
    }
    return closedAt(1) < 4 ? 1 : 2;
  }
  function nextStory(last) {
    const done = closed();
    const level = reachedLevel();
    const open = storiesWhere((c) => c !== last && !done.includes(c));
    const atLevel = open.filter((c) => storyLevel(c) === level);
    const pool = atLevel.length ? atLevel : open;
    if (!pool.length) {
      return randomCase(last);
    }
    // Prefer the situations closed least often, so nobody only practises the easy talks.
    const timesClosed = (c) => done.filter((x) => storyKind(x) === storyKind(c)).length;
    const least = Math.min(...pool.map(timesClosed));
    return pickOne(pool.filter((c) => timesClosed(c) === least));
  }
  const previousStory = () => (hasMatch ? game.s.c : lastStory());
  function surpriseStory() {
    const last = previousStory();
    return tabLevel < 0
      ? randomCase(last)
      : pickOne(storiesWhere((c) => storyLevel(c) === tabLevel && c !== last));
  }

  // ---------- New game ----------
  const modeHint = () =>
    list(
      'Take turns on one screen. Your cards stay hidden while you pass it over.;Send a friend a link. Neither of you sees the other’s secrets.;The computer plays the other side. A match takes a few minutes.;Sit back and watch two AIs try to make a deal.|Turas om vid samma skärm. Korten döljs när ni byter plats.;Skicka en länk till en vän. Ingen ser den andras hemligheter.;Datorn spelar den andra sidan. En match tar några minuter.;Luta dig tillbaka och se två AI försöka göra affär.|Ходите по очереди за одним экраном. Пока передаёте его, карты скрыты.;Отправьте другу ссылку. Чужих секретов никто не увидит.;За другую сторону играет компьютер. Партия займёт несколько минут.;Устройтесь поудобнее и смотрите, как торгуются два ИИ.',
    )[tabMode];
  function storyOption(c) {
    const selected = !randomMode && tabCase === c ? 'selected' : '';
    const tick = closed().includes(c) ? '✓ ' : '';
    return `<option value="${c}" ${selected}>${tick}${levelStars(c)} ${scenarios(c)} · ${situationName(c)}</option>`;
  }
  function storyHint() {
    if (randomMode) {
      return `${progressText()}. ${t('We’ll pick one for you.|Vi väljer en åt dig.|Мы выберем за вас.')}`;
    }
    // The tip is written for the seller.
    const playsBuyer = tabMode === COMPUTER && tabSeat === BUYER;
    return `${situationMood(tabCase)} ${playsBuyer ? '' : situationTip(tabCase)}`;
  }
  function setup() {
    const choice = (act, value, chosen, label) =>
      btn(
        act,
        label + (value === chosen ? icon('check', 16) : ''),
        'option',
        `${num(value)} ${pressed(value === chosen)}`,
      );
    const levelLabel = (level) => (level < 0 ? t('Any|Alla|Любая') : levelName(level));
    const online = tabMode === ONLINE;
    box(
      newGameLabel(),
      markup`
        <div class="modes">${MODES.map((mode) => choice('mode', mode, tabMode, modeName(mode)))}</div>
        <p>${modeHint()}</p>
        ${
          [ONLINE, COMPUTER].includes(tabMode) &&
          markup`<div class="modes">${SIDES.map((seat) => choice('seat', seat, tabSeat, side(seat)))}</div>`
        }
        <h3>${t('Story|Berättelse|История')}</h3>
        <div class="limits levels">
          ${[-1, 0, 1, 2].map((level) => choice('level', level, tabLevel, levelLabel(level)))}
        </div>
        <select id="scenario" aria-label="${t('Scenario|Scenario|Сценарий')}">
          <option value="-1" ${randomMode ? 'selected' : ''}>${t('Surprise me|Överraska mig|Удивите меня')}</option>
          ${storiesWhere((c) => tabLevel < 0 || storyLevel(c) === tabLevel).map(storyOption)}
        </select>
        <h3>${t('How many rounds?|Hur många rundor?|Сколько раундов?')}</h3>
        <div class="limits">${limits.map((rounds) => choice('limit', rounds, tabLimit, rounds))}</div>
        <p>${t('In each round you both get one turn. Five is a quick game.|I varje runda får båda ett drag. Fem är ett snabbt spel.|В каждом раунде у обоих по ходу. Пять — быстрая партия.')}</p>
        <p>${storyHint()}</p>
        ${
          online
            ? btn('create', t('Create room|Skapa rum|Создать комнату'), 'primary') + joinForm()
            : btn('start', t('Start game|Starta spel|Начать игру'), 'primary')
        }
        <details>
          <summary>${t('More|Mer|Ещё')}</summary>
          ${btn('challenge', icon('star', 17) + challengeName(), 'gold')}
        </details>`,
    );
  }
  function openSetup() {
    tabMode = atMenu() ? COMPUTER : game.mode;
    tabSeat = atMenu() ? SELLER : game.seat;
    tabLimit = atMenu() ? DEFAULT_ROUNDS : roundsLikeNow();
    chooseSurprise();
  }
  function chooseSurprise() {
    randomMode = true;
    tabCase = surpriseStory();
    setup();
  }
  function chooseStory(choice) {
    if (choice < 0) {
      chooseSurprise();
      return;
    }
    randomMode = false;
    tabCase = choice;
    setup();
  }
  function joinForm() {
    const codeLabel = t('Start code|Startkod|Код игры');
    return markup`
      <div class="join">
        <input id="code" maxlength="14" placeholder="${codeLabel}" aria-label="${codeLabel}" value="${invite}">
        ${btn('join', t('Join|Anslut|Войти'), 'secondary')}
      </div>
      <p id="error" role="alert"></p>`;
  }
  // Another quick game keeps the way of playing. From the menu it is always the seller against the computer.
  function quickGame() {
    const again = !atMenu() && game.mode !== ONLINE && !playback;
    leaveMatch();
    tabLimit = again ? roundsLikeNow() : DEFAULT_ROUNDS;
    start(again ? game.mode : COMPUTER, again ? game.seat : SELLER, nextStory(previousStory()));
  }
  function startChosen() {
    if (tabMode === WATCH_AI) {
      modelBox();
      return;
    }
    leaveMatch();
    start(tabMode, tabSeat, tabCase);
  }

  // ---------- Past games ----------
  // The on-device copy doubles as the retry queue. Only simulated game data is sent.
  const pendingSaves = new Map();
  const unconfirmed = new Set();
  const cloudRecords = new Map();
  const cloudKey = (id) => 'synced:' + recordPrefix + id;
  // The archive keeps the longest version of a match.
  const replayVersion = (state) => state.log.length * 2;
  const savedVersion = (id) => read(cloudKey(id), -1);
  const localMatches = () =>
    Object.keys(localStorage)
      .filter((key) => key.startsWith(recordPrefix))
      .map((key) => read(key, null))
      .filter((r) => r?.s?.edition === 3 && r.s.log.length);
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
  const backArchive = () => btn('archive', icon('history', 16) + matchLabel(), 'gold');
  const libraryCall = (data) =>
    postForJson('/api/library', { ...data, owner }, { timeout: 15000, outlivesPage: true });
  function syncText() {
    if (unconfirmed.size) {
      return `${t('Pending sync|Väntar på synkning|Ожидают синхронизации')} · ${unconfirmed.size}`;
    }
    return pendingSaves.size
      ? t('Syncing|Synkar|Синхронизация') + '…'
      : t('Synced|Synkat|Синхронизировано');
  }
  function showSyncStatus() {
    const status = $('#cloudStatus');
    if (status) {
      status.textContent = syncText();
    }
  }
  function queueGame(recording) {
    if (!recording || recording.publicView || !recording.s.log.length) {
      return;
    }
    const { id } = recording;
    const version = replayVersion(recording.s);
    if (savedVersion(id) >= version || pendingSaves.get(id)?.version >= version) {
      return;
    }
    const promise = libraryCall({ a: 'save', record: recording })
      .then(() => {
        remember(cloudKey(id), Math.max(version, savedVersion(id)));
        unconfirmed.delete(id);
      })
      .catch(() => {
        if (savedVersion(id) < version) {
          unconfirmed.add(id);
        }
      })
      .finally(() => {
        if (pendingSaves.get(id)?.version === version) {
          pendingSaves.delete(id);
        }
        showSyncStatus();
      });
    pendingSaves.set(id, { version, promise });
    showSyncStatus();
    return promise;
  }
  let importing = null;
  async function sendLocalMatches() {
    for (const recording of localMatches()) {
      await queueGame(recording);
      if (!navigator.onLine) {
        break;
      }
    }
  }
  function syncOld() {
    importing ??= sendLocalMatches().finally(() => {
      importing = null;
    });
    return importing;
  }
  // The same short form as the entries the server lists.
  function matchInfo(recording) {
    const { s: state } = recording;
    return {
      id: recording.id,
      mode: recording.mode,
      c: state.c,
      date: recording.date,
      turns: state.log.length,
      result: state.over,
      points: state.signed ? scoreDeal(state).points : null,
      practice: recording.practice,
      challenge: state.challenge,
      model: recording.model,
    };
  }
  function playedBy(entry) {
    if (entry.mode !== WATCH_AI) {
      return '';
    }
    return ' · ' + (entry.model ? modelLabel(entry.model) : t('Rules|Regler|Правила'));
  }
  function filmRow(entry) {
    const title = entry.challenge ? challengeName() : scenarios(entry.c);
    const mode = entry.practice ? boardModes()[PRACTICE_BOARD] : modeName(entry.mode);
    const date = new Date(entry.date).toLocaleString(document.documentElement.lang, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const turns = `${entry.turns} ${entry.turns === 1 ? t('turn|drag|ход') : t('turns|drag|ходов')}`;
    return btn(
      'openFilm',
      markup`
        <div class="filmArt">${art(SELLER, entry.c % 5)}</div>
        <div>
          <b>${title}</b>
          <small>${date} · ${mode}${playedBy(entry)}</small>
          <small>${dealStatus(entry.result)} · ${turns}</small>
        </div>
        <strong>${entry.points == null ? '' : entry.points + '/100'}</strong>
        ${icon('play', 18)}`,
      'filmRow',
      dataId(entry.id),
    );
  }
  function allMatches() {
    const entries = new Map(cloudRecords);
    for (const entry of localMatches().map(matchInfo)) {
      if (!entries.has(entry.id) || entries.get(entry.id).turns < entry.turns) {
        entries.set(entry.id, entry);
      }
    }
    return [...entries.values()].sort((a, b) => b.date - a.date);
  }
  function showLibrary(el) {
    if (!el?.isConnected) {
      return;
    }
    const entries = allMatches();
    el.innerHTML = entries.length
      ? entries.map(filmRow).join('')
      : `<p class="emptyRanks">${t('Play a turn to start your first recording.|Spela ett drag så sparas din första match.|Сыграйте ход, чтобы начать запись.')}</p>`;
  }
  async function readCloudList() {
    const entries = [];
    let cursor = {};
    for (;;) {
      const page = await libraryCall({ a: 'list', ...cursor });
      entries.push(...page.items);
      if (!page.more) {
        break;
      }
      const last = page.items.at(-1);
      cursor = { id: last.id, before: last.date };
    }
    cloudRecords.clear();
    entries.forEach((entry) => cloudRecords.set(entry.id, entry));
  }
  let libraryRead = null;
  // Two screens can ask at the same time. They share one request.
  function listCloud() {
    libraryRead ??= readCloudList().finally(() => {
      libraryRead = null;
    });
    return libraryRead;
  }
  async function archive() {
    box(
      matchLabel(),
      markup`
        <div class="libraryTop flex line">
          <b>${icon('history', 17)}${libraryName()}</b>
          ${btn('devices', icon('slider', 16) + linkName(), 'gold')}
        </div>
        <p>${t('Games save to your private server archive after each turn. Link another device with a one-time code.|Spelen sparas i ditt privata serverarkiv efter varje drag. Länka en annan enhet med en engångskod.|После каждого хода игры сохраняются в личном архиве на сервере. Подключите другое устройство одноразовым кодом.')}</p>
        <div class="flex line archiveTools">
          ${btn('history', icon('chat', 16) + t('Current moves|Aktuella drag|Текущие ходы'), 'gold')}
          <span id="cloudStatus" role="status">…</span>
          ${btn('archive', icon('restart', 16) + t('Refresh|Uppdatera|Обновить'), 'gold')}
        </div>
        <div id="archiveList"></div>`,
    );
    modal.classList.add('rankDialog');
    const matchList = $('#archiveList');
    const status = $('#cloudStatus');
    showLibrary(matchList);
    syncOld();
    try {
      await listCloud();
      if (!matchList.isConnected) {
        return;
      }
      showLibrary(matchList);
      showSyncStatus();
    } catch (e) {
      status.textContent = e.message === '403' ? cloudRevoked() : cloudError();
    }
  }
  // The device and the archive can hold different versions of a match. The longer one wins.
  async function readRecording(id) {
    const local = read(recordPrefix + id, null);
    try {
      const { record: remote } = await libraryCall({ a: 'read', id });
      if (remote && (!local || replayVersion(local.s) <= replayVersion(remote.s))) {
        return remote;
      }
    } catch {
      // Without the archive, the copy on this device is the best there is.
    }
    return local;
  }
  async function openFilm(id, atEnd = false) {
    box(matchLabel(), `<p id="filmLoading">${loadingReplayLabel()}</p>`);
    const loading = $('#filmLoading');
    const recording = await readRecording(id);
    if (!loading.isConnected || !modal.open) {
      return;
    }
    if (!recording) {
      loading.textContent = cloudError();
      return;
    }
    modal.close();
    history.replaceState(null, '', location.pathname);
    watch(recording, atEnd ? recording.s.log.length : 0);
    playback.fromArchive = true;
    window.scrollTo(0, 0);
  }

  // ---------- Linked devices ----------
  function devices() {
    const linked = !!deviceToken;
    const pairing = () => markup`
      <h3>${t('On your original device|På din ursprungliga enhet|На исходном устройстве')}</h3>
      ${btn('makePin', t('Generate one-time code|Skapa engångskod|Создать одноразовый код'), 'secondary')}
      <div id="pinDisplay"></div>
      <h3>${t('On another device|På en annan enhet|На другом устройстве')}</h3>
      <div class="join">
        <input type="text" autocomplete="off" spellcheck="false" id="pairCode" maxlength="24" placeholder="XXXX XXXX XXXX XXXX" aria-label="${linkName()}">
        ${btn('connectLink', t('Connect|Anslut|Подключить'), 'secondary')}
      </div>`;
    box(
      linkName(),
      markup`
        <p>${t('Use a code only on a device you control. A linked device can read the entire archive and share or remove scores. Your API key and room access are never transferred.|Använd bara koden på en egen enhet. Den får tillgång till hela arkivet och kan dela eller ta bort resultat. API-nyckel och rumstillgång överförs aldrig.|Используйте код только на своём устройстве. Оно получит доступ ко всем записям и сможет публиковать или убирать результаты. Ключ API и доступ в комнату не передаются.')}</p>
        ${linked ? `<h3>${t('Linked to another archive|Länkad till ett annat arkiv|Подключён другой архив')}</h3>` : pairing()}
        <p>${t('Linking switches archives. This device’s original games stay separate and return when you disconnect. Keep the original browser data to retain access.|Länkning byter arkiv. Enhetens egna spel hålls åtskilda och visas igen när du kopplar från. Behåll ursprungswebbläsarens data för fortsatt tillgång.|При подключении меняется архив. Игры этого устройства останутся отдельно и вернутся после отключения. Сохраните данные исходного браузера для доступа.')}</p>
        <div id="linkMsg" role="status"></div>
        <div class="actions flex">
          ${backArchive()}
          ${
            linked
              ? btn(
                  'disconnectLink',
                  t('Disconnect device|Koppla från enheten|Отключить устройство'),
                  'gold',
                )
              : btn(
                  'revokeLinks',
                  t('Revoke linked devices|Koppla från länkade enheter|Отозвать доступ устройств'),
                  'gold',
                )
          }
        </div>`,
    );
  }
  async function makePin(msg) {
    const { pin } = await libraryCall({ a: 'code' });
    if (!msg.isConnected) {
      return;
    }
    $('#pinDisplay').innerHTML = markup`
      <div class="pairKey">${pin.match(/.{4}/g).join(' ')}</div>
      <small>${t('Private · One use · 10 minutes|Privat · Engångskod · 10 minuter|Личный код · Один раз · 10 минут')}</small>`;
    msg.textContent = '';
  }
  async function revokeLinks(msg) {
    await libraryCall({ a: 'revoke' });
    if (!msg.isConnected) {
      return;
    }
    $('#pinDisplay').textContent = '';
    msg.textContent = t(
      'Linked devices and pending codes revoked.|Länkade enheter och aktiva koder har kopplats från.|Доступ устройств и коды отозваны.',
    );
  }
  const typedCode = (field) => $(field).value.toUpperCase().replace(/[\s-]/g, '');
  async function connectLink() {
    const { credential } = await libraryCall({ a: 'link', pin: typedCode('#pairCode') });
    localStorage.setItem('parley-device', credential);
    reloadWithArchive();
  }
  async function disconnectLink() {
    try {
      await libraryCall({ a: 'unlink' });
    } catch (e) {
      // 403 means the other device already removed this one.
      if (e.message !== '403') {
        throw e;
      }
    }
    localStorage.removeItem('parley-device');
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(recordPrefix) || key.startsWith(cloudKey(''))) {
        localStorage.removeItem(key);
      }
    }
    sessionStorage.removeItem(activeSession);
    reloadWithArchive();
  }
  // Every storage key depends on the linked archive, so start over with the new one.
  function reloadWithArchive() {
    disconnect();
    history.replaceState(null, '', location.pathname + '#history');
    location.reload();
  }
  async function changeLink(change, failure = cloudError) {
    const msg = $('#linkMsg');
    if (!msg || msg.dataset.busy) {
      return;
    }
    msg.dataset.busy = '1';
    msg.textContent = '…';
    try {
      await change(msg);
    } catch {
      msg.textContent = failure();
    } finally {
      delete msg.dataset.busy;
    }
  }
  const needsFreshCode = () =>
    t(
      'Use a fresh code from the original device.|Använd en ny kod från ursprungsenheten.|Создайте новый код на исходном устройстве.',
    );

  // ---------- All cards ----------
  const academyTitle = () => t('All cards|Alla kort|Все карты');
  // The Academy only reads the scenario number, never hands, replay state or negotiated terms.
  function studyCase() {
    return {
      c: original().c,
      limit: 5,
      log: [],
      cards: 1,
      risk: [33, 42],
      rate: 90,
      term: 0,
      seen: Array(5).fill(false),
    };
  }
  const luckCardsLabel = () => t('Luck cards|Turkort|Карты удачи');
  const cardHint = (seat, stack) =>
    list(
      seat
        ? 'Say what you need. You find a clue and they learn what matters.;Look for costs nobody mentioned. You find a clue.;Ask to see it for yourself. That lowers your worries.;Name a price and how you’d like to pay.;Ask them to sign. They answer on their turn.|Säg vad du behöver. Du får en ledtråd och de förstår vad som är viktigt.;Leta efter kostnader som ingen nämnt. Du får en ledtråd.;Be att få se själv. Det minskar din oro.;Föreslå ett pris och hur du vill betala.;Be dem skriva på. De svarar i sitt drag.|Скажите, что вам нужно. Вы получите подсказку, а вас лучше поймут.;Поищите расходы, о которых умолчали. Вы получите подсказку.;Попросите показать на деле. Так спокойнее.;Назовите цену и способ оплаты.;Попросите подписать. Ответят следующим ходом.'
        : 'Ask what’s really going on. You find a clue.;Show what they’d win. You find a clue.;Show that it works. That lowers their worries.;Name a price and how they’d pay.;Ask them to sign. They answer on their turn.|Fråga vad det egentligen handlar om. Du får en ledtråd.;Visa vad de tjänar på det. Du får en ledtråd.;Visa att det funkar. Det minskar deras oro.;Föreslå ett pris och hur de betalar.;Be dem skriva på. De svarar i sitt drag.|Спросите, в чём дело на самом деле. Вы получите подсказку.;Покажите, что они выиграют. Вы получите подсказку.;Покажите, что это работает. Так им спокойнее.;Назовите цену и способ оплаты.;Попросите подписать. Ответят следующим ходом.',
    )[stack];
  const luckCardHint = () =>
    t(
      'You win these with clues and proof, and never know which one you’ll get. Each works once and can bring good or bad luck. Every clue you hold improves your odds by 8%.|Du vinner dem med ledtrådar och bevis, och vet aldrig vilket du får. Varje kort funkar en gång och kan ge tur eller otur. Varje ledtråd du har höjer chansen med 8 %.|Их дают за подсказки и факты, и заранее не узнать, какая достанется. Каждая работает один раз и приносит удачу или неудачу. Каждая ваша подсказка повышает шанс на 8%.',
    );
  const stackCards = (stack) => Array.from({ length: DECK }, (_, k) => 10 * stack + k);
  // The number on a tab holds both choices: the side in the tens and the stack in the ones.
  const variantNumber = (seat, stack) => 10 * seat + stack;
  function showVariants(n) {
    const state = studyCase();
    const seat = Math.floor(n / 10);
    const stack = n % 10;
    const stackName = (k) => (k === LUCK ? luckCardsLabel() : suit(seat, k));
    const tab = (label, target) =>
      btn('variants', label, '', `${num(target)} ${pressed(target === n)}`);
    const card = (id) => markup`
      <article class="card actionFace suit${stack === LUCK ? faceStack(id) : stack}">
        ${intentFace(state, seat, id, NO_REPLY, state.rate, state.term)}
      </article>`;
    box(
      academyTitle(),
      markup`
        <div class="studyTabs flex">
          ${SIDES.map((k) => tab(`${firstName(k)} · ${side(k)}`, variantNumber(k, stack)))}
        </div>
        <div class="studyTabs flex">
          ${[...suits, LUCK].map((k) => tab(stackName(k), variantNumber(seat, k)))}
        </div>
        <div class="studyIntro flex">
          <div>
            <b>${stackName(stack)}</b> · ${stack === LUCK ? luckCardHint() : cardHint(seat, stack)}<br>
            <small>${t('Your reply can change these numbers.|Ditt svar kan ändra siffrorna.|Ваш ответ может изменить эти числа.')}</small>
          </div>
        </div>
        <div class="lessons">${(stack === LUCK ? LUCK_CARDS : stackCards(stack)).map(card)}</div>`,
    );
  }
  function openAcademy() {
    if (atMenu()) {
      showVariants(variantNumber(SELLER, 0));
      return;
    }
    // A replay has no player of its own, so it starts with the seller's cards.
    const seat = playback ? SELLER : viewer(game.s);
    showVariants(variantNumber(seat, Math.min(group, LUCK)));
  }

  // ---------- Online room ----------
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
    return markup`
      <div class="lobby">
        <h2>${t('Invite a friend|Bjud in en vän|Пригласить друга')}</h2>
        <p>${t('Your side|Din sida|Ваша сторона')} · ${side(game.seat)}</p>
        <div class="roomcode">${game.code.slice(0, 5)} ${game.code.slice(5)}</div>
        <div class="actions flex">
          ${btn('copycode', t('Copy code|Kopiera kod|Копировать код'), 'secondary')}
          ${btn('copylink', t('Copy invite link|Kopiera inbjudan|Копировать ссылку'), 'primary')}
        </div>
        <p id="copymsg" role="status"></p>
        <input readonly aria-label="URL" class="url" value="${link()}">
        <p>${t('Send this link to a friend and keep this tab open. The game starts when they join. The link works for 24 hours.|Skicka länken till en vän och låt fliken vara öppen. Spelet börjar när din vän är med. Länken gäller i 24 timmar.|Отправьте ссылку другу и не закрывайте вкладку. Игра начнётся, когда друг войдёт. Ссылка работает 24 часа.')}</p>
      </div>`;
  }
  function copyText(text) {
    const msg = $('#copymsg');
    // Without access to the clipboard, show the text so it can be copied by hand.
    const showText = () => (msg.textContent = text);
    if (!navigator.clipboard) {
      showText();
      return;
    }
    navigator.clipboard
      .writeText(text)
      .then(() => (msg.textContent = t('Copied|Kopierat|Скопировано')))
      .catch(showText);
  }
  async function roomRequest(data) {
    const res = await postJson('/api/room', data, { timeout: 10000 });
    const view = await res.json();
    if (!res.ok || !view.s) {
      throw Error(view.error || 'offline');
    }
    return view;
  }
  function enterRoom(archiveId) {
    leaveMatch();
    enterGame();
    game = { ...empty(), id: archiveId, mode: ONLINE, showBrief: true };
    playback = null;
    map = false;
    invite = '';
    modal.close();
  }
  function showView(view, isOpening, archiveId) {
    const changed = isOpening || game.rev !== view.rev;
    if (isOpening) {
      enterRoom(archiveId);
    } else if (changed && modal.open && $('#copymsg')) {
      // The friend is here, so the text about copying the link is out of date.
      modal.close();
    }
    if (changed) {
      Object.assign(game, view);
      resetTurn();
      save();
    }
    const needsDrawing = netError || changed;
    netError = '';
    busy = false;
    if (needsDrawing && !playback && !atMenu()) {
      draw();
      if (changed) {
        window.scrollTo(0, 0);
      }
    }
  }
  function showRoomError(e, isOpening) {
    const msg = t(messages[e.message] || messages.offline);
    if (!isOpening) {
      netError = msg;
      busy = false;
      draw();
    } else if ($('#error')) {
      $('#error').textContent = msg;
    }
  }
  // Every call to the room: 'create' and 'join' open one, 'sync' and 'move' keep both screens in step.
  async function online(act, action = null) {
    if (busy) {
      if (act === 'sync') {
        poll();
      }
      return;
    }
    const before = game;
    const isOpening = act === 'create' || act === 'join';
    const archiveId = isOpening ? crypto.randomUUID() : game.id;
    const request = {
      a: act,
      device: owner,
      archiveId,
      edition: 3,
      action,
      code: act === 'join' ? typedCode('#code') : game.code,
      key: isOpening ? undefined : game.key,
      c: tabCase,
      limit: tabLimit,
      seat: tabSeat,
      rev: game.rev,
    };
    busy = true;
    try {
      const view = await roomRequest(request);
      // The player can start something else while the answer is on its way.
      if (game === before) {
        showView(view, isOpening, archiveId);
      }
    } catch (e) {
      if (isOpening || game === before) {
        showRoomError(e, isOpening);
      }
    } finally {
      busy = false;
      poll();
    }
  }
  function poll() {
    clearTimeout(waitTimer);
    if (game.mode === ONLINE && !game.s.over) {
      waitTimer = setTimeout(() => online('sync'), document.hidden ? 10000 : 2300);
    }
  }

  // ---------- Before the first card ----------
  const dealStatus = (result) =>
    t(
      {
        signed: 'It’s a deal!|Affären är klar!|Договорились!',
        risk: 'Too risky, no deal|För riskabelt, ingen affär|Слишком рискованно, сделки нет',
        trust:
          'Trust is gone, no deal|Förtroendet är borta, ingen affär|Доверие потеряно, сделки нет',
        time: 'Time’s up, no deal|Tiden är ute, ingen affär|Время вышло, сделки нет',
        walk: 'Walked away, no deal|Någon gick, ingen affär|Кто-то ушёл, сделки нет',
      }[result] || 'Still talking|Ni pratar än|Разговор идёт',
    );
  const eventText = (event) =>
    list(
      'Nothing new;Surprise! Maya’s safety team has new questions. Maya’s risk +31;Surprise! Alex’s crew got another job. Alex’s risk +30;Surprise! The big boss loves this idea. Trust +8 for both;Surprise! The deadline just moved closer. Risk +19 for both;Surprise! The rival just called with a new offer. Maya’s trust −10|Inget nytt;Oj! Mayas säkerhetsteam har nya frågor. Mayas risk +31;Oj! Alex folk fick ett annat jobb. Alex risk +30;Oj! Högsta chefen gillar idén. Förtroende +8 för båda;Oj! Det blev bråttom. Risk +19 för båda;Oj! Konkurrenten ringde nyss med ett nytt bud. Mayas förtroende −10|Ничего нового;Сюрприз! У безопасников Майи новые вопросы. Риск Майи +31;Сюрприз! Команду Алекса забрали на другую работу. Риск Алекса +30;Сюрприз! Большому начальнику нравится идея. Доверие +8 у обоих;Сюрприз! Сроки сдвинули. Риск +19 у обоих;Сюрприз! Конкурент только что позвонил с новым предложением. Доверие Майи −10',
    )[event];
  const bonusTime = () =>
    t(
      'Bonus if you sign by round|Bonus om ni skriver på senast runda|Бонус, если подписать не позже раунда',
    );
  const privateName = () => t('Your secret limits|Dina hemliga gränser|Ваши тайные границы');
  const intelName = () => t('Clues|Ledtrådar|Подсказки');
  const moneyName = (seat) =>
    seat
      ? t('Maya’s top price|Mayas högsta pris|Предел цены для Майи')
      : t('Alex’s lowest price|Alex lägsta pris|Минимальная цена Алекса');
  const trustName = () => t('Trust|Förtroende|Доверие');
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
      `${icon('case', 18)}<strong>${scenarios(c)}</strong><small>${caseLabel()}</small>`,
      'title caseLink',
      'aria-haspopup="dialog"',
    );
  function openingWords(c) {
    const price = money(prices[c]);
    if (storyKind(c) === OVERCHARGED) {
      return t(
        `We’d love to keep you. It’s ${price} for the next year.|Vi vill gärna ha er kvar. Nästa år kostar det ${price}.|Мы очень хотим, чтобы вы остались. Следующий год стоит ${price}.`,
      );
    }
    if (storyKind(c) === AGAIN) {
      return t(
        `Welcome back! This year it’s ${price}.|Välkommen tillbaka! I år kostar det ${price}.|С возвращением! В этом году цена ${price}.`,
      );
    }
    if (c >= FIRST_TESTED_STORY) {
      const offer = t(
        `We can do this for ${price} a year.|Vi kan göra det för ${price} om året.|Наша цена — ${price} в год.`,
      );
      return `${testResult(c)} ${offer}`;
    }
    return list(
      `We can help all 120 people for ${price} a year, weekends too.;We can get all eight teams going for ${price} a year.;We can move your orders to the new system before October for ${price} a year.|Vi kan hjälpa alla 120 för ${price} per år, även på helgen.;Vi kan få i gång alla åtta team för ${price} per år.;Vi kan flytta era beställningar till det nya systemet före oktober för ${price} per år.|Поможем всем 120 сотрудникам за ${price} в год, и по выходным тоже.;Подключим все восемь команд за ${price} в год.;Перенесём заказы в новую систему до октября за ${price} в год.`,
    )[c];
  }
  const levelStars = (c) => '★'.repeat(storyLevel(c) + 1);
  // The mood is for everyone. The tip helps the person playing the seller.
  const situation = (c, seat) => markup`
    <div class="situation">
      <b>${situationName(c)}</b> <span class="level">${levelStars(c)} ${levelName(storyLevel(c))}</span>
      <p>${situationMood(c)}${seat !== BUYER && ` <em>${situationTip(c)}</em>`}</p>
    </div>`;
  function openingScene(c, rounds, seat = -1) {
    const goals = [
      t(
        'Wants to sell without losing money.|Vill sälja utan att gå back.|Хочет продать и не остаться в убытке.',
      ),
      t(
        'Wants it to work, at a price the team can pay.|Vill att det funkar till ett pris teamet har råd med.|Хочет, чтобы всё работало и хватило денег.',
      ),
    ];
    const lines = [openingWords(c), openLine(c)];
    const speaker = (k) => markup`
      <div class="caseSpeaker">
        ${portrait(k)}
        <div>
          <div class="caseIdentity">
            <b>${roleName(k)}</b>
            <strong>${side(k)}${seat === k && ` · ${youLabel()}`}</strong>
          </div>
          <div class="caseGoal">${goals[k]}</div>
          <blockquote>“${lines[k]}”</blockquote>
        </div>
      </div>`;
    return markup`
      <section class="caseScene">
        <div class="caseFacts">
          <b>${t('Starting price|Startpris|Начальная цена')} · ${perYear(prices[c])}</b>
          <b>${t('Rounds|Rundor|Раундов')} · ${rounds}</b>
        </div>
        <p>${c >= FIRST_TESTED_STORY ? metric(c) : brief(c)}</p>
        ${SIDES.map(speaker)}
        ${original().story ? situation(c, seat) : ''}
      </section>`;
  }
  function beforeTurn(state) {
    const isWatching = game.mode === WATCH_AI;
    // On a shared screen the seller reads the story first.
    const ownSeat = game.mode === SHARED_SCREEN ? SELLER : game.seat;
    const seat = isWatching ? -1 : ownSeat;
    const invitation = {
      [-1]: t('Can Alex win Maya over?|Kan Alex vinna över Maya?|Сможет ли Алекс убедить Майю?'),
      [SELLER]: t(
        'You’re Alex. Maya isn’t sure yet. Pick a card and answer her.|Du är Alex. Maya tvekar. Välj ett kort och svara henne.|Вы — Алекс. Майя пока сомневается. Выберите карту и ответьте ей.',
      ),
      [BUYER]: t(
        'You’re Maya. Alex talks first, then it’s your turn.|Du är Maya. Alex börjar prata, sedan är det din tur.|Вы — Майя. Сначала говорит Алекс, потом вы.',
      ),
    }[seat];
    return markup`
      <section class="caseSheet">
        <div class="seatTag">${icon('case', 18)}${caseLabel()}</div>
        <h1>${scenarios(state.c)}</h1>
        ${openingScene(state.c, cap(state), seat)}
        <div class="caseStart">
          <p>${invitation}</p>
          ${btn('takeSeat', icon('play', 16) + (isWatching ? t('Watch the game|Se spelet|Смотреть игру') : t('Let’s talk|Nu pratar vi|Начать разговор')), 'primary')}
        </div>
      </section>`;
  }
  function takeSeat() {
    if (!waitingForBrief()) {
      return;
    }
    game.showBrief = false;
    save();
    drawFromTop();
  }

  // ---------- The board ----------
  const titleDeal = (state) => markup`
    <div class="dealTitle flex line">
      <div class="flex">${caseButton(state.c)}<span>${perYear(cash(state))}</span></div>
      <b>${roundLabel()} ${Math.min(cap(state), 1 + Math.floor(state.log.length / 2))} / ${cap(state)}</b>
      ${btn('setup', icon('slider', 16) + modeName(record().mode) + icon('down', 14), 'gold')}
    </div>`;
  // The player's three secret limits, and whether the talk is still inside them.
  function limitRows(state, seat) {
    const secret = state.secret[seat];
    const priceLimit = money(cash(state, secret.money));
    return [
      {
        name: t('Price now|Pris nu|Цена сейчас'),
        value: money(cash(state)),
        limit: seat === BUYER ? atMost(priceLimit) : atLeast(priceLimit),
        broken: seat === BUYER ? state.rate > secret.money : state.rate < secret.money,
      },
      {
        name: riskName(seat),
        value: state.risk[seat],
        limit: atMost(secret.risk),
        broken: state.risk[seat] > secret.risk,
      },
      {
        name: trustOf(seat),
        value: state.trust[seat],
        limit: atLeast(secret.trust),
        broken: state.trust[seat] < secret.trust,
      },
    ];
  }
  function panel(state, seat) {
    const secret = state.secret[seat];
    if (!secret) {
      return '';
    }
    const isOwn = seat === viewer(state) && !state.over && !playback;
    const meter = ({ name, value, limit, broken }) => markup`
      <div class="meter ${broken ? 'danger' : ''}">
        <span>${name}</span><b>${value}</b><small>${limit}</small>
      </div>`;
    return markup`
      <div class="mandate">
        <div class="flex line">
          <b>${isOwn ? privateName() : `${t('Secret limits|Hemliga gränser|Тайные границы')} · ${firstName(seat)}`}</b>
          ${icon('target', 18)}
        </div>
        ${limitRows(state, seat).map(meter)}
        <div class="wish">
          ${icon('star', 13)}${t('Wish|Önskar|Желание')}: ${contractName(secret.priority)}<br>
          ${bonusTime()} ${secret.by}
        </div>
      </div>`;
  }
  // The four facts about the other side, in the order of the clue numbers.
  // Online, the server sends only the facts the player has found.
  function factTexts(state, seat) {
    const other = 1 - seat;
    const theirs = state.secret[other];
    const { facts } = state.secret[seat];
    return [
      `${moneyName(other)} · ${money(cash(state, theirs?.money ?? facts?.[0]))}`,
      `${t('Wishes for|Önskar|Желание')} · ${contractName(theirs?.priority ?? facts?.[1])}`,
      `${riskName(other)} · ${atMost(theirs?.risk ?? facts?.[2])}`,
      `${bonusTime()} ${theirs?.by ?? facts?.[3]}`,
    ];
  }
  function evidence(state, seat) {
    const other = 1 - seat;
    const { intel, reveals } = state.secret[seat];
    const facts = factTexts(state, seat);
    const spotted = reveals.map(
      (id) => markup`
        <article>
          ${nameDeal(other, id)}
          <p>${lineDeal(state, other, id, state.rate, state.term)}</p>
        </article>`,
    );
    return markup`
      <p>${t('What you found out|Det här vet du|Что вы узнали')} · ${intel.length}/4</p>
      ${intel.map((n) => `<article>${icon('check', 16)} ${facts[n]}</article>`)}
      <h3>${t('Cards you spotted|Kort du har sett|Карты, которые вы подсмотрели')}</h3>
      ${spotted.length ? spotted : '—'}
      <p>
        ${seat === BUYER ? t('Play Needs or Costs|Spela Behov eller Kostnader|Сыграйте «Нужды» или «Расходы»') : t('Play Ask or Benefit|Spela Fråga eller Nytta|Сыграйте «Вопрос» или «Пользу»')}
        ${t(' to find a new clue. Often you’ll spot one of their cards too.| för att få en ny ledtråd. Ofta ser du ett av motspelarens kort också.|, чтобы получить подсказку. Часто удаётся подсмотреть и карту соперника.')}
      </p>`;
  }
  const hasReply = (entry) => entry.rx >= 0;
  // What a player said in one turn: the reply to the card before it, then the card itself.
  function message(state, entry, previous) {
    const { rate: price, term: terms } = entry.after;
    const reply = hasReply(entry)
      ? `${replyFor(state, previous, entry.rx, entry.id, price, terms)} `
      : '';
    return reply + spokenCard(state, entry.i, entry.id, price, terms, !previous);
  }
  const messageAt = (state, k) => message(state, state.log[k], state.log[k - 1]);
  const lastMessage = (state) =>
    state.log.length ? messageAt(state, state.log.length - 1) : openLine(state.c);
  const playedCards = (entry) =>
    (hasReply(entry) ? `${responseNames()[entry.rx]} + ` : '') + nameDeal(entry.i, entry.id);
  // Shows who spoke last after a number of turns. Before the first turn that is the buyer.
  function speaker(state, turns = state.log.length) {
    const entry = state.log[turns - 1];
    const seat = entry?.i ?? BUYER;
    return markup`
      <div class="talk flex">
        ${portrait(seat)}
        <div>
          <div class="identity"><b>${roleName(seat)}</b> · ${side(seat)}</div>
          <blockquote>“${entry ? messageAt(state, turns - 1) : openLine(state.c)}”</blockquote>
          <div class="tag">${icon('chat', 16)}${entry ? playedCards(entry) : firstWordsLabel()}</div>
        </div>
      </div>`;
  }
  function dealBrief(state, seat) {
    box(
      privateName(),
      markup`
        ${panel(state, seat)}
        <p>${t('Only you can see these. Stay inside all three and get a signature. Get your star wish too and the deal is worth more to you.|Bara du ser dem. Håll dig inom alla tre och få en underskrift. Går önskan vid stjärnan också igenom blir affären mer värd för dig.|Их видите только вы. Не выходите за все три и получите подпись. Если исполнится и желание со звездой, сделка станет выгоднее.')}</p>
        <details>
          <summary>${caseLabel()}</summary>
          ${openingScene(state.c, cap(state), seat)}
        </details>
        ${btn('help', howLabel(), 'secondary')}`,
    );
  }
  function sceneGoals(c) {
    if (c < FIRST_TESTED_STORY) {
      return [
        t(
          'Show why it’s worth the price.|Visa varför det är värt priset.|Показать, что это стоит своих денег.',
        ),
        t(
          'Make sure it works and you can afford it.|Se till att det funkar och att ni har råd.|Убедиться, что всё работает и денег хватит.',
        ),
      ];
    }
    const value = money(deals[c][8]);
    return [
      t(
        `Show how this could be worth ${value} a year.|Visa hur det kan bli värt ${value} per år.|Покажите, откуда возьмётся выгода в ${value} за год.`,
      ),
      t(
        'Make sure it works for everyone and fits your budget.|Se till att det fungerar för alla och ryms i budgeten.|Проверьте, что это сработает для всех и денег хватит.',
      ),
    ];
  }
  function sceneFacts(state) {
    const situationLabel = state.story ? `<b>${situationName(state.c)}</b> · ` : '';
    const facts =
      state.c >= FIRST_TESTED_STORY
        ? `${t('Test result|Testresultat|Итог теста')} · ${metric(state.c)}`
        : brief(state.c);
    return situationLabel + facts;
  }
  // The line that the latest one answers.
  function wordsBefore(state) {
    const previous = state.log.at(-2);
    return previous
      ? spokenCard(state, previous.i, previous.id, previous.after.rate, previous.after.term, false)
      : openLine(state.c);
  }
  function disposition(state, seat) {
    const latest = state.log.at(-1);
    const speakingSeat = latest?.i ?? BUYER;
    const goals = sceneGoals(state.c);
    const playerTag = (k) => {
      if (k === seat) {
        return ` · ${youLabel()}`;
      }
      return game.mode === COMPUTER ? ` · ${t('AI|AI|ИИ')}` : '';
    };
    const party = (k) => markup`
      <div class="party flex ${seat === k ? 'isYou' : ''}">
        ${portrait(k)}
        <div>
          <div class="seatTag">${side(k)}${playerTag(k)}</div>
          <h2>${roleName(k)}</h2>
          <p>${goals[k]}</p>
        </div>
      </div>`;
    const earlierWords = () =>
      `<div class="lastWords"><b>${firstName(1 - speakingSeat)}</b> “${wordsBefore(state)}”</div>`;
    return markup`
      <section class="scene">
        ${party(SELLER)}
        <div class="exchange">
          ${latest ? earlierWords() : ''}
          <div class="seatTag">
            ${roleName(speakingSeat)} · ${latest ? nameDeal(latest.i, latest.id) : firstWordsLabel()}
          </div>
          <blockquote>“${lastMessage(state)}”</blockquote>
          <div class="metric">${sceneFacts(state)}</div>
        </div>
        ${party(BUYER)}
      </section>`;
  }

  // ---------- Cards in the hand ----------
  // More trust is good and more risk is bad.
  function changeClass(change, moreIsBetter) {
    if (!change) {
      return '';
    }
    return change > 0 === moreIsBetter ? 'improve' : 'worsen';
  }
  function impacts(seat, effect) {
    const cell = (name, change, moreIsBetter) => markup`
      <div>
        <span>${name}</span>
        <b class="${changeClass(change, moreIsBetter)}">${plus(change)}</b>
      </div>`;
    return markup`
      <div class="impacts">
        ${cell(trustOf(1 - seat), effect.trust, true)}
        ${cell(riskName(seat), effect.mine, false)}
        ${cell(riskName(1 - seat), effect.other, false)}
      </div>`;
  }
  // Why a card does something special right now.
  function effectSignal(effect, c) {
    if (effect.twist) {
      return '! ' + twistName(c);
    }
    if (effect.combo) {
      return '✦ ' + t('Great match|Bra ihop|Отлично сочетается');
    }
    return effect.pressure ? t('Too pushy|För påträngande|Слишком напористо') : '';
  }
  // Both the list of all cards and a live hand use the same face and effect calculations.
  function intentFace(state, seat, id, reply, price, terms) {
    const stack = faceStack(id);
    const effect = intentEffect(state, seat, id, reply, terms, price);
    const signal = effectSignal(effect, state.c);
    return markup`
      ${cardArt(seat, id, stack)}
      <div class="paper">
        <div class="suit">${isLuckCard(id) ? t('Luck card|Turkort|Карта удачи') : suit(seat, stack)}</div>
        <strong>${nameDeal(seat, id)}</strong>
        <div class="script">“${lineDeal(state, seat, id, price, terms)}”</div>
        ${signal && `<div class="signal ${effect.twist ? 'twist' : ''}">${signal}</div>`}
        ${cardRule(state, seat, id)}
        ${impacts(seat, effect)}
      </div>`;
  }
  // A new card flips over once, not every time the board is drawn again.
  let flippedCard = '';
  function flipsNow(state, id) {
    const turnKey = [state.c, state.log.length, id].join();
    if (flippedCard === turnKey) {
      return false;
    }
    flippedCard = turnKey;
    return true;
  }
  function handCard(state, seat, id, place) {
    const { offset, fromChosen } = place;
    const isChosen = id === choiceId;
    const isNew = state.secret[seat].fresh === id;
    const flips = isNew && flipsNow(state, id);
    // Only a price card follows the price and terms being picked.
    const isPriceCard = !isLuckCard(id) && which(id) === PRICE;
    const [price, terms] = isPriceCard ? [rate, term] : [state.rate, state.term];
    const rank = isLuckCard(id) ? '✦' : String((id % 10) + 1).padStart(2, '0');
    const sideOfChosen = fromChosen < 0 ? 'beforePick' : 'afterPick';
    return btn(
      'intent',
      markup`
        ${intentFace(state, seat, id, answer, price, terms)}
        ${flips && '<i class="cardBack"></i>'}
        ${isNew && `<span class="fresh">${t('New|Nytt|Новая')}</span>`}
        <span class="rank ">${rank}</span>
        <span class="rank other" aria-hidden="true">${rank}</span>
        ${isChosen && `<div class="tick">${icon('check', 16)}</div>`}`,
      `card actionFace ${flips ? 'flipIn ' : ''}${isLuckCard(id) ? 'lucky ' : ''}suit${faceStack(id)} ${isChosen ? 'chosen' : sideOfChosen}`,
      `${num(id)} ${pressed(isChosen)} style="--pos:${offset};--drop:${offset * offset};--far:${Math.abs(fromChosen)};--z:${10 - Math.abs(fromChosen)}"`,
    );
  }
  function fan(state, seat, hand) {
    const middle = (hand.length - 1) / 2;
    const chosenAt = hand.indexOf(choiceId);
    return markup`
      <div class="spread" style="--steps:${Math.max(1, hand.length - 1)}">
        ${hand.map((id, k) =>
          handCard(state, seat, id, { offset: k - middle, fromChosen: k - chosenAt }),
        )}
      </div>`;
  }
  // Below this width the hand is a row to swipe through. The fan's sizes match mandate.css.
  const FAN_MIN_SCREEN = 1100;
  const FAN_PADDING = 24;
  const FAN_GAP = 10;
  const HOVER_MARGIN = 12;
  // The fanned card whose open part is under the mouse.
  function cardUnder(ev, hand, cards) {
    const area = hand.getBoundingClientRect();
    const size = cards[0].offsetWidth;
    const step = Math.min(
      (area.width - size - FAN_PADDING) / Math.max(1, cards.length - 1),
      size + FAN_GAP,
    );
    const middle = (cards.length - 1) / 2;
    const center = (k) => area.left + area.width / 2 + (k - middle) * step;
    const covers = (k) => Math.abs(ev.clientX - center(k)) <= size / 2;
    const chosenAt = cards.findIndex((card) => card.classList.contains('chosen'));
    if (chosenAt >= 0 && covers(chosenAt)) {
      return cards[chosenAt];
    }
    // The card nearest the chosen one lies on top, so it is the first match going outwards.
    const direction = ev.clientX < center(chosenAt) ? -1 : 1;
    for (let k = chosenAt + direction; cards[k]; k += direction) {
      if (covers(k)) {
        return cards[k];
      }
    }
    return null;
  }
  function hoveredCard(ev) {
    const hand = ev.pointerType === 'mouse' && ev.target.closest?.('.spread');
    const cards = hand ? [...hand.querySelectorAll('.actionFace')] : [];
    if (!cards.length || innerWidth <= FAN_MIN_SCREEN) {
      return null;
    }
    const card = cardUnder(ev, hand, cards);
    const edges = card?.getBoundingClientRect();
    const isOutside =
      edges && (ev.clientY < edges.top - HOVER_MARGIN || ev.clientY > edges.bottom + HOVER_MARGIN);
    return isOutside ? null : card;
  }
  function tiltTowards(ev, card) {
    const edges = card.getBoundingClientRect();
    const x = clamp((ev.clientX - edges.left) / edges.width, 0, 1);
    const y = clamp((ev.clientY - edges.top) / edges.height, 0, 1);
    for (const [name, value] of [
      ['--ty', `${(x - 0.5) * 9}deg`],
      ['--tx', `${(0.5 - y) * 7}deg`],
      ['--gx', `${100 * x}%`],
      ['--gy', `${100 * y}%`],
    ]) {
      card.style.setProperty(name, value);
    }
  }
  // Sweeping the mouse over the hand lifts the card whose open part is under it, like running a thumb along real cards.
  // Working from the open parts, not from what is on top, lets you move on to the next card without leaving the hand.
  function sweep(ev) {
    const over = hoveredCard(ev);
    for (const card of document.querySelectorAll('.spread .peek,.spread .shine')) {
      if (card !== over) {
        card.classList.remove('peek', 'shine');
      }
    }
    if (!over) {
      return;
    }
    over.classList.add('peek', 'shine');
    if (!reduced()) {
      tiltTowards(ev, over);
    }
  }
  function liftFocusedCard(ev) {
    if (!ev.target.matches?.('.spread .actionFace:focus-visible')) {
      return;
    }
    for (const card of document.querySelectorAll('.spread .peek')) {
      card.classList.remove('peek');
    }
    ev.target.classList.add('peek');
  }

  // ---------- Choosing a move ----------
  const stackOf = (secret, stack) => (stack === LUCK ? secret.bonus : secret.hand[stack]);
  // The seller's card 4 opens with a discount, so it is never the first suggestion.
  const DISCOUNT_CARD = 4;
  function suggestedCard(hand, seat) {
    const middle = Math.floor(hand.length / 2);
    return hand[middle] === DISCOUNT_CARD && seat === SELLER
      ? (hand[middle - 1] ?? hand[middle + 1])
      : hand[middle];
  }
  // The choice from the last drawing can be gone: the card was played, or another stack is open.
  function keepChoiceValid(secret, seat) {
    if (group === LUCK && !secret.bonus.length) {
      group = 0;
    }
    const hand = stackOf(secret, group);
    if (!hand.includes(choiceId)) {
      choiceId = suggestedCard(hand, seat);
    }
  }
  function replyRow(state, previous) {
    const answered = answer !== NO_REPLY;
    const reply = (name, k) =>
      btn(
        'rx',
        markup`
          <b>${icon(['target', 'check', 'case'][k], 16)}${name}</b>
          <span>${replyFor(state, previous, k, choiceId, rate, term)}</span>`,
        'rx',
        `${num(k)} ${pressed(answer === k)}`,
      );
    return markup`
      <div id="responses" class="reactionRow ${answered ? 'answered' : 'unanswered'}">
        <h2>
          <i>${answered ? icon('check', 16) : 1}</i>
          ${t('Respond|Svara|Ответьте')}
          <small>${answered ? t('Reply chosen|Svar valt|Ответ выбран') : t('Pick one|Välj ett|Выберите один')}</small>
        </h2>
        <div class="reactions">${responseNames().map(reply)}</div>
      </div>`;
  }
  function stackButton(secret, seat, stack) {
    const isLuck = stack === LUCK;
    const holdsNewCard = secret.fresh != null && stack === which(secret.fresh);
    return btn(
      'suit',
      markup`
        ${isLuck ? icon('star', 24) : art(seat, stack)}
        <b>${isLuck ? luckCardsLabel() : suit(seat, stack)}</b>
        <small>${stackOf(secret, stack).length}</small>
        ${holdsNewCard && `<span class="freshDot" title="${t('New card|Nytt kort|Новая карта')}"></span>`}`,
      'pile suit' + stack,
      `${num(stack)} ${pressed(group === stack)}`,
    );
  }
  const termsLabel = () => t('Terms|Villkor|Условия');
  const pricePicker = (state, label) =>
    picker(
      'rate',
      [100, 95, 90, 85, 80].map((price) => [price, money(cash(state, price))]),
      rate,
      label,
    );
  const termsPicker = () =>
    picker(
      'term',
      [0, 1].map((terms) => [terms, contractName(terms)]),
      term,
      termsLabel(),
    );
  const bidFields = (state, seat) => markup`
    <div class="bidFields">
      <label>${priceLabel()}${pricePicker(state, moneyName(seat))}</label>
      <label>${termsLabel()}${termsPicker()}</label>
    </div>`;
  // Points new players to the planning screen until they have opened it once.
  function planNudge(state, seat) {
    if (localStorage.getItem('parley-planned') || state.log.length >= 3) {
      return '';
    }
    const they = firstName(1 - seat);
    const advice = t(
      `Try it in What if? first and see how ${they} might answer.|Prova i Tänk om? först och se vad ${they} kan svara.|Сначала проверьте в «А что, если?» и посмотрите, что могут ответить.`,
    );
    return markup`
      <button data-act="testMove" class="planNudge">
        ${icon('map', 18)}<span><b>${t('Not sure what to say?|Osäker på vad du ska säga?|Не знаете, что сказать?')}</b> ${advice}</span>
      </button>`;
  }
  function playButton(canPlay) {
    return canPlay
      ? btn(
          'commit',
          icon('play', 16) + t('Play turn|Spela drag|Сыграть ход'),
          'primary',
          busy ? 'disabled' : '',
        )
      : btn(
          'needReply',
          icon('chat', 18) + t('Choose a reply first|Välj ett svar först|Сначала выберите ответ'),
          'primary goReply',
          'aria-controls="responses"',
        );
  }
  function moveBox(seat, previous, canPlay) {
    const listenButton = () =>
      btn('listen', icon('chat', 15) + nameDeal(seat, LISTEN), 'gold', canPlay ? '' : 'disabled');
    return markup`
      <div class="moveBox">
        ${!canPlay && `<div class="prompt" role="status">${t('Pick 1 of 3 replies to unlock Play turn.|Välj ett av tre svar för att spela ditt drag.|Выберите один из трёх ответов, чтобы сыграть ход.')}</div>`}
        ${playButton(canPlay)}
        <div class="below flex line">
          ${btn('walk', nameDeal(seat, WALK_AWAY), 'gold')}
          ${previous && previous.id !== LISTEN ? listenButton() : ''}
        </div>
      </div>`;
  }
  function turnChoices(state, seat) {
    const secret = state.secret[seat];
    const previous = state.log.at(-1);
    warmArt(seat, catalog(secret));
    keepChoiceValid(secret, seat);
    const canPlay = !previous || answer !== NO_REPLY;
    const stacks = secret.bonus.length ? [...suits, LUCK] : suits;
    const spotted = secret.reveals.length ? `✦ ${secret.reveals.length}` : '';
    return markup`
      ${planNudge(state, seat)}
      ${previous ? replyRow(state, previous) : ''}
      <section class="handArea">
        <div class="playhead flex line">
          <h2>
            <i>${previous ? 2 : 1}</i>
            ${seat === BUYER ? buyerSide() : sellerSide()} · ${catalog(secret).length}
          </h2>
          <div class="rule"></div>
          ${btn('testMove', icon('map', 17) + whatIfLabel(), 'gold testMove')}
          ${btn('academy', icon('cards', 17) + academyTitle(), 'gold')}
          ${btn('history', icon('history', 16) + chatLabel(), 'gold')}
        </div>
        <div class="field">
          <div class="piles">${stacks.map((stack) => stackButton(secret, seat, stack))}</div>
          ${fan(state, seat, stackOf(secret, group))}
          <div class="controlRail">
            ${panel(state, seat)}
            <div class="flex line">
              ${btn('intel', `${icon('chat', 16)}${intelName()} · ${secret.intel.length}/4  ${spotted}`, 'gold')}
              ${btn('brief', icon('target', 16) + privateName(), 'gold')}
            </div>
            ${lightRow(state)}
            ${which(choiceId) === PRICE && bidFields(state, seat)}
            ${moveBox(seat, previous, canPlay)}
          </div>
        </div>
      </section>`;
  }

  // ---------- News on the board ----------
  function effectLine(seat, effect, c) {
    const signal = effectSignal(effect, c);
    const changes = [
      `${trustOf(1 - seat)} ${plus(effect.trust)}`,
      `${riskName(seat)} ${plus(effect.mine)}`,
      `${riskName(1 - seat)} ${plus(effect.other)}`,
    ];
    return (signal && signal + ' · ') + changes.join('  /  ');
  }
  // Tell both players how a luck card turned out and when an old trick catches up.
  function luckNote(state, k) {
    const entry = state.log[k];
    const rule = state.cards && entry ? ruleOf(entry.i, entry.id) : null;
    const note = (tone, sign, title, text) => markup`
      <div class="luckNote ${tone}"><i>${sign}</i><span><b>${title}</b> ${text}</span></div>`;
    const luckResult = () =>
      note(
        entry.luck ? 'good' : 'bad',
        entry.luck ? '☀' : '☁',
        `${nameDeal(entry.i, entry.id)}: ${luckLine(entry.i, entry.id, entry.luck)}`,
        fxWords(entry.i, rule.luck[entry.luck ? 1 : 2]),
      );
    const caughtTrick = (id) =>
      note(
        'bad',
        '↩',
        `${nameDeal(entry.i, id)}: ${t('the trick caught up.|tricket slog tillbaka.|уловка аукнулась.')}`,
        fxWords(entry.i, ruleOf(entry.i, id)?.later),
      );
    return markup`
      ${rule?.luck && entry.luck != null ? luckResult() : ''}
      ${(entry?.late || []).map(caughtTrick)}`;
  }
  function luckNews(state, seat) {
    const turns = state.log.length;
    const fresh = state.secret[seat]?.fresh;
    const drewCard = fresh != null && state.turn === seat && turns > 1;
    return markup`
      ${turns > 1 && luckNote(state, turns - 2)}
      ${turns > 0 && luckNote(state, turns - 1)}
      ${
        drewCard &&
        `<div class="drew">${icon('cards', 16)} ${t('You drew a new card|Du drog ett nytt kort|Вы взяли новую карту')}: <b>${nameDeal(seat, fresh)}</b></div>`
      }`;
  }
  const warning = (text) => `<div class="warning">${text}</div>`;
  // Only the player in trouble may see the exact limit.
  function crisisText(state, seat, inTrouble) {
    if (inTrouble !== seat) {
      return t(
        `${firstName(inTrouble)} is about to give up. Help bring that risk down.|${firstName(inTrouble)} är på väg att ge upp. Hjälp till att sänka risken.|${russianName(inTrouble)} вот-вот откажется. Помогите снизить риск.`,
      );
    }
    if (state.turn !== seat) {
      return t(
        'Your risk is too high. You’ll get one turn to fix it.|Din risk är för hög. Du får ett drag på dig att fixa det.|Ваш риск слишком высок. У вас будет один ход, чтобы это исправить.',
      );
    }
    const limit = state.secret[seat].risk;
    return t(
      `Too risky! Get your risk down to ${limit} or less this turn, or the deal is off.|För riskabelt! Få ner din risk till ${limit} eller lägre i det här draget, annars spricker affären.|Слишком рискованно! Снизьте свой риск до ${limit} или ниже этим ходом, иначе сделка сорвётся.`,
    );
  }
  // The rescue puzzle starts here, and its own advice replaces the usual news.
  const PUZZLE_START = 4;
  function boardNews(state, seat) {
    if (state.challenge && state.log.length === PUZZLE_START) {
      return warning(
        `${icon('star', 14)} ${challengeName()} · ${t('Cut your risk by at least 14 this turn. Then find a price Maya can pay.|Sänk din risk med minst 14 i det här draget. Hitta sedan ett pris som Maya har råd med.|Снизьте свой риск минимум на 14 этим ходом. Потом найдите цену, которая по карману Майе.')}`,
      );
    }
    const { event } = state.log.at(-1) ?? {};
    return markup`
      ${event ? warning(eventText(event)) : ''}
      ${luckNews(state, seat)}
      ${SIDES.filter((k) => state.crisis[k]).map((k) => warning(crisisText(state, seat, k)))}`;
  }
  // The other side asked for a signature: sign, or see what is still in the way.
  function signingCall(state, seat, canSign) {
    if (canSign) {
      return markup`
        <div class="sign flex line">
          <b>${money(cash(state))} · ${contractName(state.term)}</b>
          ${btn('sign', icon('check') + nameDeal(seat, ACCEPT), 'primary')}
        </div>`;
    }
    const obstacles = [...new Set(gates(visible(state, seat)).map(gateName))].join(', ');
    return warning(
      `${t('You can’t sign yet. Sort out: |Det går inte att skriva på än. Lös först: |Подписать пока нельзя. Сначала решите: ')}${obstacles || t('something on the other side. Ask what’s wrong|något hos motparten. Fråga vad som är fel|что-то смущает другую сторону. Спросите, что не так')}.`,
    );
  }
  function boardDeal(state, seat) {
    const previous = state.log.at(-1);
    const askedToSign = previous?.kind === CLOSING;
    // Online, only the server knows both hands, so it says whether signing is possible.
    const canSign = state.canAccept ?? (askedToSign && !gates(state).length);
    const isMyTurn = seat === state.turn;
    const isLastTurn = state.log.length === 2 * state.limit - 1;
    const waiting = () => markup`
      <div class="waitingMove"><i></i><i></i><i></i> ${t('Waiting for|Väntar på|Ожидаем')} ${roleName(state.turn)}…</div>`;
    return markup`
      ${isLastTurn && !canSign && warning(t('This is the last turn, and there’s nothing to sign. Next time, ask a little earlier.|Det här är sista draget och det finns inget att skriva på. Fråga lite tidigare nästa gång.|Это последний ход, а подписывать нечего. В следующий раз попросите подпись чуть раньше.'))}
      ${boardNews(state, seat)}
      ${disposition(state, seat)}
      ${askedToSign && isMyTurn ? signingCall(state, seat, canSign) : ''}
      ${isMyTurn ? turnChoices(state, seat) : waiting()}`;
  }

  // ---------- The result ----------
  // One thing to remember from the match, taken from what actually happened.
  function takeaway(state) {
    if (state.over === 'trust') {
      return lostTrustLesson(state);
    }
    if (state.over === 'risk') {
      const who = firstName(state.failed);
      return t(
        `It got too scary for ${who}. When risk climbs, play it safe or show proof before anything else.|Det blev för läskigt för ${who}. När risken stiger: ta det lugnt eller visa bevis först av allt.|${russianNameTo(state.failed)} стало слишком страшно. Когда риск растёт, сначала осторожность и факты, остальное потом.`,
      );
    }
    if (goodWalk(state)) {
      const knewTheLimit = state.secret[state.log.at(-1).i].intel.includes(0);
      return knewTheLimit
        ? t(
            'No price could work for both, and you found out before wasting time. Leave as friends, and they may call you next year.|Inget pris kunde passa båda, och det kom ni på utan att slösa tid. Skiljs som vänner, så kanske telefonen ringer nästa år.|Ни одна цена не подошла бы обоим, и вы поняли это вовремя. Расстались друзьями, а значит, через год вам могут позвонить.',
          )
        : t(
            'Right move, lucky guess! Next time, find out the other side’s price limit before you leave.|Rätt drag, men en chansning! Ta reda på motpartens prisgräns innan du går nästa gång.|Верно, но наугад! В следующий раз сначала узнайте предел цены другой стороны.',
          );
    }
    const [seller, buyer] = state.secret ?? [];
    const pricesFit = !seller || !buyer || canAgree(seller.money, buyer.money);
    if (!pricesFit) {
      return t(
        'No price could have worked here. Find the other side’s limit early, and leave as friends when nothing fits.|Inget pris hade fungerat här. Ta reda på motpartens gräns tidigt och skiljs som vänner när inget passar.|Здесь не подошла бы ни одна цена. Узнавайте предел заранее и расставайтесь друзьями, если ничего не сходится.',
      );
    }
    if (state.over === 'time') {
      return t(
        'So close! Ask to sign while there’s still a turn left to say yes.|Så nära! Be om underskrift medan det finns ett drag kvar att säga ja på.|Почти получилось! Просите подпись, пока остаётся ход, чтобы сказать «да».',
      );
    }
    if (state.over === 'walk') {
      const leaver = state.log.at(-1).i;
      return t(
        `${firstName(leaver)} left the table. Sometimes that’s right, but try one more question first.|${firstName(leaver)} lämnade bordet. Ibland är det rätt, men prova en fråga till först.|${russianName(leaver)} уходит из-за стола. Иногда это верно, но сначала задайте ещё один вопрос.`,
      );
    }
    return signedLesson(state);
  }
  function lostTrustLesson(state) {
    const lost = state.failed ?? BUYER;
    const loser = firstName(lost);
    const pusher = firstName(1 - lost);
    return state.log.some((entry) => entry.pressure)
      ? t(
          `${pusher} pushed too soon and ${loser} said no. Next time, show some proof before you push.|${pusher} pressade på för tidigt och ${loser} sa nej. Visa bevis innan du trycker på nästa gång.|${russianNameTo(lost)} не понравился напор. В следующий раз сначала покажите факты, а потом настаивайте.`,
        )
      : t(
          `${loser} stopped believing it. A good question or “I hear you” wins trust back.|${loser} slutade tro på det. En bra fråga eller ”Jag hör dig” bygger upp förtroendet igen.|${russianName(lost)} больше не верит. Хороший вопрос или «Понимаю» возвращают доверие.`,
        );
  }
  function signedLesson(state) {
    const { share } = scoreDeal(state);
    const winner = share[SELLER] >= 50 ? SELLER : BUYER;
    const me = hasOwnSeat() && !playback ? game.seat : SELLER;
    if (state.log.some((entry) => entry.before.crisis.some(Boolean))) {
      return t(
        'Nice save! It nearly fell apart, and you calmed things down in time.|Snyggt räddat! Det höll på att spricka, men ni lugnade ner det i tid.|Отлично выкрутились! Всё чуть не сорвалось, но вы успели всех успокоить.',
      );
    }
    if (!askedFirst(state, me)) {
      return t(
        `${firstName(me)} talked price before asking a single question. Ask first next time. You may not need the discount.|${firstName(me)} pratade pris innan en enda fråga var ställd. Fråga först nästa gång. Rabatten kanske inte behövs.|${russianName(me)} говорит о цене, не задав ни одного вопроса. В следующий раз сначала спросите: вдруг скидка и не нужна.`,
      );
    }
    if (share[winner] >= 65) {
      return t(
        `${firstName(winner)} got most of the pie. Leave the other side a bigger slice and you both score more.|${firstName(winner)} fick det mesta av kakan. Ge motparten en större bit, så får båda fler poäng.|${russianNameTo(winner)} досталась почти вся выгода. Поделитесь, и очков станет больше у обоих.`,
      );
    }
    return t(
      'You asked first and talked price later. That’s how good deals happen, in real life too.|Du frågade först och pratade pris sedan. Så blir det bra affärer, på riktigt också.|Сначала вопрос, потом цена. Так и получаются хорошие сделки, и в жизни тоже.',
    );
  }
  const splitBar = (sellerShare) =>
    `<div class="split"><div style="width:${sellerShare}%"></div></div>`;
  function signedResult(state, { share, gain, total }) {
    const half = (seat) => `<b>${side(seat)} ${share[seat]}% · ${money(gain[seat])}</b>`;
    return markup`
      <div class="flex line">${SIDES.map(half)}</div>
      ${splitBar(share[SELLER])}
      <p>${t('Won together|Vunnet ihop|Выгода на двоих')} ${money(total)} · ${perYear(cash(state))} · ${contractName(state.term)}</p>`;
  }
  function trickNote(state) {
    const count = tricks(state).length;
    return markup`
      <p class="lesson"><b>${t('Tricks used|Använda trick|Уловки')}: ${count} · −${TRICK_COST * count}.</b> ${t('They work once. People remember them.|De funkar en gång. Folk minns dem.|Срабатывают один раз. А помнят их долго.')}</p>`;
  }
  const isBigMoment = (entry) =>
    entry.before.crisis.some(Boolean) ||
    entry.after.crisis.some(Boolean) ||
    entry.pressure ||
    entry.after.over;
  function bigMoments(state) {
    const moments = [...state.log.keys()].filter((k) => isBigMoment(state.log[k]));
    const jump = (k) =>
      btn(
        'seek',
        `${icon('play', 12)}${k + 1} · ${nameDeal(state.log[k].i, state.log[k].id)}`,
        'secondary',
        num(k),
      );
    return markup`
      ${moments.length > 0 && `<p>${t('Jump to a big moment|Hoppa till ett viktigt ögonblick|Перейти к важному моменту')}</p>`}
      <div class="actions flex">${moments.slice(-4).map(jump)}</div>`;
  }
  function recap(state) {
    const score = scoreDeal(state);
    const leftWisely = goodWalk(state);
    const isWin = state.signed || leftWisely;
    const noDeal = () =>
      `<p>${t('No deal means zero points for both.|Ingen affär ger noll poäng till båda.|Без сделки у обоих ноль очков.')}</p>`;
    return markup`
      <div class="summary">
        ${state.challenge ? btn('challenge', icon('restart', 16) + challengeName(), 'gold') : ''}
        <h1>
          ${leftWisely ? t('Good call!|Rätt beslut!|Верное решение!') : dealStatus(state.over)}
          ${isWin ? ` · ${score.points}/100` : ''}
        </h1>
        <p class="takeaway">${takeaway(state)}</p>
        ${state.signed && tricks(state).length ? trickNote(state) : ''}
        ${
          state.story && !state.challenge
            ? `<p class="lesson"><b>${situationName(state.c)}.</b> ${situationTip(state.c)}</p>`
            : ''
        }
        ${isWin && hasOwnSeat() && !playback ? `<p class="progress">${progressText()}</p>` : ''}
        ${state.signed ? signedResult(state, score) : ''}
        ${isWin ? '' : noDeal()}
        ${ribbons(achievements(state))}
        <div class="actions flex">
          ${scoreButton(record())}
          ${btn('leader', ranking(), 'gold')}
        </div>
        <div class="actions flex">
          ${btn('quick', icon('play', 16) + t('Play again|Spela igen|Сыграть ещё'), 'primary')}
          ${btn('watch', icon('history') + t('Watch it again|Se matchen igen|Посмотреть ещё раз'), 'secondary')}
        </div>
        <details class="numbers">
          <summary>${t('See everyone’s secrets|Se allas hemligheter|Раскрыть все секреты')}</summary>
          <div class="ends">${SIDES.map((seat) => panel(state, seat))}</div>
          <p>
            ${t('Cards played|Spelade kort|Сыграно карт')} · ${side(SELLER)} ${state.count[SELLER]} / ${side(BUYER)} ${state.count[BUYER]}
          </p>
        </details>
        ${bigMoments(state)}
        <div class="actions flex">${btn('setup', t('Change the game|Ändra spelet|Другая партия'), 'gold')}</div>
      </div>`;
  }

  // ---------- Watching a match ----------
  // The state before a turn, as far as the effect of a card depends on it.
  const stateBefore = (state, k) => ({
    ...state.log[k].before,
    c: state.c,
    story: state.story,
    cards: state.cards,
    log: state.log.slice(0, k),
  });
  const effectAt = (state, k, reply) => {
    const { i, id, after } = state.log[k];
    return intentEffect(stateBefore(state, k), i, id, reply, after.term, after.rate);
  };
  function explainEvent(state, k) {
    const entry = state.log[k];
    const { before, after } = entry;
    const levels = (seat) =>
      `${riskName(seat)} ${before.risk[seat]} → ${after.risk[seat]} · ${trustOf(seat)} ${before.trust[seat]} → ${after.trust[seat]}`;
    return markup`
      ${
        entry.id >= ACCEPT
          ? dealStatus(after.over)
          : effectLine(entry.i, effectAt(state, k, entry.rx), state.c)
      }
      ${entry.event ? `<p>${eventText(entry.event)}</p>` : ''}
      ${luckNote(state, k)}
      <p>${SIDES.map(levels).join('<br>')}</p>`;
  }
  function transportTitle() {
    if (playback) {
      return replayLabel();
    }
    return game.model
      ? modelLabel(game.model)
      : t('Computer against computer|Dator mot dator|Компьютер против компьютера');
  }
  function transportExit(isLiveModel) {
    if (playback) {
      return btn('exitWatch', t('Exit|Stäng|Выйти'), 'gold');
    }
    return isLiveModel
      ? btn('disconnect', t('Disconnect|Koppla från|Отключить'), 'gold')
      : btn('setup', newGameLabel(), 'gold');
  }
  function transport(isLiveModel) {
    const step = (act, sign, label, isDisabled) =>
      btn(act, sign, '', `${labelled(label)} ${isDisabled ? 'disabled' : ''}`);
    return markup`
      <div class="transport flex line">
        <b>${transportTitle()}</b>
        <div class="flex">
          ${playback ? step('prev', '◀', t('Back|Tillbaka|Назад'), playback.pos === 0) : ''}
          ${btn('pause', paused ? t('Play|Spela|Пуск') : t('Pause|Paus|Пауза'), 'secondary')}
          ${step('next', '▶', t('Next|Nästa|Дальше'), thinking)}
          ${btn('speed', speed + '×')}
        </div>
        ${transportExit(isLiveModel)}
      </div>`;
  }
  function filmFrame(state, k) {
    const entry = state.log[k];
    const { i: seat, id } = entry;
    return markup`
      <div class="stage step1 story" key="${k}">
        <div class="actor land">
          ${art(seat, PERSON)}
          <h2>${roleName(seat)}</h2>
          ${side(seat)}
        </div>
        <div class="focus">
          <div class="kicker">${k + 1} · ${playedCards(entry)}</div>
          <blockquote>“${messageAt(state, k)}”</blockquote>
          <div class="explain">${explainEvent(state, k)}</div>
        </div>
        <div class="card">
          ${cardArt(seat, id, Math.min(entry.kind, CLOSING))}
          <div class="paper">
            <strong>${nameDeal(seat, id)}</strong>
            <span>${money(cash(state, entry.after.rate))}</span>
          </div>
        </div>
      </div>`;
  }
  const replayEnd = (state) => markup`
    <div class="actions flex">
      ${btn('exitWatch', backToGameLabel(), 'secondary')}
      ${btn('fromStart', replayLabel(), 'primary')}
    </div>
    ${state.over ? recap(state) : ''}`;
  const reconnectNote = () =>
    warning(
      `${apiError || t('Reconnect to continue.|Anslut för att fortsätta.|Подключитесь для продолжения.')} ${btn('resumeKey', t('Connect|Anslut|Подключить'), 'gold')}`,
    );
  function story(state) {
    const pos = playback ? playback.pos : state.log.length - 1;
    if (playback && pos >= state.log.length) {
      return record().publicView ? publicEnd(record()) : replayEnd(state);
    }
    const isLiveModel = !playback && game.model && !state.over;
    const hasTurn = !!state.log[pos];
    const isReplayedTurn = playback && hasTurn;
    const retry = () => markup`
      <div class="actions flex">
        ${btn('retryMove', icon('restart', 16) + t('Replay from this turn|Spela från detta drag|Переиграть с этого хода'), 'secondary', num(pos))}
      </div>`;
    return markup`
      ${transport(isLiveModel)}
      ${isLiveModel && (apiError || !sessionKey) ? reconnectNote() : ''}
      ${hasTurn ? filmFrame(state, pos) : speaker(state, 0)}
      ${isReplayedTurn ? studyStrip(state, pos) : ''}
      ${isReplayedTurn && state.over && state.openingHands ? retry() : ''}
      ${thinking && `<div class="waitingMove">${modelLabel(game.model)} …</div>`}`;
  }
  const chatLabel = () => t('Our chat|Samtalet|Разговор');
  function historyDeal(state) {
    const offer = ({ before, after }) => markup`
      <small>
        ${money(cash(state, before.rate))} → ${money(cash(state, after.rate))} · ${contractName(after.term)}
      </small>`;
    const chatLine = (entry, k) => markup`
      <article class="chatLine seat${entry.i}">
        <div>${art(entry.i, PERSON)}</div>
        <div>
          <header>
            <b>${roleName(entry.i)}</b>
            <small>${k + 1} · ${nameDeal(entry.i, entry.id)}</small>
            ${btn('seek', icon('play', 13) + t('Watch|Visa|Смотреть'), 'gold', num(k))}
          </header>
          <p>${messageAt(state, k)}</p>
          ${entry.kind === PRICE && offer(entry)}
        </div>
      </article>
      ${entry.event ? `<div class="caseEvent">${eventText(entry.event)}</div>` : ''}`;
    box(
      chatLabel(),
      markup`
        <h3>${scenarios(state.c)}</h3>
        ${openingScene(state.c, cap(state))}
        <div class="chatLog">${state.log.map(chatLine)}</div>`,
    );
  }

  // ---------- Movement ----------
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
    const target = $('.exchange');
    if (!card || !target || reduced()) {
      return;
    }
    const from = card.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const ghost = card.cloneNode(true);
    ghost.inert = true;
    ghost.setAttribute('aria-hidden', 'true');
    ghost.classList.remove('chosen');
    Object.assign(ghost.style, {
      position: 'fixed',
      width: from.width + 'px',
      height: from.height + 'px',
      left: from.left + 'px',
      top: from.top + 'px',
      zIndex: 90,
      pointerEvents: 'none',
    });
    document.body.append(ghost);
    const x = to.left + to.width / 2 - from.left - from.width / 2;
    const y = to.top + to.height / 2 - from.top - from.height / 2;
    const flight = motion(
      ghost,
      [
        { transform: 'none' },
        { transform: `translate(${x}px,${y}px) rotate(9deg) scale(.23)`, opacity: 0 },
      ],
      510,
    );
    if (flight) {
      flight.onfinish = flight.oncancel = () => ghost.remove();
    } else {
      ghost.remove();
    }
  }
  const slideIn = (el, from, duration, delay) =>
    motion(
      el,
      [
        { opacity: 0, translate: from },
        { opacity: 1, translate: '0' },
      ],
      duration,
      delay,
    );
  function animateBoard(state) {
    slideIn($('.exchange'), `${state.turn === BUYER ? '-24px' : '24px'} 0`, 450);
    slideIn($('.spread'), '0 25px', 420, 110);
    lift($('.summary'));
    if (!reduced()) {
      document.querySelectorAll('.rx').forEach((el, k) => slideIn(el, '0 12px', 300, 75 * k));
    }
  }

  // ---------- Drawing a match ----------
  const handoff = (seat) => markup`
    <div class="handoff">
      ${art(seat, PERSON)}
      <h1>${side(seat)} · ${roleName(seat)}</h1>
      <p>${t('Pass the screen over. Your cards are hidden.|Lämna över skärmen. Dina kort är dolda.|Передайте экран. Ваши карты скрыты.')}</p>
      ${btn('uncover', t('Show my cards|Visa mina kort|Показать мои карты'), 'primary')}
    </div>`;
  function dealBody(state, seat) {
    if (playback) {
      return story(state);
    }
    if (state.over) {
      return (game.mode === WATCH_AI ? speaker(state) : '') + recap(state);
    }
    if (waitingForFriend()) {
      return lobby();
    }
    if (curtain) {
      return handoff(seat);
    }
    if (game.mode === WATCH_AI) {
      return story(state);
    }
    return map && state.turn === seat ? mapDeal(state, seat) : boardDeal(state, seat);
  }
  function scrollChosenIntoView() {
    const chosen = $('.spread .chosen');
    const row = chosen?.parentNode;
    if (row && row.scrollWidth > row.clientWidth + 20) {
      row.scrollLeft = chosen.offsetLeft + (chosen.offsetWidth - row.clientWidth) / 2;
    }
    const rail = $('.filmRail');
    const step = $('.filmStep[aria-pressed=true]');
    if (rail && step) {
      rail.scrollLeft =
        step.offsetLeft - rail.offsetLeft - (rail.clientWidth - step.clientWidth) / 2;
    }
  }
  function shownView() {
    if (watching()) {
      return 'film';
    }
    if (curtain) {
      return 'hidden';
    }
    return map ? 'map' : 'turn';
  }
  let lastFrame = '';
  // Animates and reads out only what is new, not every time the same turn is drawn again.
  function presentFrame(state) {
    const frame = [game.id, state.log.length, shownView()].join(':');
    if (lastFrame === frame) {
      return;
    }
    lastFrame = frame;
    animateBoard(state);
    $('#announce').textContent = $('.exchange')?.innerText || '';
  }
  function renderDeal() {
    const pileScroll = $('.piles')?.scrollLeft || 0;
    const state = original();
    const seat = viewer(state);
    const isChoosing =
      !watching() && !state.over && state.turn === seat && !curtain && !waitingForFriend();
    $('.switch').innerHTML = isChoosing
      ? boardTab(!map) + whatIfTab()
      : boardTab(true) + academyTab();
    const alert = (text) => `<p role="alert">${text}</p>`;
    app.innerHTML = markup`
      ${playback ? titleFilm(record()) : titleDeal(state)}
      ${netError && alert(netError)}
      ${storeError && alert(t('Replay could not be saved.|Kunde inte spara reprisen.|Не удалось сохранить повтор.'))}
      ${dealBody(state, seat)}`;
    if ($('.piles')) {
      $('.piles').scrollLeft = pileScroll;
    }
    if ($('.treeStage')) {
      drawTree(state, seat);
    }
    scrollChosenIntoView();
    presentFrame(state);
    dealTimer();
  }

  // ---------- Moves that come by themselves ----------
  const REPLAY_PAUSE = 5200;
  const FIRST_AI_PAUSE = 900;
  const AI_PAUSE = 6200;
  const COMPUTER_PAUSE = 3000;
  // How long until the next turn plays, or null when the player has to do something.
  function pauseBeforeNextTurn() {
    if (playback) {
      return playback.pos < original().log.length ? REPLAY_PAUSE / speed : null;
    }
    const { s: state } = game;
    if (state.over) {
      return null;
    }
    const canAsk = !game.model || (sessionKey && !apiError);
    if (game.mode === WATCH_AI && canAsk) {
      return (state.log.length ? AI_PAUSE : FIRST_AI_PAUSE) / speed;
    }
    return game.mode === COMPUTER && state.turn !== game.seat ? COMPUTER_PAUSE : null;
  }
  function dealTimer() {
    clearTimeout(timer);
    if (atMenu() || waitingForBrief() || modal.open || document.hidden || paused || thinking) {
      return;
    }
    const pause = pauseBeforeNextTurn();
    if (pause !== null) {
      timer = setTimeout(advanceDeal, pause);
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
    if (game.mode === ONLINE) {
      online('move', action);
      return;
    }
    const wasPaused = paused;
    game.s = moveDeal(game.s, action);
    resetTurn();
    paused = wasPaused;
    if (game.s.over) {
      disconnect();
    } else {
      // On a shared screen the next hand stays hidden until the screen has changed hands.
      curtain = game.mode === SHARED_SCREEN;
    }
    save();
    drawFromTop();
  }

  // ---------- Playing a turn ----------
  const submitCard = (id) => submitDeal({ rx: answer, id, rate, term });
  const owesReply = () => original().log.length > 0 && answer === NO_REPLY;
  function pointToReplies() {
    const area = $('#responses');
    area?.scrollIntoView?.({ block: 'center', behavior: reduced() ? 'instant' : 'smooth' });
    focusQuietly(area?.querySelector?.('button'));
    motion(area, [{ backgroundColor: '#edc68145' }, { backgroundColor: 'transparent' }], 700);
  }
  function playChosenCard() {
    if (owesReply()) {
      pointToReplies();
      return;
    }
    if (!busy) {
      sendCard();
    }
    submitCard(choiceId);
  }
  function listen() {
    if (owesReply()) {
      pointToReplies();
      return;
    }
    submitCard(LISTEN);
  }
  function chooseReply(reply) {
    answer = reply;
    draw();
    focusQuietly($('.rx[aria-pressed=true]'));
    lift($('.rx[aria-pressed=true]'));
    lift($('[data-act=commit]'));
  }
  function chooseStack(stack) {
    group = stack;
    choiceId = NO_CARD;
    draw();
    $('.spread')?.classList.add('dealing');
    focusQuietly($('.pile[aria-pressed=true]'));
  }
  function chooseCard(id) {
    choiceId = id;
    draw();
    focusQuietly($('.chosen'));
    lift($('.spread .chosen'));
  }
  function askToLeave() {
    const state = original();
    const leaveLabel = nameDeal(viewer(state), WALK_AWAY);
    const question =
      state.story && storyKind(state.c) === LEAVE
        ? t(
            'Leave as friends? It’s the right move only if no price works for both of you. If one does, you both get zero.|Skiljas som vänner? Det är rätt bara om inget pris passar er båda. Om det finns ett får båda noll.|Расстаться друзьями? Это верно, только если ни одна цена не подходит обоим. Если подходит, у обоих ноль.',
          )
        : t(
            'End this game with zero points for both sides?|Avsluta med noll poäng för båda?|Завершить игру с нулём очков для обеих сторон?',
          );
    box(leaveLabel, `<p>${question}</p>${btn('quit', leaveLabel, 'primary')}`);
  }
  function showBrief() {
    const state = original();
    if (playback || curtain || game.mode === WATCH_AI) {
      box(scenarios(state.c), openingScene(state.c, cap(state)));
    } else {
      dealBrief(state, viewer(state));
    }
  }
  function uncover() {
    curtain = false;
    draw();
  }

  // ---------- The four lights ----------
  // Proof, price, trust and calm. All four must be fine before anyone can sign.
  const lightNames = () =>
    list('Proof;Price;Trust;Calm|Bevis;Pris;Förtroende;Lugn|Факты;Цена;Доверие;Спокойствие');
  const lightState = (v) =>
    list(
      'missing;fine;in trouble;close to the limit|saknas;bra;i fara;nära gränsen|нет;всё хорошо;беда;близко к пределу',
    )[v];
  const LIGHT_SHAPES = [
    'M4 12l5 5L20 6',
    'M12 3v18M16 7q-2-2-5-1.5t-3 3 3 3.200 4 1.300 1.500 3.700-4 2.300-5-1.800',
    'M12 20C3 13 4 5 8.500 5 11 5 12 8 12 8s1-3 3.500-3C20 5 21 13 12 20Z',
    'M12 3l8 3v6q0 6-8 9-8-3-8-9V6Z',
  ];
  const lightIcon = (k) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${LIGHT_SHAPES[k]}"/></svg>`;
  const lamp = (value, k) => `<i class="lamp l${value}">${lightIcon(k)}</i>`;
  const lightText = (value, k) => `${lightNames()[k]}: ${lightState(value)}`;
  const lamps = (values) => markup`
    <span class="lamps">
      ${values.map(lamp)}
      <span class="sr">${values.map(lightText).join(', ')}</span>
    </span>`;
  function lightRow(state) {
    const item = (value, k) => markup`
      <span class="lightItem" title="${lightText(value, k)}">
        ${lamp(value, k)}
        ${lightNames()[k]}<span class="sr">: ${lightState(value)}</span>
      </span>`;
    return `<div class="lightRow">${lights(visible(state, viewer(state)))
      .map(item)
      .join('')}</div>`;
  }
  const lights4 = () =>
    `${lamps([1, 1, 1, 1])} ${t('A deal needs all four: proof, a price that fits, trust and calm. Dark is missing, yellow is close to the limit, red breaks the deal if nobody fixes it.|En affär behöver alla fyra: bevis, ett pris som passar, förtroende och lugn. Mörk saknas, gul är nära gränsen, röd spräcker affären om ingen fixar det.|Для сделки нужны все четыре: факты, подходящая цена, доверие и спокойствие. Тёмный — чего-то не хватает, жёлтый — близко к пределу, красный сорвёт сделку, если ничего не сделать.')}`;

  // ---------- What if? ----------
  function explainMap() {
    const other = 1 - (viewer(game.s) || SELLER);
    const they = firstName(other);
    const theirCards = other === BUYER ? they + 's' : they;
    const rules = [
      [
        t('Think like a chess player|Tänk som en schackspelare|Думайте как шахматист'),
        t(
          `“If I say this, ${they} says that, and then I say…” The tree shows your next three turns and ${they}’s most likely answers in between.|”Om jag säger det här, säger ${they} det där, och sen säger jag…” Trädet visar dina tre nästa drag och de troligaste svaren däremellan.|«Если я скажу это, ${russianName(other)} ответит то, и тогда я скажу…» Дерево показывает три ваших хода и самые вероятные ответы между ними.`,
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
          `Tap any card to see what comes next. The % on ${they}’s cards tells you how likely that answer is.|Tryck på ett kort för att se vad som händer sen. Procenten på ${theirCards} kort visar hur troligt svaret är.|Нажмите на любую карту и увидите, что будет дальше. Процент на картах собеседника — вероятность такого ответа.`,
        ),
      ],
      [t('The four lights|De fyra lamporna|Четыре огонька'), lights4()],
      [
        t('Is it always right?|Stämmer det alltid?|Это всегда верно?'),
        t(
          `No. The game tries hundreds of possible talks and guesses the cards you can’t see. The real ${they} can still surprise you.|Nej. Spelet provar hundratals möjliga samtal och gissar korten du inte ser. Den riktiga ${they} kan ändå överraska dig.|Нет. Игра проверяет сотни возможных разговоров и угадывает карты, которых вы не видите. В настоящей игре вас всё равно могут удивить.`,
        ),
      ],
    ];
    box(
      whatIfLabel(),
      markup`
        <div class="mapRules">
          ${rules.map(([title, text]) => `<h3>${title}</h3><p>${text}</p>`)}
          ${btn('dismiss', t('Try it|Prova|Попробовать'), 'primary')}
        </div>`,
    );
  }
  // What the planning screen is showing: the player's first guess, the scored tree and the open branch.
  let planning = null;
  let planRun = 0;
  // The tree shows five turns: the player's in even places, the other side's answers in odd ones.
  const PLAN_TURNS = 5;
  const isAnswer = (level) => level % 2 === 1;
  const planTurn = (state, seat) => [game.id, state.log.length, seat].join('|');
  const bestOf = (options) =>
    options.reduce((best, option, k) => (option.v > options[best].v ? k : best), 0);
  // Opens the best line below the options the player has picked.
  function followBest(plan) {
    if (!plan.tree) {
      return;
    }
    plan.path[0] ??= bestOf(plan.tree);
    let options = plan.tree;
    for (let level = 0; level < PLAN_TURNS; level++) {
      if (!options?.length) {
        plan.path.length = level;
        break;
      }
      const isOpen = plan.path[level] < options.length;
      if (!isOpen) {
        // Answers come with the most likely one first.
        plan.path[level] = isAnswer(level) ? 0 : bestOf(options);
      }
      options = options[plan.path[level]].kids;
    }
  }
  function planLevels(plan) {
    const levels = [];
    let options = plan.tree;
    while (levels.length < PLAN_TURNS && options?.length) {
      const picked = plan.path[levels.length];
      levels.push(options);
      if (picked == null) {
        break;
      }
      options = options[picked].kids;
    }
    return levels;
  }
  function showTree(plan, tree) {
    plan.tree = tree;
    if (plan.guess != null) {
      const guessedAt = tree.findIndex((option) => option.k === plan.guess);
      plan.path = [guessedAt < 0 ? bestOf(tree) : guessedAt];
      plan.focus = 0;
      followBest(plan);
    }
  }
  const SLICE_MS = 14;
  // Works in short slices so taps and scrolling stay smooth.
  function growTree(state, seat, plan) {
    const run = ++planRun;
    const job = planTree(visible(state, seat), seat, {
      id: choiceId,
      rx: state.log.length ? answer : NO_REPLY,
      rate,
      term,
    });
    const slice = () => {
      if (run !== planRun || planning !== plan) {
        return;
      }
      const until = Date.now() + SLICE_MS;
      while (Date.now() < until) {
        const step = job.next();
        if (step.done) {
          showTree(plan, step.value);
          if (map && game.s === state) {
            draw();
          }
          return;
        }
      }
      setTimeout(slice, 0);
    };
    setTimeout(slice, 30);
  }
  // The planner numbers its options: the five stacks, then these.
  const LISTEN_OPTION = 6;
  const LEAVE_OPTION = 8;
  function planLabel(seat, option) {
    switch (option) {
      case SIGN:
        return t('Say yes|Säg ja|Согласие');
      case LUCK:
        return t('Luck card|Turkort|Удача');
      case LISTEN_OPTION:
        return nameDeal(seat, LISTEN);
      case LEAVE_OPTION:
        return nameDeal(seat, WALK_AWAY);
      default:
        return suit(seat, option);
    }
  }
  function grade(points) {
    if (points >= 78) {
      return 'good';
    }
    return points >= 60 ? 'fair' : 'poor';
  }
  // A new reply or price needs a new tree. The guess stays as long as it is the same turn.
  function preparePlan(state, seat) {
    const turn = planTurn(state, seat);
    const key = [turn, answer, rate, term].join('|');
    if (planning?.key === key) {
      return;
    }
    const guess = planning?.turn === turn ? planning.guess : null;
    planning = { key, turn, guess, tree: null, path: [], focus: 0 };
  }
  // The player knows the other side's price limit, and it leaves no room for a deal.
  function knowsNothingFits(state, clean, seat) {
    const mine = state.secret[seat];
    const theirLimit = clean.secret[seat].facts?.[0];
    if (!mine.intel.includes(0) || theirLimit == null) {
      return false;
    }
    return !(seat === BUYER ? canAgree(theirLimit, mine.money) : canAgree(mine.money, theirLimit));
  }
  function mapDeal(state, seat) {
    remember('parley-planned', '1');
    preparePlan(state, seat);
    const plan = planning;
    const clean = visible(state, seat);
    const hasGuess = plan.guess != null;
    const opening = plan.tree && hasGuess ? plan.tree[plan.path[0]]?.k : plan.guess;
    const replies = () => markup`
      <div class="planReply">
        <b>${t('Your reply|Ditt svar|Ваш ответ')}</b>
        ${responseNames().map((name, k) =>
          btn('planRx', name, 'option', `${num(k)} ${pressed(answer === k)}`),
        )}
      </div>`;
    const terms = () =>
      `<div class="terms flex">${pricePicker(state, priceLabel())}${termsPicker()}</div>`;
    const leaveAdvice = () =>
      `<div class="planVerdict"><strong>${t('You know enough. No price fits both of you, so walking away is the smart move.|Du vet tillräckligt. Inget pris passar er båda, så det smarta är att gå.|Вы знаете достаточно. Ни одна цена не подходит обоим, так что разумнее уйти.')}</strong></div>`;
    return markup`
      <section class="planpane forecast">
        <div class="planhead flex line">
          <h2>${t('Plan your next moves|Planera dina nästa drag|Спланируйте следующие ходы')}</h2>
          ${btn('forecastHelp', icon('help', 16) + t('How does this work?|Hur funkar det här?|Как это работает?'), 'gold')}
        </div>
        <p class="planSaid">${firstName(1 - seat)}: <q>${lastMessage(state)}</q></p>
        ${knowsNothingFits(state, clean, seat) && leaveAdvice()}
        ${state.log.length > 0 && !clean.canAccept && replies()}
        <div class="treeStage" data-ready="${String(!!plan.tree)}"></div>
        <div class="planVerdict" role="status">${planWords(state, seat)}</div>
        ${opening === PRICE && terms()}
        <div class="planEnd">
          <div>${lights4()}</div>
          <div class="planGo">
            ${hasGuess && plan.tree ? btn('bestLine', icon('star', 15) + t('Show the best line|Visa bästa vägen|Показать лучший путь'), 'secondary') : ''}
            ${btn(
              'newPlan',
              opening === SIGN
                ? t('Go and sign|Gå och skriv på|К подписанию')
                : t('Use this card|Ta det här kortet|Взять эту карту'),
              'primary',
              hasGuess ? '' : 'disabled',
            )}
          </div>
        </div>
      </section>`;
  }
  // The planner does not choose a price for later turns, so the example line uses a likely one.
  function plannedLine(state, seat, level, id) {
    const talker = (seat + level) % 2;
    if (which(id) !== PRICE) {
      return lineDeal(state, talker, id, level ? 90 : rate, state.term);
    }
    if (level === 0) {
      return lineDeal(state, talker, id, rate, term);
    }
    const likelyPrice = talker === BUYER ? 90 : 95;
    return lineDeal(state, talker, id, likelyPrice, state.secret[seat].priority);
  }
  function answerOdds(option, they) {
    const share = Math.round(100 * option.share);
    return t(
      `That’s the answer about ${share} times in 100. Play well from here and you can expect ${option.v} points.|Så svarar ${they} ungefär ${share} gånger av 100. Spelar du bra härifrån kan du vänta dig ${option.v} poäng.|Так отвечают примерно ${share} раз из 100. Если дальше играть хорошо, можно ждать ${option.v} очков.`,
    );
  }
  // Two points more or less is noise in the estimate.
  const CLOSE_ENOUGH = 2;
  function choiceVerdict(option, best, seat) {
    if (option.v >= best.v - CLOSE_ENOUGH) {
      const praise = t(
        `Great choice: about ${option.v} points.|Bra val: ungefär ${option.v} poäng.|Отличный выбор: около ${option.v} очков.`,
      );
      return `<strong>${praise}</strong>`;
    }
    const better = planLabel(seat, best.k);
    return t(
      `About ${option.v} points. <strong>${better}</strong> gets you ${best.v}.|Ungefär ${option.v} poäng. <strong>${better}</strong> ger ${best.v}.|Около ${option.v} очков. <strong>${better}</strong> даст ${best.v}.`,
    );
  }
  function planWords(state, seat) {
    const plan = planning;
    if (plan.guess == null) {
      return `<strong>${t('What would you say?|Vad skulle du säga?|Что бы вы сказали?')}</strong> ${t('Pick a card. Then you’ll see how each choice could end.|Välj ett kort. Sedan ser du hur varje val kan sluta.|Выберите карту. Потом увидите, чем может кончиться каждый выбор.')}`;
    }
    if (!plan.tree) {
      return `<strong>${t('Playing it out…|Spelar igenom…|Проигрываем варианты…')}</strong>`;
    }
    const levels = planLevels(plan);
    const level = Math.min(plan.focus, levels.length - 1);
    const options = levels[level];
    const option = options[plan.path[level]];
    const they = firstName(1 - seat);
    const line = plannedLine(state, seat, level, option.id);
    const turn = `<b>${turnLabel()} ${level + 1} · ${isAnswer(level) ? they : youLabel()}.</b> “${line}” `;
    if (isAnswer(level)) {
      return turn + answerOdds(option, they);
    }
    const redLight = option.lights.includes(2)
      ? ` ${t('Watch out, a light turns red here.|Se upp, en lampa blir röd här.|Осторожно, здесь загорается красный огонёк.')}`
      : '';
    return turn + choiceVerdict(option, options[bestOf(options)], seat) + redLight;
  }

  // ---------- The planning tree ----------
  const PHONE_TREE = 700;
  // Phones read top to bottom. A wide choice is spread over even rows, so every name stays readable.
  function tallTree(levels, width) {
    const GAP = 5;
    const CARD_HEIGHT = 98;
    const ROW_HEIGHT = 104;
    const TITLE_HEIGHT = 23;
    const LEVEL_HEIGHT = 142;
    const most = Math.max(3, Math.floor((width + GAP) / 75));
    const grids = levels.map((options) => {
      const rows = Math.ceil(options.length / most);
      const columns = Math.ceil(options.length / rows);
      const size = Math.min(104, (width - GAP * (columns - 1)) / columns);
      return { count: options.length, columns, size };
    });
    const rowOf = (level, k) => Math.floor(k / grids[level].columns);
    const tops = [0];
    grids.forEach(({ count }, level) =>
      tops.push(tops[level] + LEVEL_HEIGHT + rowOf(level, count - 1) * ROW_HEIGHT),
    );
    const card = (level, k) => {
      const { count, columns, size } = grids[level];
      const row = rowOf(level, k);
      const inRow = Math.min(columns, count - row * columns);
      const margin = (width - inRow * size - GAP * (inRow - 1)) / 2;
      return {
        x: margin + (k % columns) * (size + GAP),
        y: tops[level] + TITLE_HEIGHT + row * ROW_HEIGHT,
        width: size,
      };
    };
    return {
      height: tops[levels.length],
      title: (level) => `left:0;top:${tops[level]}px`,
      card,
      line(level, from, to) {
        const start = card(level - 1, from);
        const end = card(level, to);
        const x0 = start.x + start.width / 2;
        const y0 = start.y + CARD_HEIGHT;
        const x1 = end.x + end.width / 2;
        const y1 = end.y;
        const middle = (y0 + y1) / 2;
        return `M${x0} ${y0}C${x0} ${middle} ${x1} ${middle} ${x1} ${y1}`;
      },
    };
  }
  // Wide screens read left to right, with one column for each turn.
  function wideTree(levels, width) {
    const ROW_HEIGHT = 62;
    const HALF_CARD = 26;
    const TITLE_HEIGHT = 30;
    const cardWidth = Math.min(172, (width - (PLAN_TURNS - 1) * 30) / PLAN_TURNS);
    const gap = (width - PLAN_TURNS * cardWidth) / (PLAN_TURNS - 1);
    const rows = Math.max(...levels.map((options) => options.length));
    const height = rows * ROW_HEIGHT + 34;
    const middle = (height + TITLE_HEIGHT) / 2;
    const left = (level) => level * (cardWidth + gap);
    const card = (level, k) => ({
      x: left(level),
      y: middle + (k - (levels[level].length - 1) / 2) * ROW_HEIGHT - HALF_CARD,
      width: cardWidth,
    });
    return {
      height,
      title: (level) => `left:${left(level)}px;top:0`,
      card,
      line(level, from, to) {
        const x0 = left(level - 1) + cardWidth;
        const y0 = card(level - 1, from).y + HALF_CARD;
        const x1 = left(level);
        const y1 = card(level, to).y + HALF_CARD;
        const halfway = (x0 + x1) / 2;
        return `M${x0} ${y0}C${halfway} ${y0} ${halfway} ${y1} ${x1} ${y1}`;
      },
    };
  }
  function lineWidth(level, option, isOpen) {
    if (isAnswer(level)) {
      return 1.5 + 6 * option.share;
    }
    return isOpen ? 3.5 : 1.6;
  }
  // A card in the tree carries its place in one number: the turn in the tens, the option in the ones.
  const nodeNumber = (level, k) => 10 * level + k;
  function treeCard({ level, k, option, seat, isOpen, isScored, isTall, place }) {
    // Signing uses the picture of the closing stack. Options without a stack show the person.
    const stack = option.k === SIGN ? CLOSING : option.k;
    const odds = () =>
      `<small>${Math.round(100 * option.share)}${LANGUAGES[lang] === 'sv' ? ' %' : '%'}</small>`;
    return btn(
      'node',
      markup`
        ${art(seat, Math.min(stack, PERSON))}
        <span class="treeText">
          <b>${planLabel(seat, option.k)}</b>
          ${isAnswer(level) && odds()}
          ${isScored && lamps(option.lights)}
        </span>
        <em class="score${isScored ? ' ' + grade(option.v) : ''}">${isScored ? option.v : '?'}</em>`,
      `treeNode ${isTall ? 'tall ' : ''}${isOpen ? 'on' : ''}`,
      `${num(nodeNumber(level, k))} ${pressed(isOpen)} style="left:${place.x}px;top:${place.y}px;width:${place.width}px"`,
    );
  }
  function drawTree(state, seat) {
    const stage = $('.treeStage');
    const plan = planning;
    if (!stage || !plan) {
      return;
    }
    if (!plan.tree && plan.grown !== plan.key) {
      plan.grown = plan.key;
      growTree(state, seat, plan);
    }
    // Scores appear only after the player's own guess.
    const isScored = plan.guess != null && !!plan.tree;
    const firstOptions = () =>
      plan.tree || planPiles(visible(state, seat), seat).map((k) => ({ k }));
    const levels = isScored ? planLevels(plan) : [firstOptions()];
    const isTall = stage.clientWidth < PHONE_TREE;
    const layout = (isTall ? tallTree : wideTree)(levels, stage.clientWidth);
    const they = firstName(1 - seat);
    const isOpen = (level, k) =>
      isScored ? plan.path[level] === k : plan.guess === levels[level][k].k;

    const title = (level) => markup`
      <div class="treeTurn" style="${layout.title(level)}">
        ${level + 1} · ${isAnswer(level) ? `${they} ${t('answers|svarar|отвечает')}` : t('You say|Du säger|Вы говорите')}
      </div>`;
    const branch = (option, k, level) => {
      const path = layout.line(level, plan.path[level - 1], k);
      const open = isOpen(level, k);
      return `<path d="${path}" class="${open ? 'on' : ''}" style="stroke-width:${lineWidth(level, option, open)}"/>`;
    };
    const card = (option, k, level) =>
      treeCard({
        level,
        k,
        option,
        seat: (seat + level) % 2,
        isOpen: isOpen(level, k),
        isScored,
        isTall,
        place: layout.card(level, k),
      });
    const lines = levels
      .slice(1)
      .flatMap((options, before) => options.map((option, k) => branch(option, k, before + 1)));
    const nodes = levels.flatMap((options, level) => [
      title(level),
      ...options.map((option, k) => card(option, k, level)),
    ]);
    stage.style.height = layout.height + 'px';
    stage.innerHTML = markup`<svg class="treeLines" aria-hidden="true">${lines}</svg>${nodes}`;
  }
  let treeWidth = 0;
  function fitTree() {
    const width = $('.treeStage')?.clientWidth || 0;
    if (width && width !== treeWidth) {
      treeWidth = width;
      drawTree(game.s, viewer(game.s));
    }
  }
  // Tap a card to follow that branch. The first tap is the player's own guess, so scores appear only after it.
  function followBranch(n) {
    const state = original();
    const seat = viewer(state);
    const plan = planning;
    const level = Math.floor(n / 10);
    const k = n % 10;
    if (level === 0 && plan.guess == null) {
      plan.guess = plan.tree ? plan.tree[k].k : planPiles(visible(state, seat), seat)[k];
    }
    plan.path = plan.path.slice(0, level).concat(k);
    plan.focus = level;
    followBest(plan);
    drawInPlace();
    focusQuietly($(`[data-act=node][data-n="${n}"]`));
  }
  function showBestLine() {
    planning.path = [];
    planning.focus = 0;
    followBest(planning);
    drawInPlace();
  }
  function choosePlanReply(reply) {
    answer = reply;
    drawInPlace();
    focusQuietly($(`[data-act=planRx][data-n="${reply}"]`));
  }
  function showMap(on) {
    map = on;
    draw();
  }
  function openMapFromTop() {
    map = true;
    drawFromTop();
  }
  // Takes the planned card to the board, ready to play.
  function usePlan() {
    const plan = planning;
    if (plan?.guess == null) {
      return;
    }
    const state = original();
    const option = plan.tree?.[plan.path[0]];
    const stack = option ? option.k : plan.guess;
    if (stack !== SIGN) {
      group = stack;
      const hand = stackOf(state.secret[viewer(state)], stack);
      choiceId = hand.includes(option?.id)
        ? option.id
        : planMove(state, stack, { id: choiceId, rx: answer, rate, term }).id;
    }
    map = false;
    drawFromTop();
    lift($(stack === SIGN ? '[data-act=sign]' : '.spread .chosen'));
  }

  // ---------- Help ----------
  function focusGuide(action, n) {
    const number = Number.isInteger(n) ? `[data-n="${n}"]` : '';
    const target = modal.querySelector?.(`button[data-act="${action}"]${number}`);
    target?.focus({ preventScroll: true });
    if (target && target.getBoundingClientRect().bottom > modal.getBoundingClientRect().bottom) {
      target.scrollIntoView({ block: 'nearest' });
    }
  }
  const lessons = createGuide({
    btn,
    art,
    I: icon,
    box,
    howLabel,
    roleName,
    privateName,
    intelName,
    lamps,
    lights4,
    atMenu,
    focusGuide,
  });
  function ruleBook() {
    const isPlaying = !atMenu() && !watching();
    lessons.open(isPlaying ? viewer(original()) : SELLER);
  }

  // ---------- Two AIs ----------
  const modelLabel = (model) =>
    model === FREE_MODEL ? t('Free AI|Gratis-AI|Бесплатный ИИ') : 'GPT-5.4 mini';
  function ownKeyForm(isResuming) {
    const turnsLeft = isResuming ? 2 * cap(game.s) - game.s.log.length : 2 * tabLimit;
    return markup`
      <details>
        <summary>${t('I have an OpenAI key|Jag har en OpenAI-nyckel|У меня есть ключ OpenAI')}</summary>
        <p>${t('Each turn is one small call to GPT-5.4 mini, paid from your OpenAI account. At most |Varje drag är ett litet anrop till GPT-5.4 mini som dras från ditt OpenAI-konto. Högst |Каждый ход — небольшой запрос к GPT-5.4 mini за счёт вашего аккаунта OpenAI. Не больше ')}${turnsLeft}${t(' turns.| drag.| ходов.')}</p>
        <input id="apiToken" type="password" maxlength="500" autocomplete="off" placeholder="sk-…" aria-label="${t('OpenAI key|OpenAI-nyckel|Ключ OpenAI')}">
        ${btn(
          'activate',
          isResuming
            ? t('Continue|Fortsätt|Продолжить')
            : t('Start with GPT-5.4 mini|Starta med GPT-5.4 mini|Начать с GPT-5.4 mini'),
          'secondary',
          num(Number(isResuming)),
        )}
      </details>`;
  }
  function modelBox(isResuming = false) {
    const demoOffer = () => markup`
      <p>${t('Two AIs, one deal. Who gives in first?|Två AI och en affär. Vem ger sig först?|Два ИИ, одна сделка. Кто уступит первым?')}</p>
      ${btn('demo', icon('play', 16) + t('Watch now, no sign-in|Titta nu utan inloggning|Смотреть сразу, без входа'), 'primary')}`;
    box(
      modeName(WATCH_AI),
      markup`
        ${isResuming ? '' : demoOffer()}
        ${btn(
          'freeAI',
          icon('star', 16) +
            t(
              'Free AI: sign in with OpenRouter|Gratis-AI: logga in med OpenRouter|Бесплатный ИИ: войти через OpenRouter',
            ),
          isResuming ? 'primary' : 'secondary',
          num(Number(isResuming)),
        )}
        <p>${t('OpenRouter is free to join and gives you about 50 free turns a day. The AI only sees the game, never your name.|OpenRouter är gratis och ger dig ungefär 50 gratis drag om dagen. AI:n ser bara spelet, aldrig ditt namn.|Регистрация в OpenRouter бесплатна, и каждый день доступно около 50 ходов. ИИ видит только игру, но не ваше имя.')}</p>
        <p id="keyerror" role="alert"></p>
        ${ownKeyForm(isResuming)}`,
    );
  }
  const connectFailed = () =>
    t(
      'That didn’t work. Please try again.|Det gick inte. Försök igen.|Не получилось. Попробуйте ещё раз.',
    );
  function showConnectFailed() {
    if ($('#keyerror')) {
      $('#keyerror').textContent = connectFailed();
    }
  }
  // OpenRouter sign-in (OAuth with PKCE). The secret half stays in this tab, and the key it
  // creates expires after a day and can never spend more than a dollar.
  const b64url = (bytes) =>
    btoa(String.fromCharCode(...new Uint8Array(bytes)))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replaceAll('=', '');
  async function freeAI(isResuming) {
    try {
      const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
      const state = crypto.randomUUID();
      const challenge = b64url(
        await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)),
      );
      if (isResuming) {
        save();
      }
      sessionStorage.setItem(
        'parley-signin',
        JSON.stringify({ verifier, state, resume: isResuming, limit: tabLimit, c: tabCase }),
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
      showConnectFailed();
    }
  }
  // The sign-in this tab started before it went to OpenRouter. It can be used only once.
  function takeSignIn() {
    let signIn = null;
    try {
      signIn = JSON.parse(sessionStorage.getItem('parley-signin') || 'null');
    } catch {
      // Without a readable sign-in there is nothing to finish.
    }
    if (signIn) {
      sessionStorage.removeItem('parley-signin');
    }
    return signIn;
  }
  async function fetchFreeKey(code, verifier) {
    const { key } = await postForJson(
      'https://openrouter.ai/api/v1/auth/keys',
      { code, code_verifier: verifier, code_challenge_method: 'S256' },
      { timeout: 15000 },
    );
    return key;
  }
  async function finishSignIn() {
    const signIn = takeSignIn();
    if (!signIn) {
      return;
    }
    const url = new URL(location.href);
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    url.searchParams.delete('code');
    url.searchParams.delete('state');
    history.replaceState(null, '', url.pathname + url.search + url.hash);
    tabMode = WATCH_AI;
    tabLimit = limits.includes(signIn.limit) ? signIn.limit : DEFAULT_ROUNDS;
    tabCase = deals[signIn.c] ? signIn.c : randomCase();
    const isResuming = !!signIn.resume && hasMatch && !!game.model;
    if (isResuming) {
      enterGame();
      draw();
    }
    modelBox(isResuming);
    // Coming back without a code means the player changed their mind.
    if (!code) {
      return;
    }
    $('#keyerror').textContent = t('Connecting…|Ansluter…|Подключаемся…');
    try {
      if (state !== signIn.state) {
        throw Error('This answer belongs to another sign-in');
      }
      await connectModel(await fetchFreeKey(code, signIn.verifier), FREE_MODEL, isResuming);
    } catch {
      showConnectFailed();
    }
  }
  const modelRequest = (act, data, match = game.id) =>
    postForJson('/api/ai', { a: act, match, ...data }, { timeout: 30000 });
  function disconnect() {
    if (sessionKey) {
      modelRequest('close', {}).catch(() => {
        // The key is in a cookie that expires by itself.
      });
    }
    sessionKey = '';
    apiError = '';
    thinking = false;
  }
  async function connectModel(token, model, isResuming) {
    const id = isResuming ? game.id : crypto.randomUUID();
    const { grant } = await modelRequest('open', { token }, id);
    // Closing the dialog cancels the start.
    if (!modal.open) {
      return;
    }
    if (!isResuming) {
      leaveMatch();
      start(WATCH_AI, SELLER, tabCase);
      game.id = id;
    }
    game.model = model;
    sessionKey = grant;
    apiError = '';
    paused = false;
    save();
    modal.close();
    draw();
  }
  const isOpenAiKey = (token) =>
    /^sk-[A-Za-z0-9_-]{12,500}$/.test(token) && !token.startsWith('sk-or-');
  async function activate(isResuming) {
    const field = $('#apiToken');
    const token = field.value.trim();
    const msg = $('#keyerror');
    if (!isOpenAiKey(token)) {
      msg.textContent = t(
        'That doesn’t look like an OpenAI key. It starts with sk-.|Det ser inte ut som en OpenAI-nyckel. Den börjar med sk-.|Это не похоже на ключ OpenAI. Он начинается с sk-.',
      );
      return;
    }
    field.value = '';
    try {
      await connectModel(token, OPENAI_MODEL, isResuming);
    } catch {
      if (msg.isConnected) {
        msg.textContent = connectFailed();
      }
    }
  }
  // What the model may know: its own numbers and the facts it has found, in the order the server expects.
  function modelInfo(state) {
    const { turn: seat, log } = state;
    const secret = state.secret[seat];
    return [
      seat,
      log.length,
      state.limit * 2 - log.length,
      secret.money,
      state.risk[seat],
      secret.risk,
      state.trust[seat],
      secret.trust,
      secret.priority,
      state.rate,
      state.term,
      Number(state.seen[PROOF]),
      Number(state.seen[PRICE]),
      log.at(-1)?.id ?? -1,
      ...visible(state, seat).secret[seat].facts.map((fact) => fact ?? -1),
    ];
  }
  function modelCards(state) {
    const ids = catalog(state.secret[state.turn]);
    const canSign = state.log.at(-1)?.kind === CLOSING && !gates(state).length;
    return canSign ? [...ids, ACCEPT] : ids;
  }
  // A model sometimes answers with an illegal move. Ask once more, then let the computer choose.
  async function askModel(state, question) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return { move: await modelRequest('move', question), helped: false };
      } catch (e) {
        if (e.message !== '502') {
          throw e;
        }
      }
    }
    return { move: aiMove(state), helped: true };
  }
  function modelFailure(status) {
    if (status !== '429') {
      return t(
        'The AI stopped answering. Connect again to continue.|AI:n slutade svara. Anslut igen för att fortsätta.|ИИ перестал отвечать. Подключитесь снова, чтобы продолжить.',
      );
    }
    return game.model === FREE_MODEL
      ? t(
          'Today’s free turns are used up, or the free AI is busy. Try again a little later.|Dagens gratisdrag är slut eller så är gratis-AI:n upptagen. Försök igen lite senare.|Бесплатные ходы на сегодня закончились, или ИИ сейчас занят. Попробуйте чуть позже.',
        )
      : t(
          'Your OpenAI account has hit its limit.|Ditt OpenAI-konto har nått sin gräns.|Ваш аккаунт OpenAI исчерпал лимит.',
        );
  }
  async function runOpenAI() {
    if (!sessionKey || thinking || apiError || playback) {
      return;
    }
    const asked = game;
    const { s: state } = asked;
    const grant = sessionKey;
    // The player can start another match or disconnect while the model thinks.
    const isStale = () => asked !== game || sessionKey !== grant;
    const question = { ids: modelCards(state), info: modelInfo(state), c: state.c, grant };
    thinking = true;
    draw();
    try {
      const { move, helped } = await askModel(state, question);
      if (isStale()) {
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
      if (isStale()) {
        return;
      }
      thinking = false;
      paused = true;
      apiError = modelFailure(e.message);
      draw();
    }
  }

  // ---------- Public replays ----------
  let watchable = false;
  const returning = () => t('Back to leaderboard|Till topplistan|К рейтингу');
  const exampleName = () => t('Luma · Guided replay|Luma · Guidad repris|Luma · Учебный разбор');
  function guidedFilm() {
    // A playable teaching example, outside the rankings. Fixed "random" numbers make it the same every time.
    const fixed = () => 0.77;
    let state = rescueDeal();
    state = moveDeal(state, { id: 50, rx: 2 }, fixed);
    state = moveDeal(state, aiMove(state, fixed), fixed);
    state = moveDeal(state, { id: state.secret[SELLER].hand[CLOSING][0], rx: 1 }, fixed);
    state = moveDeal(state, { id: ACCEPT }, fixed);
    const score = scoreDeal(state);
    startStudy({
      mode: COMPUTER,
      publicView: true,
      sample: true,
      points: score.points,
      split: score.share[SELLER],
      badges: achievements(state),
      // Only what a public replay contains, so the example has no secrets either.
      s: {
        edition: 3,
        c: state.c,
        limit: state.limit,
        turn: state.turn,
        log: state.log,
        signed: true,
        over: 'signed',
        rate: state.rate,
        term: state.term,
        count: state.count,
      },
    });
  }
  function startStudy(recording) {
    history.replaceState(null, '', location.pathname);
    watch(recording);
    window.scrollTo(0, 0);
  }
  async function publicWatch(id) {
    box(watchName(), `<p id="publicLoad">${loadingReplayLabel()}</p>`);
    const loading = $('#publicLoad');
    try {
      const result = await scoreRequest({ a: 'watch', id });
      if (!loading.isConnected || !modal.open) {
        return;
      }
      modal.close();
      startStudy(result.record);
    } catch {
      if (loading.isConnected) {
        box(
          watchName(),
          `<p>${t('Replay unavailable. The player may have withdrawn it.|Reprisen är inte tillgänglig. Spelaren kan ha tagit bort den.|Повтор недоступен. Возможно, игрок его скрыл.')}</p>${btn('leader', returning(), 'primary')}`,
        );
      }
    }
  }
  function lessonFor(state, k) {
    const entry = state.log[k];
    const { id, kind, before, after } = entry;
    if (id === ACCEPT) {
      return t(
        'Both sides cleared the price and risk checks. Signing now locks in the split without spending another card.|Pris och risk är godkända. Underskriften låser fördelningen utan att kosta ett kort.|Цена и риски устроили обе стороны. Подпись закрепляет раздел выгоды без расхода карты.',
      );
    }
    if (before.crisis[entry.i] && !after.crisis[entry.i]) {
      return t(
        'A last-chance move. Compare the other replies below and check how much risk each would have left.|Sista chansen. Jämför svaren nedan och se hur mycket risk som hade blivit kvar.|Последний шанс. Сравните, какой риск остался бы после других ответов.',
      );
    }
    if (RISING_RISK_EVENTS.includes(entry.event)) {
      return t(
        'A surprise changed the risk after the cards resolved. Pause and plan how to handle the next turn.|En händelse ändrade risken efter korten. Pausa och planera nästa drag.|После карт событие изменило риск. Сделайте паузу и продумайте следующий ход.',
      );
    }
    if (entry.pressure) {
      return t(
        'The wording added pressure. Look at the other side’s trust before asking for a decision again.|Formuleringen ökade pressen. Kontrollera motpartens förtroende före nästa beslut.|Формулировка усилила давление. Перед новой просьбой о решении оцените доверие другой стороны.',
      );
    }
    if (kind === PRICE) {
      const change = `${money(cash(state, before.rate))} → ${money(cash(state, after.rate))}`;
      return `${t('The latest offer replaces the previous terms. Compare the price change with the change in delivery risk.|Det nya budet ersätter tidigare villkor. Jämför prisändringen med leveransrisken.|Новое предложение заменяет прошлые условия. Сравните изменение цены и риска внедрения.')} ${change}`;
    }
    if (kind === CLOSING) {
      return t(
        'A closing request leaves the decision with the other party. They can accept or reopen the conversation.|Motparten kan nu skriva på eller fortsätta förhandla.|Ход передан другой стороне. Она может подписать договор или продолжить переговоры.',
      );
    }
    if (kind === PROOF) {
      return t(
        'This move puts evidence on the table. Watch how it changes the risk for each side.|Underlaget är på bordet. Se hur parternas risk ändras.|Появились доказательства. Сравните, как изменились риски обеих сторон.',
      );
    }
    if (id === LISTEN) {
      return t(
        'Listening keeps a card in hand but uses a turn.|Lyssna sparar kort men kostar ett drag.|Слушание экономит карту, но расходует ход.',
      );
    }
    return isLuckCard(id)
      ? t(
          'This single-use card lowers risk on both sides without replacing a regular card.|Engångskortet sänker bådas risk utan att ersätta ett vanligt kort.|Одноразовый бонус снижает оба риска, не меняя обычную руку.',
        )
      : t(
          'This move can reveal a hidden constraint. What would you ask before changing the price?|Draget kan visa en dold gräns. Vad skulle du fråga innan du ändrade priset?|Этот ход может раскрыть ограничение. Что стоит узнать, прежде чем менять цену?',
        );
  }
  const isTurningPoint = (entry) =>
    entry.event ||
    entry.pressure ||
    entry.kind === CLOSING ||
    entry.before.crisis[entry.i] ||
    isLuckCard(entry.id);
  // What the same card would have done after each of the three replies.
  function alternatives(state, pos) {
    const { i: seat, rx: chosen } = state.log[pos];
    const option = (name, reply) => {
      const effect = effectAt(state, pos, reply);
      const isChosen = reply === chosen;
      return markup`
        <div class="alt ${isChosen ? 'chosen' : ''}">
          <b>${isChosen && '✓ '}${name}</b>
          <small>${riskName(seat)} ${plus(effect.mine)}</small>
          <small>${side(1 - seat)} · ${trustName()} ${plus(effect.trust)}</small>
        </div>`;
    };
    return markup`
      <div>
        <div class="alternatives">${responseNames().map(option)}</div>
        <small>${t('Same card, different reactions. Changes shown before events.|Samma kort, olika svar. Ändringar före händelser.|Та же карта, разные реакции. Изменения до событий.')}</small>
      </div>`;
  }
  function studyStrip(state, pos) {
    const step = (entry, k) =>
      btn(
        'filmJump',
        markup`
          <small>${String(k + 1).padStart(2, '0')} · ${side(entry.i)}</small>
          <b>${nameDeal(entry.i, entry.id)}</b>`,
        'filmStep' + (isTurningPoint(entry) ? ' landmark' : ''),
        `${num(k)} ${pressed(k === pos)}`,
      );
    return markup`
      <section class="studyStrip">
        <div class="flex line">
          <b>${turnLabel()} ${pos + 1} / ${state.log.length}</b>
          <span>${t('Gold marks turning points|Guld markerar vändpunkter|Золотым отмечены поворотные моменты')}</span>
        </div>
        <div class="filmRail">${state.log.map(step)}</div>
        <div class="studyInsight">
          <div>
            <div class="kicker">${icon('coach', 17)}${t('Strategy note|Strategitips|Разбор хода')}</div>
            <p>${lessonFor(state, pos)}</p>
          </div>
          ${hasReply(state.log[pos]) && alternatives(state, pos)}
        </div>
      </section>`;
  }
  const publicTitle = (recording) =>
    recording.sample ? exampleName() : safeAlias(recording.alias);
  function publicEnd(recording) {
    const { s: state, split } = recording;
    const turningPoint = (entry, k) =>
      isTurningPoint(entry)
        ? btn(
            'filmJump',
            markup`
              <span>
                <b>${k + 1} · ${nameDeal(entry.i, entry.id)}</b>
                <small>${lessonFor(state, k)}</small>
              </span>
              ${icon('play', 16)}`,
            'option',
            num(k),
          )
        : '';
    return markup`
      <div class="summary">
        <div class="kicker">${publicTitle(recording)}</div>
        <h1>${dealStatus('signed')} · ${recording.points}/100</h1>
        <div class="flex line">
          <b>${side(SELLER)} ${split}%</b><b>${side(BUYER)} ${100 - split}%</b>
        </div>
        ${splitBar(split)}
        ${ribbons(recording.badges)}
        <p>${perYear(cash(state))} · ${contractName(state.term)}</p>
        <div class="actions flex">
          ${btn('exitWatch', returning(), 'primary')}
          ${btn('fromStart', icon('restart', 16) + watchName(), 'secondary')}
          ${recording.sample ? btn('challenge', challengeName(), 'gold') : ''}
        </div>
        <h2>${t('Turning points|Vändpunkter|Поворотные моменты')}</h2>
        ${state.log.map(turningPoint)}
      </div>`;
  }
  function exitLabel(recording) {
    if (recording.publicView) {
      return returning();
    }
    return playback.fromArchive ? matchLabel() : backToGameLabel();
  }
  function titleFilm(recording) {
    const { s: state, publicView } = recording;
    const price = state.log[playback.pos]?.after.rate ?? state.rate;
    // The last screen of a public replay has its own way out.
    const hasOwnExit = publicView && playback.pos >= state.log.length;
    return markup`
      <div class="dealTitle flex line">
        <div class="flex">
          <b>${publicView ? publicTitle(recording) : filmName()}</b>
          <span>${scenarios(state.c)}</span>
        </div>
        <b>${perYear(cash(state, price))}</b>
        ${hasOwnExit ? '' : btn('exitWatch', exitLabel(recording), 'gold')}
      </div>`;
  }
  // Leads back to where the replay was opened from.
  function exitWatch() {
    if (!playback) {
      archive();
      return;
    }
    const { publicView } = record();
    const { fromArchive } = playback;
    playback = null;
    paused = false;
    draw();
    if (publicView) {
      scoresPage();
    } else if (fromArchive) {
      archive();
    }
  }
  function jumpTo(pos) {
    playback.pos = pos;
    paused = true;
    draw();
  }
  function watchFrom(pos) {
    watch(record(), pos);
    paused = true;
    draw();
  }
  function stepForward() {
    paused = true;
    advanceDeal();
  }
  function togglePause() {
    paused = !paused;
    draw();
  }
  const NEXT_SPEED = { 0.5: 1, 1: 2, 2: 4, 4: 0.5 };
  function changeSpeed() {
    speed = NEXT_SPEED[speed];
    draw();
  }

  // ---------- Leaderboard ----------
  const trophy = () =>
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3q0 7 5 7m9-7h4q0 7-5 7M12 14v6m-5 1h10"/></svg>';
  const ranking = () => t('Leaderboard|Topplista|Рейтинг');
  const postLabel = () => t('Share score|Dela resultat|Опубликовать результат');
  const removeLabel = () => t('Remove score|Ta bort resultat|Убрать результат');
  const boardModes = () => [
    ...MODES.map(modeName),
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
  // Awards are saved as one number, with one bit for each award.
  const hasAward = (badges, k) => Boolean(badges & (1 << k));
  const allBadges = (wins) => wins.reduce((badges, win) => badges | win.badges, 0);
  const ribbons = (badges) => {
    const ribbon = (name, k) =>
      hasAward(badges, k) && `<span title="${awardText()[k]}">${icon('star', 12)}${name}</span>`;
    return markup`<div class="ribbons">${awardNames().map(ribbon).filter(Boolean)}</div>`;
  };
  // Names come from other players and go straight into the page, so only harmless characters stay.
  const ALIAS_LENGTH = 22;
  const safeAlias = (name) =>
    String(name)
      .replace(/[^\p{L}\p{N} _.-]/gu, '')
      .slice(0, ALIAS_LENGTH);
  function standingsMode(recording) {
    if (recording.s.challenge) {
      return CHALLENGE_BOARD;
    }
    return recording.practice ? PRACTICE_BOARD : recording.mode;
  }
  const matchId = (recording) =>
    recording.mode === ONLINE ? recording.s.matchid?.[recording.seat] : recording.id;
  function scoreButton(recording) {
    // The server checks an online result against its room, or against the copy it saved itself.
    const canVerify = recording.mode !== ONLINE || recording.verified || recording.id === game.id;
    const canPost = !recording.publicView && recording.s.signed && matchId(recording) && canVerify;
    return canPost ? btn('postScore', trophy() + postLabel(), 'secondary') : '';
  }
  const owner = deviceToken || read('parley-owner', null) || crypto.randomUUID();
  if (!deviceToken) {
    remember('parley-owner', JSON.stringify(owner));
  }
  // The leaderboard to show, or -1 for all of them.
  let rankMode = -1;
  const defaultAlias = () => read('parley-name', null) || 'Player ' + owner.slice(-4);
  function pastWins() {
    const wins = new Map(
      [...cloudRecords.values()]
        .filter((entry) => entry.points != null)
        .map((entry) => [entry.id, entry]),
    );
    for (const { id, s: state } of localMatches()) {
      if (state.signed) {
        wins.set(id, { id, points: scoreDeal(state).points, badges: achievements(state) });
      }
    }
    return [...wins.values()];
  }
  const scoreRequest = (data) =>
    postForJson('/api/results', { ...data, owner }, { timeout: 10000 });
  const scoreFail = () =>
    t(
      'Could not update standings. Check your connection. Online results need an active room.|Kunde inte uppdatera listan. Kontrollera anslutningen. Onlineresultat kräver ett aktivt rum.|Не удалось обновить рейтинг. Проверьте соединение. Для сетевого результата нужна активная комната.',
    );
  function changeStanding(act, matchid) {
    scoreRequest({ a: act, matchid })
      .then(scoresPage)
      .catch(() => box(ranking(), `<p>${scoreFail()}</p>`));
  }
  function publicRow(row, k) {
    const seatNote = [ONLINE, COMPUTER].includes(row.mode) ? ` · ${side(row.seat)}` : '';
    const hideButton = () =>
      btn('hideFilm', t('Withdraw replay|Dölj repris|Скрыть повтор'), 'gold', dataId(row.mine));
    const filmLinks = () => markup`
      <div class="filmLinks">
        ${btn('viewPublic', icon('play', 14) + watchName(), 'gold', dataId(row.watchid))}
        ${row.mine ? hideButton() : ''}
      </div>`;
    return markup`
      <article class="result">
        <div class="rank">${k < 3 && trophy()}${k + 1}</div>
        <div>
          <b>${safeAlias(row.alias)}</b> · ${scenarios(row.scenario)}
          <small>
            ${boardModes()[row.mode]}${seatNote} · ${row.cards} ${t('cards|kort|карт')} · ${side(SELLER)} ${row.split}% / ${side(BUYER)} ${100 - row.split}%
          </small>
          ${ribbons(row.badges)}
          ${row.watchid ? filmLinks() : ''}
        </div>
        <div class="rankscore">
          ${row.points}<small>/100</small>
          ${row.mine ? btn('unpost', removeLabel(), 'gold', dataId(row.mine)) : ''}
        </div>
      </article>`;
  }
  function rankStats() {
    const wins = pastWins().sort((a, b) => b.points - a.points);
    const [best] = wins;
    const badges = allBadges(wins);
    const earned = awardNames().filter((_, k) => hasAward(badges, k)).length;
    return {
      stats: markup`
        <div class="myStats">
          <b>${trophy()} ${t('Your best|Ditt bästa|Ваш рекорд')} ${best ? best.points + '/100' : '—'}</b>
          <span>${t('Wins|Vinster|Победы')} · ${wins.length}</span>
          ${btn('medals', `${icon('star', 15)}${earned}/7`, 'gold')}
        </div>`,
      bestLink: best
        ? btn(
            'bestRun',
            t('Review personal best|Visa ditt rekord|Мой рекорд'),
            'secondary',
            dataId(best.id),
          )
        : '',
    };
  }
  // The archive can hold better matches than this device, so the numbers can change once it answers.
  async function refreshStats() {
    const holder = $('#statsHolder');
    try {
      await listCloud();
    } catch {
      // The numbers from this device stay on screen.
      return;
    }
    if (holder.isConnected) {
      const { stats, bestLink } = rankStats();
      holder.innerHTML = stats;
      $('#bestLink').innerHTML = bestLink;
    }
  }
  const emptyStandings = () => markup`
    <div class="emptyRanks">
      ${trophy()}
      <h3>${watchable ? t('No shared replays yet|Inga delade repriser än|Пока нет общих повторов') : t('The first place is open|Förstaplatsen är ledig|Первое место свободно')}</h3>
      <p>${t('Sign a deal, then choose Share score.|Skriv på en affär och välj sedan Dela resultat.|Заключите сделку, а потом нажмите «Опубликовать результат».')}</p>
    </div>`;
  // The player's own scores that are not in the list above, so they can be removed too.
  const otherScores = (ids) => markup`
    <details>
      <summary>${t('Manage my other scores|Hantera övriga resultat|Остальные мои результаты')}</summary>
      ${ids.map((id) => btn('unpost', `${removeLabel()} · ${id.slice(0, 7)}`, 'option', dataId(id)))}
    </details>`;
  function standings({ rows, mine }) {
    const unlisted = mine.filter((id) => !rows.some((row) => row.mine === id));
    return markup`
      ${rows.length ? rows.map(publicRow) : emptyStandings()}
      ${unlisted.length > 0 && otherScores(unlisted)}`;
  }
  async function scoresPage() {
    const { stats, bestLink } = rankStats();
    const boards = [
      [-1, t('All modes|Alla lägen|Все режимы')],
      ...boardModes().map((name, mode) => [mode, name]),
    ];
    box(
      ranking(),
      markup`
        <div id="statsHolder">${stats}</div>
        <p>${t('Top 50 shared deals. Both players share the score. Fewer cards break ties. Online results are verified against the room. Other modes are practice results from players’ devices.|Topp 50 delade avtal. Båda delar poängen. Färre kort vinner vid lika resultat. Onlinedueller verifieras i spelrummet. Övriga resultat är övning från spelarnas enheter.|50 лучших сделок с общим счётом. При равенстве выигрывает пара с меньшим числом карт. Сетевые партии проверяются по комнате. Остальные результаты тренировочные, с устройств игроков.')}</p>
        <div class="standToolbar">
          ${picker('rank', boards, rankMode, ranking())}
          ${btn('filterFilm', icon('play', 15) + t('With replay|Med repris|С повтором'), 'filterFilm', pressed(watchable))}
        </div>
        ${btn('sampleFilm', icon('play', 15) + exampleName(), 'sampleFilm')}
        <div id="standings"  role="status">…</div>
        <div class="actions flex">
          <span id="bestLink">${bestLink}</span>
          ${btn('medals', awardsLabel(), 'secondary')}
          ${btn('challenge', challengeName(), 'gold')}
        </div>`,
    );
    modal.classList.add('rankDialog');
    const el = $('#standings');
    refreshStats();
    try {
      el.innerHTML = standings(await scoreRequest({ a: 'board', mode: rankMode, watchable }));
    } catch {
      el.textContent = scoreFail();
    }
  }
  function openLeaderboard() {
    rankMode = -1;
    watchable = false;
    scoresPage();
  }
  function toggleWatchable() {
    watchable = !watchable;
    scoresPage();
  }
  function medals() {
    const badges = allBadges(pastWins());
    const award = (name, k) => {
      const isEarned = hasAward(badges, k);
      return markup`
        <article>
          <b class="${isEarned ? 'gold' : ''}">${icon(isEarned ? 'star' : 'target', 15)} ${name}</b>
          <p>${awardText()[k]}</p>
        </article>`;
    };
    box(awardsLabel(), awardNames().map(award).join('') + btn('leader', ranking(), 'primary'));
  }
  function postDialog() {
    const { s: state } = record();
    const { points, share } = scoreDeal(state);
    box(
      postLabel(),
      markup`
        <h3>${scenarios(state.c)} · ${points}/100 · ${share.join('/')}</h3>
        ${ribbons(achievements(state))}
        <p>${t('Everyone will see your nickname, score and awards, plus which story and side you played. Your secret limits stay secret.|Alla ser ditt smeknamn, dina poäng och utmärkelser, och vilken berättelse och sida du spelade. Dina hemliga gränser förblir hemliga.|Все увидят ваш ник, очки и награды, а ещё историю и сторону, за которую вы играли. Тайные границы останутся тайными.')}</p>
        <input id="alias" maxlength="${ALIAS_LENGTH}" aria-label="${t('Nickname|Smeknamn|Ник')}" value="${safeAlias(defaultAlias())}">
        <label class="shareReplay">
          <input type="checkbox" id="shareReplay">
          <span>
            <b>${t('Let others watch this game|Låt andra se matchen|Разрешить смотреть эту игру')}</b>
            <small>${t('They’ll see the cards, the chat and the prices. Leave it off to share only your score.|De ser korten, samtalet och priserna. Lämna rutan tom för att bara dela poängen.|Будут видны карты, разговор и цены. Не ставьте галочку, если хотите поделиться только счётом.')}</small>
          </span>
        </label>
        <p id="rankError"  role="alert"></p>
        ${btn('publishScore', postLabel(), 'primary')}`,
    );
  }
  // What the server needs to check a result: an online match by its room, any other by playing it again.
  function proofOf(recording) {
    if (recording.mode === ONLINE) {
      return game.id === recording.id ? { key: game.key, code: game.code } : {};
    }
    const { s: state } = recording;
    return {
      challenge: !!state.challenge,
      cards: state.cards,
      opening: state.openingHands,
      event: state.surprise,
      limit: state.limit,
      c: state.c,
      moves: state.log.map((entry, k) => ({
        id: entry.id,
        rx: entry.rx,
        rate: entry.after.rate,
        term: entry.after.term,
        rolls: state.rollTape?.[k],
      })),
    };
  }
  async function sendResult() {
    const recording = record();
    const error = $('#rankError');
    const alias = $('#alias').value.trim();
    if (alias.length < 2 || alias !== safeAlias(alias)) {
      error.textContent = t(
        'Use 2–22 letters, numbers, spaces or . _ -|Använd 2–22 bokstäver, siffror, mellanslag eller . _ -|Введите 2–22 буквы, цифры, пробелы или . _ -',
      );
      return;
    }
    const button = modal.querySelector('[data-act=publishScore]');
    button.disabled = true;
    try {
      const mode = standingsMode(recording);
      await scoreRequest({
        a: 'post',
        share: $('#shareReplay').checked,
        archiveId: recording.id,
        matchid: matchId(recording),
        mode,
        alias,
        seat: recording.seat,
        ...proofOf(recording),
      });
      localStorage.setItem('parley-name', JSON.stringify(alias));
      if (modal.open && error === $('#rankError')) {
        rankMode = mode;
        watchable = false;
        scoresPage();
      }
    } catch {
      error.textContent = scoreFail();
      button.disabled = false;
    }
  }

  // ---------- The rescue puzzle ----------
  const challengeName = () =>
    t('Puzzle: save the deal|Klurig: rädda affären|Задачка: спасти сделку');
  function challengeBox() {
    box(
      challengeName(),
      markup`
        <div class="rescueArt">${art(SELLER, PROOF)}</div>
        <p>${t('Trouble! Your crew was sent to another job, and Maya asks what happens if the start goes wrong. The price on the table is $71,250.|Kris! Ditt folk skickades till ett annat jobb, och Maya undrar vad som händer om starten går fel. Priset på bordet är 71 250 dollar.|Беда! Вашу команду забрали на другую работу, а Майя спрашивает, что будет, если запуск сорвётся. На столе цена 71 250 долларов.')}</p>
        <div class="warning">${riskName(SELLER)} <b>76</b> · ${t('max|max|максимум')} 62</div>
        <p>${t('You get one turn to calm things down. After that, three turns are left to sign, counting Maya’s. Tip: look at your star card.|Du har ett drag på dig att lugna läget. Sedan återstår tre drag för att skriva på, Mayas inräknade. Tips: titta på ditt stjärnkort.|У вас один ход, чтобы всех успокоить. Потом останется три хода до подписи, считая ходы Майи. Совет: посмотрите на карту со звездой.')}</p>
        ${btn('rescue', icon('play', 16) + t('Play as seller|Spela som säljare|Играть за продавца'), 'primary')}`,
    );
  }

  // ---------- Settings ----------
  function languageBox() {
    const option = (name, k) =>
      btn('lang', name + (k === lang ? icon('check') : ''), 'option', num(k));
    box('English · Svenska · Русский', ['English', 'Svenska', 'Русский'].map(option).join(''));
  }
  function changeLanguage(n) {
    lang = n;
    try {
      localStorage.setItem('parley-language', n);
    } catch {
      // Storage is full or blocked. The language still changes, only this visit remembers it.
    }
    history.replaceState(null, '', '/' + LANGUAGES[n] + location.search + location.hash);
    draw();
  }

  // ---------- What every button does ----------
  // The names are the data-act values in the markup. Each gets the button's data-n and data-id.
  const actions = {
    // Start screen and new game
    home: goHome,
    quick: quickGame,
    resumeGame() {
      enterGame();
      drawFromTop();
      poll();
    },
    setup: openSetup,
    mode(n) {
      tabMode = n;
      setup();
    },
    seat(n) {
      tabSeat = n;
      setup();
    },
    limit(n) {
      tabLimit = n;
      setup();
    },
    level(n) {
      tabLevel = n;
      chooseSurprise();
    },
    start: startChosen,
    language: languageBox,
    lang: changeLanguage,

    // Help
    guide: ruleBook,
    help: ruleBook,
    academy: openAcademy,
    variants: showVariants,

    // The board
    takeSeat,
    brief: showBrief,
    intel: () => box(intelName(), evidence(original(), viewer(original()))),
    history: () => historyDeal(original()),
    uncover,
    needReply: pointToReplies,
    rx: chooseReply,
    suit: chooseStack,
    intent: chooseCard,
    commit: playChosenCard,
    listen,
    sign: () => submitCard(ACCEPT),
    walk: askToLeave,
    quit: () => submitCard(WALK_AWAY),

    // What if?
    board: () => showMap(false),
    map: () => showMap(true),
    testMove: openMapFromTop,
    forecastHelp: explainMap,
    node: followBranch,
    bestLine: showBestLine,
    planRx: choosePlanReply,
    newPlan: usePlan,

    // Online room
    create: () => online('create'),
    join: () => online('join'),
    copylink: () => copyText(link()),
    copycode: () => copyText(game.code),

    // Watching
    watch: () => watch(record()),
    fromStart: () => watch(record()),
    seek: watchFrom,
    filmJump: jumpTo,
    prev: () => jumpTo(playback.pos - 1),
    next: stepForward,
    pause: togglePause,
    speed: changeSpeed,
    exitWatch,
    retryMove: (n) => startPractice(practiceAt(original(), n), SHARED_SCREEN),

    // Two AIs
    demo() {
      leaveMatch();
      start(WATCH_AI, SELLER, tabCase);
    },
    freeAI: (n) => freeAI(!!n),
    activate: (n) => activate(!!n),
    resumeKey: () => modelBox(true),
    disconnect() {
      disconnect();
      paused = true;
      draw();
    },

    // Past games and linked devices
    archive,
    openFilm: (n, id) => openFilm(id),
    devices,
    makePin: () => changeLink(makePin),
    revokeLinks: () => changeLink(revokeLinks),
    connectLink: () => changeLink(connectLink, needsFreshCode),
    disconnectLink: () => changeLink(disconnectLink),

    // Leaderboard
    leader: openLeaderboard,
    medals,
    bestRun: (n, id) => openFilm(id, true),
    postScore: postDialog,
    publishScore: sendResult,
    unpost: (n, id) => changeStanding('remove', id),
    hideFilm: (n, id) => changeStanding('hide', id),
    filterFilm: toggleWatchable,
    viewPublic: (n, id) => publicWatch(id),
    sampleFilm: guidedFilm,
    challenge: challengeBox,
    rescue: () => startPractice(rescueDeal(), COMPUTER),
  };
  function handle(act, n, id) {
    if (act.startsWith('lesson')) {
      lessons.handle(act, n);
      return;
    }
    // Some buttons, like "dismiss", only close the dialog and have nothing more to do.
    actions[act]?.(n, id);
  }

  // ---------- Page events ----------
  // These buttons sit in a dialog and change it or need it. Every other button closes it first.
  const KEEPS_DIALOG_OPEN = new Set([
    'variants',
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
  ]);
  document.addEventListener('click', (ev) => {
    const target = ev.target.closest('button[data-act],a.brand');
    if (!target) {
      return;
    }
    if (target.tagName === 'A') {
      // Let the browser open the start page in a new tab or window.
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) {
        return;
      }
      ev.preventDefault();
    }
    const { act, n, id } = target.dataset;
    if (modal.open && !act.startsWith('lesson') && !KEEPS_DIALOG_OPEN.has(act)) {
      modal.close();
    }
    handle(act, Number(n), id);
  });
  function handlePick(key, value) {
    if (key === 'rank') {
      rankMode = value;
      scoresPage();
      return;
    }
    if (key === 'term') {
      term = value;
    } else if (key === 'rate') {
      rate = value;
    }
    draw();
    focusQuietly($(`[data-dpick="${key}"]`));
  }
  document.addEventListener('change', (ev) => {
    const value = Number(ev.target.value);
    if (ev.target.id === 'scenario') {
      chooseStory(value);
    } else if (ev.target.dataset.dpick) {
      handlePick(ev.target.dataset.dpick, value);
    }
  });
  document.addEventListener('pointermove', sweep);
  document.addEventListener('focusin', liftFocusedCard);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearTimeout(timer);
    } else {
      draw();
    }
  });
  modal.addEventListener('close', () => {
    // Another dialog can open before this event arrives.
    if (modal.open) {
      return;
    }
    if (location.hash === '#guide') {
      history.replaceState(null, '', location.pathname);
    }
    clearSecrets();
    dealTimer();
  });
  modal.addEventListener('click', (ev) => {
    if (ev.target !== modal) {
      return;
    }
    // A click on the dark area around the dialog also has the dialog as its target.
    const edges = modal.getBoundingClientRect();
    const isOutside =
      ev.clientX < edges.left ||
      ev.clientX > edges.right ||
      ev.clientY < edges.top ||
      ev.clientY > edges.bottom;
    if (isOutside) {
      modal.close();
    }
  });
  window.addEventListener('resize', fitTree);
  window.addEventListener('online', syncOld);
  window.addEventListener('storage', (ev) => {
    // Another tab linked or unlinked this device, so every storage key has changed.
    if (ev.key === 'parley-device') {
      location.reload();
    }
  });

  // ---------- Addresses that open something ----------
  const linkedScreens = {
    '#guide': ruleBook,
    '#history': archive,
    '#rescue': challengeBox,
    '#scores': scoresPage,
  };
  const openLinkedScreen = () => linkedScreens[location.hash]?.();
  // Links from the "what to say" pages open the easiest unplayed story about that situation.
  function practise() {
    const kind = location.hash.match(/^#practice=(\d+)$/)?.[1];
    if (kind == null) {
      return;
    }
    const pool = storiesWhere((c) => storyKind(c) === Number(kind)).sort(
      (a, b) => storyLevel(a) - storyLevel(b),
    );
    history.replaceState(null, '', location.pathname);
    if (!pool.length) {
      return;
    }
    disconnect();
    tabLimit = DEFAULT_ROUNDS;
    start(COMPUTER, SELLER, pool.find((c) => !closed().includes(c)) ?? pool[0]);
  }
  function followAddress() {
    const code = invitedTo();
    if (!code) {
      menu = location.hash !== '#play' || !hasMatch;
      playback = null;
      draw();
    } else if (code !== game.code) {
      invite = code;
      box(modeName(ONLINE), joinForm());
    }
    openLinkedScreen();
    practise();
  }
  function showInvitation() {
    tabMode = ONLINE;
    box(
      modeName(ONLINE),
      `<p>${t('A friend wants to make a deal with you. Ready?|En vän vill göra affär med dig. Är du redo?|Друг хочет заключить с вами сделку. Готовы?')}</p>${joinForm()}`,
    );
  }

  save();
  draw();
  poll();
  syncOld();
  finishSignIn();
  openLinkedScreen();
  practise();
  window.addEventListener('hashchange', followAddress);
  // Fetch the full sheets once the start screen has settled. The build adds the version inside url().
  const SHEETS =
    pictureFormat === 'avif'
      ? ['url(atlas.avif)', 'url(buyer.avif)']
      : ['url(atlas.webp)', 'url(buyer.webp)'];
  window.addEventListener('load', () =>
    setTimeout(() => {
      for (const sheet of SHEETS) {
        new Image().src = sheet.slice('url('.length, -1);
      }
    }, 2500),
  );
  if (invite && invite !== game.code) {
    showInvitation();
  }
})();
