// The owner's fifty scenarios: complete data and texts, and each one is used where it belongs.
import assert from 'node:assert/strict';
import { describe, test } from 'bun:test';

import { newScenarios } from '../src/engine/new-scenarios';
import { at, stories } from '../src/engine';
import { LANGUAGES, r, setLanguage } from '../src/i18n';
import { classicTalks } from '../src/pages/content';
import type { Localized } from '../src/pages/content';
import { newTalks, toPage } from '../src/pages/new-talks';
import { talks } from '../src/pages/talks';
import { levelOf } from '../src/web/texts/situations';
import { openLine, ownStory } from '../src/web/texts/stories';

const SCENARIOS = 50;
const LANGUAGE_COUNT = 3;

/** Every text needs three languages, all filled in, with the same facts. */
function checkTexts(texts: Record<string, Localized>, where: string): void {
  for (const [field, text] of Object.entries(texts)) {
    const name = `${where} ${field}`;
    assert.equal(text.length, LANGUAGE_COUNT, name);
    // The game joins its three languages with |.
    assert(
      text.every((words) => words.trim() !== '' && !words.includes('|')),
      name,
    );
    assert.match(text[2], /[а-я]/i, `${name} is not in Russian`);

    const [english, swedish, russian] = text.map((words) => (words.match(/\d+/g) ?? []).sort());
    assert.deepEqual([swedish, russian], [english, english], `${name} has other numbers`);
  }
}

test('there are 50 scenarios with their own ids and slugs', () => {
  const ids = Array.from({ length: SCENARIOS }, (_, n) => `P${String(n + 1).padStart(2, '0')}`);
  assert.deepEqual(
    newScenarios.map(({ id }) => String(id)),
    ids,
  );
  const slugs = [...newScenarios, ...classicTalks].map(({ slug }) => slug);
  assert.equal(new Set(slugs).size, SCENARIOS + classicTalks.length, 'a slug is used twice');
});

describe('the texts', () => {
  test('come in the same order as the scenarios', () => {
    assert.deepEqual(
      newTalks.map(({ id }) => id),
      newScenarios.map(({ id }) => id),
    );
  });

  test('are complete in English, Swedish and Russian', () => {
    for (const { id, ...texts } of newTalks) {
      checkTexts(texts, id);
    }
  });

  test('make a "what to say" page', () => {
    for (const talk of newTalks) {
      const page = toPage(talk, 'a-slug');
      assert(page.say.every((lines) => lines.length === 2));
      for (const line of [page.avoid[2], ...page.say[2]]) {
        assert.match(line, /^«[^«»]+»\.?$/, `${talk.id} has quotation marks inside others`);
      }
    }
  });
});

test('a scenario in the game has a story with its own level, words, warning and lesson', () => {
  const playable = newScenarios.flatMap((scenario) => (scenario.fit === 'story' ? scenario : []));
  assert.equal(playable.length, 30);
  for (const { id, story, level } of playable) {
    assert(stories[story], id);
    assert.equal(levelOf(story), level, id);
    const own = ownStory(story);
    assert(own?.warning && own.lesson, id);
    const talk = newTalks.find((other) => other.id === id);
    for (const [n, language] of LANGUAGES.entries()) {
      setLanguage(language);
      assert.equal(openLine(r, story), at(talk?.opening ?? [], n), `${id} opens differently`);
    }
  }
});

test('every scenario has a page, and the ones that can be played have a button', () => {
  assert.equal(talks.length, classicTalks.length + SCENARIOS);
  for (const { slug, fit } of newScenarios) {
    const page = talks.find((talk) => talk.slug === slug);
    const canPractise = page?.kind !== undefined || page?.story !== undefined;
    assert.equal(canPractise, fit !== 'page', slug);
  }
});
