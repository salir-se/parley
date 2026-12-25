// Every line a player can say or hear, in every language.
import assert from 'node:assert/strict';
import { test } from 'bun:test';

import { DECK, mission, SIDES, stories, suits } from '../src/engine';
import type { MatchState, Reaction } from '../src/engine';
import { LANGUAGES, r, setLanguage } from '../src/i18n';
import { cardLine, cardName, reactionLine, spokenCard } from '../src/web/texts/dialogue';
import {
  lessonOf,
  openLine,
  sellerTip,
  storyFacts,
  storyTitle,
  warningOf,
} from '../src/web/texts/stories';

const REPLIES: readonly Reaction[] = [0, 1, 2];
const START_SMALL = 1;
const OFFER = { rate: 90, term: START_SMALL };
/** Leftovers of a text that was not filled in. */
const BROKEN = /undefined|NaN|[|#{}]/;

/** Checks the words around every card of one match. */
function checkLines(match: MatchState): void {
  for (const side of SIDES) {
    for (const kind of suits) {
      for (let n = 0; n < DECK; n += 1) {
        const id = 10 * kind + n;
        const card = { id, ...OFFER };
        const heard = { i: side, id, kind, after: OFFER };
        const replies = REPLIES.map((reply) => reactionLine(r, match, heard, reply));
        assert.equal(new Set(replies).size, REPLIES.length);
        for (const line of [
          ...replies,
          spokenCard(r, match, side, card, true),
          cardLine(r, match, side, card),
          cardName(r, side, id),
        ]) {
          assert.ok(line && !BROKEN.test(line), `side ${side} card ${id}: ${line}`);
        }
      }
    }
  }
}

test.each(LANGUAGES)('language %s has a complete line for every card and story', (language) => {
  setLanguage(language);
  for (const story of stories.keys()) {
    const match = mission(story);
    checkLines(match);
    for (const line of [
      ...[openLine(r, story), storyTitle(r, story), storyFacts(r, story)],
      ...[sellerTip(r, story), r(lessonOf(story))],
    ]) {
      assert.ok(line && !BROKEN.test(line), line);
    }
    assert.ok(!BROKEN.test(r(warningOf(story))));
  }
});
