// Every line a player can say or hear, in every language.
import assert from 'node:assert/strict';
import { test } from 'bun:test';

import { DECK, mission, SIDES, suits } from '../src/engine';
import type { MatchState } from '../src/engine';
import { LANGUAGE_INDEXES, loadTexts } from './support/plain-scripts';

const STORIES = 30;
const REPLIES = [0, 1, 2];
const RATE = 90;
const START_SMALL = 1;

const texts = loadTexts();

/** Checks the words around every card of one match. */
function checkLines(match: MatchState): void {
  for (const side of SIDES) {
    for (const kind of suits) {
      for (let n = 0; n < DECK; n += 1) {
        const card = 10 * kind + n;
        const heard = { i: side, id: card, kind };
        const replies = REPLIES.map((reaction) =>
          texts.reactionLine({ ...heard, after: { rate: RATE } }, reaction, match),
        );
        assert.equal(new Set(replies).size, 3);
        for (const line of [
          ...replies,
          texts.spokenCard(match, side, card, RATE, START_SMALL, true),
        ]) {
          assert.ok(line && !/undefined|NaN|@target|@proof|@value|[|#]/.test(line), line);
        }
        for (const line of [
          texts.lineDeal(match, side, card, RATE, START_SMALL),
          texts.nameDeal(side, card),
          texts.reactionLine(heard, n % 3),
        ]) {
          assert.ok(line && !/undefined|NaN|[|]/.test(line), `side ${side} card ${card}: ${line}`);
        }
      }
    }
  }
}

test.each(LANGUAGE_INDEXES)(
  'language %i has a complete line for every card and story',
  (language) => {
    texts.lang = language;
    for (let story = 0; story < STORIES; story += 1) {
      checkLines(mission(story));
    }
  },
);
