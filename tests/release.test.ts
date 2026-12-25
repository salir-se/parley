// The finished build: how pages are delivered, and how a browser recovers from two mixed releases.
import assert from 'node:assert/strict';
import { test } from 'bun:test';

import { fetchBuilt } from './support/built-site';
import { runReleaseGuard } from './support/plain-scripts';

const ORIGIN = 'https://localhost';

const page = await fetchBuilt(ORIGIN + '/');
const html = await page.text();
const revision = /data-build="(v[a-f0-9]{12})"/.exec(html)?.[1] ?? '';

test('a reload downloads nothing when the page is unchanged', async () => {
  assert.equal(page.headers.get('cache-control'), 'no-cache');
  const etag = page.headers.get('etag');
  assert(etag);
  const reload = await fetchBuilt(ORIGIN + '/en', { 'if-none-match': etag });
  assert.equal(reload.status, 304);
});

test.each([
  ['sv-SE,sv;q=0.9,en;q=0.8', 'sv'],
  ['de-DE,ru;q=0.5', 'ru'],
  ['de', 'en'],
  ['', 'en'],
])('the bare address answers a browser asking for "%s" in %s', async (asked, language) => {
  const answer = await fetchBuilt(ORIGIN + '/', { 'accept-language': asked });
  assert.ok((await answer.text()).includes(`<html lang="${language}"`), asked);
});

test('everything a page needs comes in one response, so a release can never mix versions', async () => {
  assert(revision);
  assert.ok(html.includes('class="brand" href="./" data-act="home"'));
  const inlined = [...html.matchAll(/data-from="([a-z]+\.(?:js|css))"/g)].map(([, name]) => name);
  assert.equal(inlined.length, 10);
  assert.ok(!/<script src=|<link rel="stylesheet"/.test(html));

  // Pages from an older release still ask for the files one by one.
  for (const name of inlined) {
    for (const path of [name, `${revision}.${name}`, `v000000000000.${name}`]) {
      const file = await fetchBuilt(`${ORIGIN}/${path}`);
      assert.equal(file.status, 200);
      assert.equal(file.headers.get('cache-control'), 'no-store');
      const body = await file.text();
      assert.ok(html.includes(body.replaceAll('</script', '<\\/script')));
    }
  }
});

interface Visit {
  /** Where the page sends the browser, if it asks for a reload. */
  reloadsTo?: string;
  delay?: number;
  /** The tidy address it shows instead, if it changes the address. */
  tidied?: string;
}

/** Opens a page of one release that runs the script of the current one. */
function openPage(script: string, href: string, pageBuild: string, styleBuild: string): Visit {
  const visit: Visit = {};
  runReleaseGuard(script, {
    document: { currentScript: true, documentElement: { dataset: { build: pageBuild } } },
    location: {
      href,
      replace: (url: string) => {
        visit.reloadsTo = url;
      },
    },
    getComputedStyle: () => ({ getPropertyValue: () => styleBuild }),
    setTimeout: (callback: () => void, delay: number) => {
      visit.delay = delay;
      callback();
    },
    history: {
      replaceState: (_state: unknown, _title: string, url: string) => {
        visit.tidied = url;
      },
    },
  });
  return visit;
}

test.each(['#cards', '#play', '#scores'])(
  'a page with mixed releases reloads three times at most, and keeps %s',
  async (route) => {
    const script = await (await fetchBuilt(ORIGIN + '/ui.js?v=7')).text();
    const delays: (number | undefined)[] = [];
    let visit = openPage(script, `${ORIGIN}/?state=x${route}`, '', '');
    while (visit.reloadsTo !== undefined && delays.length < 9) {
      delays.push(visit.delay);
      visit = openPage(script, visit.reloadsTo, '', '');
    }
    assert.deepEqual(delays, [0, 1500, 3000]);
    assert.equal(visit.tidied, '/?state=x' + route);

    const recovered = openPage(script, `${ORIGIN}/?parley-refresh=2${route}`, revision, revision);
    assert.equal(recovered.reloadsTo, undefined);
    assert.equal(recovered.tidied, '/' + route);
  },
);
