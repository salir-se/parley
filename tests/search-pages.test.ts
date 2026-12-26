// The pages for search engines, AI assistants and link previews.
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'bun:test';

import { stories } from '#engine';
import { LANGUAGES, pageText, quickQuestions } from '~/src/pages/content';
import { films } from '~/src/pages/films';
import { talks } from '~/src/pages/talks';
import type { Language } from '~/src/pages/content';
import { r, setLanguage } from '#i18n';
import { pageTitle } from '@/texts/common';
import { fetchBuilt } from './support/built-site';
import { ROOT } from './support/root';

const ORIGIN = 'https://play.example.org';
const ASSETS = join(ROOT, 'dist/assets');
/** Chat apps skip a preview picture that is bigger than this. */
const MAX_PREVIEW_BYTES = 300_000;

const open = (path: string): Promise<Response> => fetchBuilt(ORIGIN + path);
const read = async (path: string): Promise<string> => (await open(path)).text();

/** Every first group of the pattern, in the order of the text. */
const findAll = (text: string, pattern: RegExp): string[] =>
  [...text.matchAll(pattern)].map((found) => found[1] ?? '');

const addresses = findAll(await read('/sitemap.xml'), /<loc>(.*?)<\/loc>/g);
const pages = await Promise.all(
  addresses.map(async (address) => {
    const response = await open(address.slice(ORIGIN.length));
    return { address, status: response.status, html: await response.text() };
  }),
);
/** What people see: everything outside scripts and styles. */
const visibleHtml = (html: string): string => html.replace(/<(script|style)\b.*?<\/\1>/gs, '');

test('there is a talk for every situation in the game, and the title counts them all', () => {
  const situations = new Set(stories.map(([situation]) => situation));
  const practised = talks.flatMap(({ kind, story }) =>
    story === undefined ? (kind ?? []) : (stories[story]?.[0] ?? []),
  );
  assert.deepEqual(new Set(practised), situations);
  assert.equal(new Set(talks.map((talk) => talk.slug)).size, talks.length);
  for (const text of [...pageText.learnTitle, ...pageText.all]) {
    assert.ok(text.includes(String(talks.length)), text);
  }
});

test('the site map lists every page in every language, each with its own title', () => {
  assert.equal(addresses.length, 3 * (talks.length + 4));
  const titles = pages.map(({ html }) => findAll(html, /<title>(.*?)<\/title>/g)[0]);
  assert(!titles.includes(undefined));
  assert.equal(new Set(titles).size, addresses.length);
});

describe.each(pages)('$address', ({ address, status, html }) => {
  const language = address.split('/')[3] ?? '';

  test('names its language, its own address and all its translations', () => {
    assert.equal(status, 200);
    assert.ok(html.includes(`<html lang="${language}"`));
    assert.ok(html.includes(`<link rel="canonical" href="${address}">`));
    assert.ok(!html.includes('__ORIGIN__'));

    // Every language version must list all versions, or search engines ignore the links.
    const alternate = /<link rel="alternate" hreflang="(..)" href="(.*?)">/g;
    const versions = [...html.matchAll(alternate)];
    assert.deepEqual(
      versions.map(([, code]) => code),
      LANGUAGES,
    );
    for (const [, , version = ''] of versions) {
      assert.ok(addresses.includes(version), version);
    }
  });

  test('has a good description, one heading, a preview and valid structured data', () => {
    const [description = ''] = findAll(html, /<meta name="description" content="(.*?)">/g);
    assert.ok(description.length > 50 && description.length < 200, String(description.length));
    const picture = address.endsWith('/film') ? 'film-share' : `share-${language}`;
    const preview = `property="og:image" content="${ORIGIN}/${picture}.jpg"`;
    assert.ok(html.includes(preview));
    assert.equal(visibleHtml(html).match(/<h1/g)?.length ?? 0, 1);
    for (const data of findAll(html, /<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
      assert.doesNotThrow(() => {
        JSON.parse(data);
      });
    }
  });

  test('has no broken links or pictures', async () => {
    const shown = visibleHtml(html);
    const links = findAll(shown, /href="(\/[^"#]*)/g).filter((link) => !link.endsWith('.png'));
    for (const link of links) {
      assert.equal((await open(link)).status, 200, link);
    }
    for (const picture of findAll(shown, /src="\/(card[^"]+)"/g)) {
      const [file = ''] = picture.split('?');
      assert.ok(existsSync(join(ASSETS, file)), picture);
    }
  });
});

describe('the films', () => {
  test('ask nothing of YouTube before someone presses play', async () => {
    for (const code of LANGUAGES) {
      const html = await read(`/${code}/film`);
      assert.doesNotMatch(html, /<iframe|(?:src|srcset)="https?:/);
      for (const { key, youtubeId } of films) {
        assert.ok(html.includes(`/embed/${youtubeId}?`), key);
        assert.ok(html.includes(`id="${key}"`), key);
      }
      assert.equal(html.match(/"@type":"VideoObject"/g)?.length, films.length);
    }
  });

  test.each([...films])(
    '$key has a cover, a YouTube address and lines that follow each other',
    (film) => {
      assert.match(film.youtubeId, /^[\w-]{11}$/);
      assert.ok(existsSync(join(ASSETS, `film-${film.key}.webp`)));
      film.lines.forEach(({ from, to }, index) => {
        assert.ok(from < to && from >= (film.lines[index - 1]?.to ?? 0), String(from));
      });
      assert.ok((film.lines.at(-1)?.to ?? 0) <= film.seconds);
    },
  );

  test('are shown on the talks they are about', async () => {
    for (const { talks: slugs, youtubeId } of films) {
      for (const slug of slugs) {
        assert.ok((await read('/en/learn/' + slug)).includes(`/embed/${youtubeId}?`), slug);
      }
    }
  });
});

const LANGUAGE_INDEXES: Language[] = [0, 1, 2];
test.each(LANGUAGE_INDEXES)('the start page in language %i matches the game', async (language) => {
  const html = await read('/' + LANGUAGES[language]);
  // The text people read must be the text in the structured data.
  for (const { question } of quickQuestions) {
    assert.ok(html.includes(`<h3>${question[language]}</h3>`));
  }
  setLanguage(LANGUAGES[language]);
  assert.equal(r(pageTitle), pageText.title[language]);
  const { size } = statSync(join(ASSETS, `share-${LANGUAGES[language]}.jpg`));
  assert.ok(size < MAX_PREVIEW_BYTES, 'chat apps skip big preview pictures');
});

test('every page has one address, and unknown ones are refused', async () => {
  assert.ok((await read('/')).includes(`<link rel="canonical" href="${ORIGIN}/en">`));
  assert.equal((await open('/sv/')).headers.get('location'), '/sv');
  assert.equal((await open('/de')).status, 404);
});

test('a site can be kept out of search engines', async () => {
  const robotsTag = async (HIDE_FROM_SEARCH: string): Promise<string | null> =>
    (await fetchBuilt(ORIGIN + '/en', {}, { HIDE_FROM_SEARCH })).headers.get('x-robots-tag');
  assert.equal(await robotsTag('yes'), 'noindex, nofollow');
  assert.equal(await robotsTag('no'), null);
  assert.match(await read('/robots.txt'), /Sitemap: https:\/\/play\.example\.org\/sitemap\.xml/);
});
