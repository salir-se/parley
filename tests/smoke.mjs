// Plays real matches in Chromium and checks every turn against the rules engine.
//   bun run test:smoke                       local server with a disposable database
//   SMOKE_URL=https://… bun run test:smoke   a deployed site
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const issues = new Map();
const shots = process.env.SMOKE_SHOTS;
let turns = 0;
let matches = 0;
function report(where, text) {
  const known = issues.get(text);
  if (known) {
    known.count++;
  } else {
    issues.set(text, { where, count: 1 });
  }
}
async function localServer() {
  const dir = mkdtempSync(join(tmpdir(), 'parley-smoke-'));
  const probe = createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const { port } = probe.address();
  await new Promise((r) => probe.close(r));
  const child = spawn(process.execPath, ['src/server/start.mjs'], {
    env: {
      ...process.env,
      PORT: String(port),
      HOST: '127.0.0.1',
      PUBLIC_ORIGIN: '',
      PARLEY_DB: join(dir, 'smoke.sqlite'),
    },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  await Promise.race([
    once(child.stdout, 'data'),
    once(child, 'exit').then(() => {
      throw Error('server stopped');
    }),
  ]);
  return {
    url: 'http://127.0.0.1:' + port,
    async stop() {
      if (child.exitCode === null && child.signalCode === null) {
        const gone = once(child, 'exit');
        child.kill('SIGTERM');
        await gone;
      }
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
const LANGS = ['en', 'sv', 'ru'];
const SIZES = {
  desktop: { width: 1280, height: 800 },
  phone: { width: 375, height: 740 },
  small: { width: 320, height: 640 },
};
async function open(browser, url, { lang = 0, size = 'desktop', name }) {
  const context = await browser.newContext({ viewport: SIZES[size], reducedMotion: 'reduce' });
  await context.addInitScript((l) => localStorage.setItem('parley-language', l), lang);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', (e) => report(name, 'page error: ' + e.message));
  page.on('response', (r) => {
    if (r.status() >= 400) {
      report(name, 'HTTP ' + r.status() + ' ' + new URL(r.url()).pathname);
    }
  });
  await page.clock.install();
  await page.goto(url);
  return page;
}
// Fanned cards overlap, so activate controls directly instead of by coordinates.
const press = (page, act, n) =>
  page.evaluate(
    ([act, n]) => {
      const b = [...document.querySelectorAll('[data-act="' + act + '"]')].find(
        (b) => !b.disabled && b.offsetParent && (n == null || b.dataset.n === String(n)),
      );
      b?.click();
      return !!b;
    },
    [act, n],
  );
const must = async (page, act, n) => {
  if (!(await press(page, act, n))) {
    throw Error('no usable control: ' + act + (n == null ? '' : ' ' + n));
  }
};
const state = (page) => page.evaluate(() => JSON.parse(sessionStorage.getItem('parley-game')));
// Generic checks for any screen: leftover template text, clipped content and sideways scrolling.
async function inspect(page, name, screen) {
  const found = await page.evaluate(
    ({ screen, ru }) => {
      const out = [];
      const root = document.querySelector('dialog[open]') || document.body;
      const text = root.innerText;
      for (const m of text.matchAll(/.{0,30}(undefined|NaN|\[object|null\b|\{\w+\}|\|).{0,30}/g)) {
        out.push('broken text: ' + m[0].trim());
      }
      for (const m of text.matchAll(
        /.{0,30}(\.\.(?!\.)|,\.|\s[,.;](?=\s)|\?\.|!\.|“\s|(?<!\p{L}[.,]?)\s”(?!\p{L})|\b(\p{L}{3,}) \2\b).{0,20}/giu,
      )) {
        out.push('punctuation or repeated word: ' + m[0].trim());
      }
      // A room code can be all letters, so it is not a missing translation.
      if (ru) {
        for (const m of text.matchAll(/\b[A-Za-z]{4,}(?: [A-Za-z]{3,})+\b/g)) {
          if (
            !/^[A-Z2-9]{5} [A-Z2-9]{5}$/.test(m[0]) &&
            !/Alex|Maya|Reed|Chen|English|Parley|GPT|OpenAI|API/i.test(m[0])
          ) {
            out.push('untranslated: ' + m[0]);
          }
        }
      }
      if (document.documentElement.scrollWidth > innerWidth + 1) {
        out.push(
          'page scrolls sideways by ' + (document.documentElement.scrollWidth - innerWidth) + 'px',
        );
      }
      // A dialog scrolls on its own, so the page check above can't see it.
      if (root.matches('dialog') && root.scrollWidth > root.clientWidth + 1) {
        const edge = root.getBoundingClientRect().left + root.clientLeft + root.clientWidth;
        const wide = [...root.querySelectorAll('*')].filter(
          (e) => e.getBoundingClientRect().right > edge + 1,
        )[0];
        out.push('dialog scrolls sideways because of ' + (wide?.className || wide?.tagName));
      }
      for (const el of root.querySelectorAll(
        'button,p,b,h1,h2,h3,strong,small,span,.paper,.script,blockquote',
      )) {
        if (
          !el.checkVisibility() ||
          !el.textContent.trim() ||
          el.closest('.sr,[aria-hidden=true]')
        ) {
          continue;
        }
        const css = getComputedStyle(el);
        const hide = (v) => v === 'hidden' || v === 'clip';
        if (
          (hide(css.overflowX) && el.scrollWidth > el.clientWidth + 2) ||
          (hide(css.overflowY) && el.scrollHeight > el.clientHeight + 3)
        ) {
          out.push(
            'clipped ' + (el.className || el.tagName) + ': ' + el.textContent.trim().slice(0, 50),
          );
        }
      }
      for (const el of root.querySelectorAll('button')) {
        if (el.checkVisibility() && !(el.innerText.trim() || el.getAttribute('aria-label'))) {
          out.push('button without a name: ' + el.dataset.act);
        }
      }
      return out.map((x) => x + ' @' + screen);
    },
    { screen, ru: / ru /.test(name) },
  );
  for (const x of found) {
    report(name, x);
  }
}
async function snap(page, file) {
  if (shots) {
    await page.screenshot({
      path: join(shots, file.replace(/\W+/g, '-') + '.png'),
      fullPage: true,
    });
  }
}
// What the board must show for the state it was drawn from.
async function checkBoard(page, name) {
  const bad = await page.evaluate(() => {
    const g = JSON.parse(sessionStorage.getItem('parley-game'));
    const s = g.s;
    const out = [];
    const norm = (x) => (x || '').replace(/\s+/g, ' ').trim();
    const i = [1, 2].includes(g.mode) ? g.seat : s.turn;
    const p = s.secret[i];
    const same = (label, a, b) => {
      if (norm(a) !== norm(b)) {
        out.push(label + ' shows "' + norm(a) + '", engine says "' + norm(b) + '"');
      }
    };
    const title = document.querySelector('.dealTitle');
    if (!title.innerText.includes(money(cash(s)))) {
      out.push('title price is not ' + money(cash(s)));
    }
    if (
      !norm(title.innerText).includes(
        Math.min(s.limit, 1 + Math.floor(s.log.length / 2)) + ' / ' + s.limit,
      )
    ) {
      out.push('title round is wrong');
    }
    if (s.over || s.turn !== i) {
      return out;
    }
    const meters = [...document.querySelectorAll('.controlRail .meter')].map((m) => [
      m.children[1].innerText,
      m.children[2].innerText,
      m.classList.contains('danger'),
    ]);
    const expect = [
      [
        money(cash(s)),
        t(i ? 'max |max |до ' : 'min |minst |от ') + money(cash(s, p.money)),
        i ? s.rate > p.money : s.rate < p.money,
      ],
      [s.risk[i], t('max |max |до ') + p.risk, s.risk[i] > p.risk],
      [s.trust[i], t('min |minst |от ') + p.trust, s.trust[i] < p.trust],
    ];
    expect.forEach((e, k) =>
      e.forEach((v, n) => same('meter ' + k + '.' + n, String(meters[k]?.[n]), String(v))),
    );
    same(
      'four lights',
      [...document.querySelectorAll('.lightRow .lamp')].map((e) => e.className.slice(-1)).join(''),
      lights(visible(s, i)).join(''),
    );
    const canSign = s.log.at(-1)?.kind === 4 && !gates(s).length;
    same(
      'sign offered',
      String(!!document.querySelector('[data-act=sign]')),
      String(g.mode === 1 ? !!s.canAccept : canSign),
    );
    same(
      'cards in piles',
      String(
        [...document.querySelectorAll('.pile small')].reduce((a, x) => a + Number(x.innerText), 0),
      ),
      String(catalog(p).length),
    );
    return out;
  });
  for (const x of bad) {
    report(name, x);
  }
}
// Choose a move in the UI, remember what it promised, play it and compare with the outcome.
async function playTurn(page, name, plan) {
  const before = (await state(page)).s;
  if (plan.id === 70) {
    await must(page, 'sign');
  } else if (plan.id === 80) {
    await must(page, 'walk');
    await inspect(page, name, 'leave question');
    await must(page, 'quit');
  } else if (plan.id === 60) {
    if (before.log.length) {
      await must(page, 'rx', plan.rx);
    }
    await must(page, 'listen');
  } else {
    if (before.log.length) {
      await must(page, 'rx', plan.rx);
    }
    await must(
      page,
      'suit',
      Math.floor(plan.id / 10) === 5 || plan.id >= 50 ? 5 : Math.floor(plan.id / 10),
    );
    await must(page, 'intent', plan.id);
    if (Math.floor(plan.id / 10) === 3) {
      await page.selectOption('[data-dpick=rate]', String(plan.rate));
      await page.selectOption('[data-dpick=term]', String(plan.term));
    }
    const seen = await page.evaluate(() => {
      const c = document.querySelector('.spread .chosen');
      const q = (x) => x?.innerText.replace(/[“”]/g, '').replace(/\s+/g, ' ').trim();
      return {
        line: q(c.querySelector('.script')),
        reply: q(document.querySelector('.rx[aria-pressed=true] span')),
        fx: [...c.querySelectorAll('.impacts b')].map((b) => Number(b.innerText)),
      };
    });
    plan.seen = seen;
    await inspect(page, name, 'card chosen');
    if (plan.shot) {
      await snap(page, name + ' turn ' + before.log.length);
    }
    await must(page, 'commit');
  }
  const after = (await state(page)).s;
  const bad = await page.evaluate(
    ([before, after, plan]) => {
      const out = [];
      const i = before.turn;
      const o = 1 - i;
      const e = after.log[before.log.length];
      const clamp01 = (v) => Math.max(0, Math.min(100, v));
      if (!e) {
        return ['the move was not recorded'];
      }
      // Re-run the engine with the recorded random draws.
      const tape = (after.rollTape?.[before.log.length] || []).slice();
      const redo = moveDeal(
        before,
        { id: plan.id, rx: e.rx, rate: e.after.rate, term: e.after.term },
        () => tape.shift(),
      );
      for (const k of [
        'turn',
        'risk',
        'trust',
        'crisis',
        'rate',
        'term',
        'seen',
        'over',
        'count',
        'signed',
      ]) {
        if (JSON.stringify(redo[k]) !== JSON.stringify(after[k])) {
          out.push('engine disagrees on ' + k);
        }
      }
      if (
        plan.id < 60 &&
        (e.rate ?? after.rate) !== undefined &&
        Math.floor(plan.id / 10) === 3 &&
        (after.rate !== plan.rate || after.term !== plan.term)
      ) {
        out.push('offer changed after playing');
      }
      if (plan.seen) {
        const ev = [
          [0, 0],
          [0, 31],
          [30, 0],
          [0, 0],
          [19, 19],
          [0, 0],
        ][e.event];
        const tv = e.event === 3 ? 8 : e.event === 5 && o === 1 ? -10 : 0;
        // Luck and old tricks add to what the card shows. The engine check above covers the exact limits.
        const extra = e.luck != null || e.late?.length;
        const [ft, fm, fo] = plan.seen.fx;
        const want = [
          clamp01(before.trust[o] + ft + tv),
          clamp01(before.risk[i] + fm + ev[i]),
          clamp01(before.risk[o] + fo + ev[o]),
        ];
        const got = [after.trust[o], after.risk[i], after.risk[o]];
        if (!extra) {
          want.forEach((v, k) => {
            if (v !== got[k]) {
              out.push(
                'card promised ' +
                  ['trust', 'own risk', 'their risk'][k] +
                  ' ' +
                  plan.seen.fx[k] +
                  ' but the result differs',
              );
            }
          });
        }
      }
      return out;
    },
    [before, after, plan],
  );
  for (const x of bad) {
    report(name, x);
  }
  if (plan.seen && !after.over) {
    const said = await page.evaluate(() =>
      document
        .querySelector('.exchange blockquote')
        ?.innerText.replace(/[“”]/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
    );
    const promised = (plan.seen.reply ? plan.seen.reply + ' ' : '') + plan.seen.line;
    // The opening move also answers the first objection, so it can start with an extra sentence.
    if (said != null && (before.log.length ? said !== promised : !said.endsWith(promised))) {
      report(
        name,
        'spoken line differs from the preview: "' + promised + '" became "' + said + '"',
      );
    }
  }
  turns++;
  return after;
}
// The player guesses first, then every option is scored. Planning must never change the match.
async function tryPlans(page, name, limit = Infinity) {
  const before = JSON.stringify((await state(page)).s);
  const read = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('.treeNode')].map((e) => ({
        n: +e.dataset.n,
        on: e.getAttribute('aria-pressed') === 'true',
        score: e.querySelector('.score').innerText,
        lamps: e.querySelectorAll('.lamp').length,
      })),
    );
  if ((await read()).some((x) => x.score !== '?')) {
    report(name, 'scores are shown before the player picks');
  }
  const count = (await read()).length;
  await must(page, 'node', Math.min(3, count - 1));
  await page.waitForSelector('.treeStage[data-ready=true] .score:is(.good,.fair,.poor)', {
    timeout: 20000,
  });
  await inspect(page, name, 'decision tree');
  for (let n = 0; n < Math.min(count, limit); n++) {
    await must(page, 'node', n);
    const seen = await read();
    const first = seen.filter((x) => x.n < 10);
    const next = seen.filter((x) => x.n >= 10 && x.n < 20);
    if (
      first.length !== count ||
      seen.some((x) => !(+x.score >= 0 && +x.score <= 100) || x.lamps !== 4)
    ) {
      report(name, 'the tree shows a broken score or light');
    }
    if (
      first
        .filter((x) => x.on)
        .map((x) => x.n)
        .join() !== String(n)
    ) {
      report(name, 'the chosen option is not marked');
    }
    if (next.length > 3) {
      report(name, 'too many answers');
    }
    await inspect(page, name, 'decision tree');
  }
  await must(page, 'bestLine');
  const top = (await read()).filter((x) => x.n < 10);
  if (+top.find((x) => x.on).score !== Math.max(...top.map((x) => +x.score))) {
    report(name, 'the best line does not start with the best score');
  }
  const spill = await page.evaluate(() => {
    const s = document.querySelector('.treeStage').getBoundingClientRect();
    return [...document.querySelectorAll('.treeNode')]
      .filter((e) => {
        const r = e.getBoundingClientRect();
        const b = e.querySelector('b');
        return (
          r.left < s.left - 1 ||
          r.right > s.right + 1 ||
          r.bottom > s.bottom + 1 ||
          b.scrollWidth > b.clientWidth + 1
        );
      })
      .map((e) => e.innerText.replace(/\s+/g, ' '));
  });
  for (const x of spill) {
    report(name, 'tree card does not fit: ' + x);
  }
  if (JSON.stringify((await state(page)).s) !== before) {
    report(name, 'planning changed the match');
  }
  await must(page, 'forecastHelp');
  await inspect(page, name, 'what if help');
  await must(page, 'dismiss');
}
const plan = (page, style) =>
  page.evaluate((style) => {
    const s = JSON.parse(sessionStorage.getItem('parley-game')).s;
    const p = s.secret[s.turn];
    const prev = s.log.at(-1);
    if (prev?.kind === 4 && !gates(s).length) {
      return { id: 70 };
    }
    // Knows both price limits and sees that nothing fits.
    if (
      s.story &&
      stories[s.c][0] === LEAVE &&
      p.intel.includes(0) &&
      !canAgree(s.secret[0].money, s.secret[1].money)
    ) {
      return { id: 80 };
    }
    if (style === 'reckless') {
      return {
        id: p.hand[prev?.kind === 4 || s.log.length % 4 < 2 ? 4 : 3][0],
        rx: prev ? 0 : -1,
        rate: s.turn ? 80 : 100,
        term: 1 - p.priority,
      };
    }
    if (style === 'listener' && prev && prev.id !== 60 && s.log.length % 4 === 2) {
      return { id: 60, rx: 1 };
    }
    const a = aiMove(s);
    if (!prev) {
      a.rx = -1;
    }
    return a;
  }, style);
async function result(page, name) {
  const bad = await page.evaluate(() => {
    const s = JSON.parse(sessionStorage.getItem('parley-game')).s;
    const x = scoreDeal(s);
    const text = document.querySelector('.summary')?.innerText || '';
    const out = [];
    if (!text) {
      return ['no result screen'];
    }
    if (s.signed && !text.includes(x.points + '/100')) {
      out.push('result does not show ' + x.points + '/100');
    }
    if (!document.querySelector('.takeaway')?.innerText.trim()) {
      out.push('result has no takeaway');
    }
    if (goodWalk(s) && !text.includes(x.points + '/100')) {
      out.push('a good walk-away shows no points');
    }
    if (s.signed) {
      if (x.share[0] + x.share[1] !== 100) {
        out.push('shares do not add up to 100');
      }
      for (const v of [...x.gain, x.total]) {
        if (!text.includes(money(v))) {
          out.push('result is missing ' + money(v));
        }
      }
      if (x.gain[0] + x.gain[1] !== x.total) {
        out.push('gains do not add up');
      }
    }
    return out;
  });
  for (const x of bad) {
    report(name, x);
  }
  await inspect(page, name, 'result');
  await snap(page, name + ' result');
}
async function setup(page, name, { mode, seat = 0, limit = 5 }) {
  await must(page, 'setup');
  await inspect(page, name, 'setup');
  await must(page, 'mode', mode);
  if (mode === 1 || mode === 2) {
    await must(page, 'seat', seat);
  }
  await must(page, 'limit', limit);
}
async function match(
  browser,
  url,
  { mode, seat = 0, limit = 5, style = 'sensible', lang = 0, size = 'desktop', story },
) {
  const name =
    [
      story == null ? '' : 'story ' + story,
      ['both sides', 'online', 'vs AI', 'AI demo'][mode],
      seat ? 'buyer' : 'seller',
      style,
      LANGS[lang],
      size,
    ].join(' ') + ' ';
  const page = await open(browser, url, { lang, size, name });
  try {
    await inspect(page, name, 'menu');
    await snap(page, name + 'menu');
    await setup(page, name, { mode, seat, limit });
    if (story != null) {
      await page.selectOption('#scenario', String(story));
      await inspect(page, name, 'story chosen');
    }
    await must(page, 'start');
    await inspect(page, name, 'case brief');
    await snap(page, name + 'brief');
    await must(page, 'takeSeat');
    let g;
    let done = false;
    for (let step = 0; step < limit * 2 + 4; step++) {
      g = await state(page);
      if (g.s.over) {
        done = true;
        break;
      }
      if (mode === 2 && g.s.turn !== seat) {
        const n = g.s.log.length;
        await page.clock.runFor(3100);
        turns++;
        if ((await state(page)).s.log.length !== n + 1) {
          throw Error('the AI did not move');
        }
        continue;
      }
      if (await press(page, 'uncover')) {
        await inspect(page, name, 'hand reveal');
      }
      await checkBoard(page, name);
      await inspect(page, name, 'board');
      if (step < 3) {
        await must(page, 'map');
        await inspect(page, name, 'what if map');
        if (step !== 1) {
          await tryPlans(page, name, step ? 1 : Infinity);
        }
        if (!step) {
          await snap(page, name + 'map');
        }
        await must(page, 'board');
        for (const [act, label] of [
          ['intel', 'intelligence'],
          ['history', 'conversation'],
          ['help', 'help'],
        ]) {
          await must(page, act);
          await inspect(page, name, label);
          if (act === 'help') {
            for (let n = 1; n < 5; n++) {
              await must(page, 'lessonPage', n);
              if (n === 3) {
                await must(page, 'lessonPlan', 2);
              }
              await inspect(page, name, 'help page ' + (n + 1));
              if (n === 3 && !step) {
                await snap(page, name + 'help plan');
              }
            }
          }
          if (!step) {
            await snap(page, name + label);
          }
          await must(page, 'dismiss');
        }
      }
      if (step === 2) {
        // A reload must resume the same turn.
        await page.reload();
        if (
          (await state(page)).s.log.length !== g.s.log.length ||
          !(await page.$('.controlRail,.handoff'))
        ) {
          report(name, 'reload lost the match');
        }
        if (await press(page, 'uncover')) {
          await inspect(page, name, 'hand reveal');
        }
      }
      await playTurn(page, name, { ...(await plan(page, style)), shot: step < 3 });
    }
    if (!done && !(await state(page)).s.over) {
      throw Error('the match never ended');
    }
    await result(page, name);
    // Every recorded turn must replay without errors.
    await must(page, 'watch');
    await must(page, 'pause');
    for (let k = 0; k < (await state(page)).s.log.length; k++) {
      await inspect(page, name, 'replay');
      if (!(await press(page, 'next'))) {
        break;
      }
    }
    matches++;
  } catch (e) {
    report(name, 'stopped: ' + e.message.split('\n')[0]);
    await snap(page, name + ' stopped');
  } finally {
    await page.context().close();
  }
}
async function duel(browser, url, { lang = 0, size = 'desktop' }) {
  const name = 'online duel ' + LANGS[lang] + ' ' + size + ' ';
  const pages = [];
  try {
    const host = await open(browser, url, { lang, size, name });
    pages.push(host);
    await setup(host, name, { mode: 1, limit: 5 });
    await inspect(host, name, 'online setup');
    await must(host, 'create');
    await host.waitForSelector('input.url');
    await inspect(host, name, 'lobby');
    await snap(host, name + 'lobby');
    const guest = await open(browser, await host.inputValue('input.url'), { lang, size, name });
    pages.push(guest);
    await inspect(guest, name, 'invitation');
    await snap(guest, name + 'invitation');
    await must(guest, 'join');
    await guest.waitForSelector('[data-act=takeSeat]');
    await host.clock.runFor(2400);
    await host.waitForSelector('[data-act=takeSeat]');
    await must(host, 'takeSeat');
    await must(guest, 'takeSeat');
    for (let step = 0; step < 12; step++) {
      const views = await Promise.all(pages.map(state));
      const n = views[0].s.log.length;
      if (views[1].s.log.length !== n) {
        throw Error('the two screens are out of step');
      }
      if (views.every((v) => v.s.over)) {
        for (const p of pages) {
          await result(p, name);
        }
        matches++;
        return;
      }
      for (const k of [0, 1]) {
        if (!views[k].s.over && views[k].s.secret[1 - k]) {
          report(name, 'a player received the other hand');
        }
        if (views[k].s.matchid[1 - k]) {
          report(name, 'a player received the other match ID');
        }
        await checkBoard(pages[k], name);
        await inspect(pages[k], name, 'online board');
      }
      const me = views[0].s.turn;
      const s = views[me].s;
      const prev = s.log.at(-1);
      const page = pages[me];
      if (s.canAccept) {
        await must(page, 'sign');
      } else {
        if (prev) {
          await must(page, 'rx', s.risk[me] > 40 ? 2 : 1);
        }
        await must(
          page,
          'suit',
          !s.seen[2] ? 2 : !s.seen[3] ? 3 : s.risk[me] > s.secret[me].risk ? 2 : 4,
        );
        await must(page, 'intent');
        await must(page, 'commit');
      }
      for (const p of [page, pages[1 - me]]) {
        for (let k = 0; k < 20 && (await state(p)).s.log.length === n; k++) {
          await p.clock.runFor(2400);
          await new Promise((r) => setTimeout(r, 60));
        }
      }
      turns++;
    }
    throw Error('the duel never ended');
  } catch (e) {
    report(name, 'stopped: ' + e.message.split('\n')[0]);
    for (const [k, p] of pages.entries()) {
      await snap(p, name + ' stopped ' + k);
    }
  } finally {
    for (const p of pages) {
      await p.context().close();
    }
  }
}
// The free AI sign-in, with OpenRouter and the model replaced by local stand-ins.
async function signIn(browser, url, { lang = 0, size = 'desktop' }) {
  const name = 'free AI sign-in ' + LANGS[lang] + ' ' + size + ' ';
  const page = await open(browser, url, { lang, size, name });
  let reply = 'ok';
  let calls = 0;
  let challenge;
  const say = () => page.evaluate(() => document.querySelector('#keyerror')?.innerText || '');
  try {
    await page.route('https://openrouter.ai/auth**', (r) => {
      const q = new URL(r.request().url()).searchParams;
      const back = new URL(q.get('callback_url'));
      challenge = q.get('code_challenge');
      if (
        q.get('limit') !== '1' ||
        q.get('expiration') !== '1-day' ||
        q.get('code_challenge_method') !== 'S256'
      ) {
        report(name, 'sign-in request lost its safety limits');
      }
      if (reply !== 'cancel') {
        back.searchParams.set('code', 'test-code');
      }
      back.searchParams.set('state', reply === 'forged' ? 'someone-else' : q.get('state'));
      return r.fulfill({ status: 302, headers: { location: back.href } });
    });
    await page.route('https://openrouter.ai/api/v1/auth/keys', async (r) => {
      const { code, code_verifier } = r.request().postDataJSON();
      const hash = Buffer.from(
        await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code_verifier)),
      ).toString('base64url');
      if (code !== 'test-code' || hash !== challenge) {
        report(name, 'the sign-in proof does not match');
      }
      return r.fulfill({ json: { key: 'sk-or-v1-' + 'a1'.repeat(32) } });
    });
    await page.route('**/api/ai', async (r) => {
      const x = r.request().postDataJSON();
      if (x.a !== 'move') {
        return r.continue();
      }
      calls++;
      if (calls % 2) {
        return r.fulfill({
          status: 200,
          json: {
            id: x.ids.includes(70) ? 70 : x.ids[0],
            rx: x.info[13] < 0 ? -1 : 1,
            rate: 90,
            term: 0,
          },
        });
      }
      return r.fulfill({
        status: 200,
        json: { id: x.ids[0], rx: x.info[13] < 0 ? -1 : 0, rate: 95, term: 0 },
      });
    });
    for (reply of ['cancel', 'forged', 'ok']) {
      await must(page, 'setup');
      await must(page, 'mode', 3);
      await must(page, 'start');
      await inspect(page, name, 'AI choices');
      if (reply === 'cancel') {
        await snap(page, name + 'choices');
      }
      await Promise.all([
        page.waitForURL((u) => !u.search && u.href.startsWith(url), { waitUntil: 'load' }),
        must(page, 'freeAI'),
      ]);
      if (reply === 'ok') {
        break;
      }
      await page.waitForFunction(
        (r) =>
          r === 'cancel'
            ? document.querySelector('dialog[open] [data-act=freeAI]')
            : document.querySelector('#keyerror')?.innerText.length > 14,
        reply,
      );
      if (reply === 'cancel' && (await say())) {
        report(name, 'cancelling shows an error: ' + (await say()));
      }
      if (await page.evaluate(() => sessionStorage.getItem('parley-signin'))) {
        report(name, 'sign-in secret was left behind');
      }
      await must(page, 'dismiss');
    }
    await page.waitForSelector('[data-act=takeSeat]');
    await must(page, 'takeSeat');
    if (page.url().includes('code=')) {
      report(name, 'the sign-in code stayed in the address');
    }
    for (let k = 0; k < 3; k++) {
      const n = (await state(page)).s.log.length;
      for (let w = 0; w < 20 && (await state(page)).s.log.length === n; w++) {
        await page.clock.runFor(6300);
        await new Promise((r) => setTimeout(r, 50));
      }
      turns++;
    }
    const g = await state(page);
    if (g.model !== 'openrouter-free' || g.s.log.length < 2) {
      report(name, 'the AI match did not run');
    }
    if (
      JSON.stringify(await page.evaluate(() => ({ ...localStorage, ...sessionStorage }))).includes(
        'sk-or-',
      )
    ) {
      report(name, 'the key was written to browser storage');
    }
    await inspect(page, name, 'AI match');
    await snap(page, name + 'match');
    matches++;
  } catch (e) {
    report(
      name,
      'stopped: ' +
        e.message.split('\n')[0] +
        ' (' +
        reply +
        ', ' +
        page.url().replace(/=[^&]+/g, '=…') +
        ')',
    );
    await snap(page, name + ' stopped');
  } finally {
    await page.context().close();
  }
}
const jobs = [
  { mode: 2, seat: 0 },
  { mode: 2, seat: 1 },
  { mode: 2, seat: 0, size: 'phone' },
  { mode: 2, seat: 1, size: 'phone', lang: 1 },
  { mode: 2, seat: 0, lang: 2, size: 'phone' },
  { mode: 2, seat: 1, lang: 2 },
  { mode: 0, limit: 10, style: 'listener' },
  { mode: 0, lang: 1, size: 'small' },
  { mode: 0, lang: 2, size: 'small', limit: 10 },
  { mode: 0, style: 'reckless' },
  { mode: 0, style: 'reckless', lang: 1 },
  { mode: 0, style: 'reckless', lang: 2, size: 'phone' },
]
  .concat(
    // One story of each situation, spread over languages and sizes.
    [28, 22, 29, 14, 25, 23, 32, 35, 38, 41, 44, 47, 50, 53].map((story, k) => ({
      mode: 2,
      story,
      lang: k % 3,
      size: ['phone', 'desktop', 'small'][k % 3],
    })),
    [
      { mode: 2, story: 36, lang: 1, size: 'phone' },
      { mode: 2, story: 37, seat: 1, lang: 2 },
      { mode: 0, story: 38, lang: 0, size: 'small' },
    ],
  )
  .map((o) => (b, u) => match(b, u, o))
  .concat([
    (b, u) => duel(b, u, {}),
    (b, u) => duel(b, u, { lang: 1, size: 'phone' }),
    (b, u) => duel(b, u, { lang: 2, size: 'small' }),
    (b, u) => signIn(b, u, {}),
    (b, u) => signIn(b, u, { lang: 1, size: 'phone' }),
    (b, u) => signIn(b, u, { lang: 2, size: 'small' }),
  ]);
if (shots) {
  mkdirSync(shots, { recursive: true });
}
const server = process.env.SMOKE_URL
  ? { url: process.env.SMOKE_URL, stop() {} }
  : await localServer();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  // SMOKE_ONLY=signIn runs one kind of check: match, duel or signIn.
  const queue = jobs.filter(
    (j) => !process.env.SMOKE_ONLY || String(j).includes(process.env.SMOKE_ONLY + '('),
  );
  jobs.length = 0;
  jobs.push(...queue);
  await Promise.all(
    Array.from({ length: Number(process.env.SMOKE_WORKERS) || 5 }, async () => {
      for (let job; (job = queue.shift());) {
        await job(browser, server.url);
      }
    }),
  );
} finally {
  await browser.close();
  await server.stop();
}
for (const [text, { where, count }] of issues) {
  console.error(
    '✗ ' + text + '\n    ' + where.trim() + (count > 1 ? ' and ' + (count - 1) + ' more' : ''),
  );
}
console.log(
  matches +
    ' of ' +
    jobs.length +
    ' matches finished, ' +
    turns +
    ' turns checked, ' +
    issues.size +
    ' problems',
);
process.exitCode = issues.size || matches < jobs.length ? 1 : 0;
