// The fifty scenarios that wait to join the game: complete data and texts in every language.
import assert from 'node:assert/strict';
import { describe, test } from 'bun:test';

import { NEW_RULES, newScenarios } from '../src/engine/new-scenarios';
import { talks } from '../src/pages/content';
import type { Localized } from '../src/pages/content';
import { newRuleTexts, newTalks, toPage } from '../src/pages/new-talks';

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
  const slugs = [...newScenarios, ...talks].map(({ slug }) => slug);
  assert.equal(new Set(slugs).size, SCENARIOS + talks.length, 'a slug is used twice');
});

test('every new rule has a scenario', () => {
  const used = newScenarios.flatMap((scenario) => (scenario.fit === 'game' ? scenario.rule : []));
  assert.deepEqual(new Set(used), new Set(NEW_RULES));
});

describe('the texts', () => {
  test('come in the same order as the scenarios', () => {
    assert.deepEqual(
      newTalks.map(({ id }) => id),
      newScenarios.map(({ id }) => id),
    );
  });

  test('are complete in English, Swedish and Russian', () => {
    for (const rule of NEW_RULES) {
      checkTexts(newRuleTexts[rule], rule);
    }
    for (const { id, game, ...texts } of newTalks) {
      checkTexts({ ...texts, ...game }, id);
    }
  });

  test('include a warning and a lesson exactly when the scenario can be played', () => {
    for (const [n, { id, fit }] of newScenarios.entries()) {
      assert.equal(newTalks[n]?.game !== undefined, fit === 'game', id);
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
