// The cards: each one is different, a played card is replaced, and luck and tricks do what they say.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'bun:test';

import {
  aiMove,
  askedFirst,
  at,
  cardRules,
  DECK,
  intentEffect,
  isTrick,
  LISTEN,
  luckChance,
  mission,
  moveDeal,
  otherSide,
  practiceAt,
  ruleOf,
  SIDES,
  suits,
  visible,
  WALK_AWAY,
  which,
} from '../src/engine';
import type { LogEntry, MatchState, Side } from '../src/engine';
import { LANGUAGES, r, setLanguage } from '../src/i18n';
import { cardPicture } from '../src/web/parts/card-art';
import { cardName } from '../src/web/texts/dialogue';
import { logOf } from './support/log';
import { ROOT } from './support/root';

/** 50 cards in five stacks, and 6 luck cards. */
const CARDS_PER_SIDE = 56;
const FIRST_LUCK_CARD = 50;
const ALL_CARDS = Array.from({ length: CARDS_PER_SIDE }, (_, card) => card);

test('no two cards in a stack have the same rule', () => {
  for (const side of SIDES) {
    assert.equal(cardRules[side].flat().length, CARDS_PER_SIDE);
    for (const stack of cardRules[side]) {
      for (const [n, rule] of stack.entries()) {
        for (const [m, other] of stack.slice(0, n).entries()) {
          assert.notDeepEqual(rule, other, `side ${side} cards ${m} and ${n} are the same`);
        }
      }
    }
  }
});

test('every card has its own name in every language', () => {
  for (const language of LANGUAGES) {
    setLanguage(language);
    for (const side of SIDES) {
      const names = ALL_CARDS.map((card) => cardName(r, side, card));
      const repeated = names.filter((name, n) => names.indexOf(name) !== n);
      assert.equal(new Set(names).size, CARDS_PER_SIDE, `names repeat: ${repeated.join(', ')}`);
      assert(names.every((name) => name && !/undefined|[;|#{}]/.test(name)));
    }
  }
});

describe('matches with today’s cards', () => {
  const MATCHES = 3000;
  const REPLAYED_MATCHES = 200;
  const STORIES = 54;
  const seen = { goodLuck: 0, badLuck: 0, lateTricks: 0 };

  /** The top card of the stack replaces the played one, and the other side can't see it. */
  function checkDraw(before: MatchState, after: MatchState, card: number): void {
    const side = before.turn;
    const suit = which(card);
    const { hand, intel, fresh } = after.secret[side];
    const clue = ruleOf(side, card)?.clue;
    if (clue !== undefined) {
      assert(intel.includes(clue), `card ${card} promises a clue it does not give`);
    }
    const next = at(at(before.secret[side].draw, suit), 0);
    assert.equal(fresh, next, 'the next card in the stack comes to the hand');
    assert(at(hand, suit).includes(next));
    assert(!at(before.secret[side].hand, suit).includes(next));
    assert.equal(
      visible(after, otherSide(side)).secret[side],
      after.over ? after.secret[side] : null,
      'the new card stays secret',
    );
  }

  function checkLuck(entry: LogEntry): void {
    if (entry.luck !== undefined) {
      seen[entry.luck === 1 ? 'goodLuck' : 'badLuck'] += 1;
    }
    if (entry.late) {
      seen.lateTricks += 1;
      for (const card of entry.late) {
        assert(isTrick(entry.i, card) || isTrick(otherSide(entry.i), card));
      }
    }
  }

  function checkReplay(match: MatchState): void {
    for (const [turn, entry] of match.log.entries()) {
      const replayed = practiceAt(match, turn);
      assert.deepEqual(
        [replayed.risk, replayed.trust, replayed.turn],
        [entry.before.risk, entry.before.trust, entry.i],
      );
    }
  }

  test('draw, luck, tricks and replays follow the rules', () => {
    for (let n = 0; n < MATCHES; n += 1) {
      let match = mission(n % STORIES, 5);
      for (const { hand, draw } of match.secret) {
        for (const suit of suits) {
          assert.equal(at(hand, suit).length + at(draw, suit).length, DECK);
        }
      }

      while (!match.over) {
        const move = aiMove(match);
        const next = moveDeal(match, move);
        if (move.id < FIRST_LUCK_CARD) {
          checkDraw(match, next, move.id);
        }
        checkLuck(at(next.log, next.log.length - 1));
        for (const { stars = [] } of next.secret) {
          assert.equal(new Set(stars).size, stars.length);
          assert(stars.length <= 2);
        }
        match = next;
      }
      if (n < REPLAYED_MATCHES) {
        checkReplay(match);
      }
    }
    assert(seen.goodLuck > 300 && seen.badLuck > 300 && seen.lateTricks > 30, JSON.stringify(seen));
  });
});

test('clues make a luck card better, and never certain', () => {
  const match = mission(0, 5);
  assert(luckChance(match, 0, 55) === 50);
  match.secret[0].intel = [0, 1, 2, 3];
  assert(luckChance(match, 0, 55) === 82);
});

test('old recordings keep six cards a stack and the old numbers', () => {
  const old = mission(0, 5, Math.random, true);
  const { hand, draw } = old.secret[0];
  assert.equal(at(hand, 0).length + at(draw, 0).length, 6);
  assert.equal(intentEffect({ ...old, story: 1 }, 0, 5, -1).trust, 6);
});

test.each([
  { cards: [0, 20, 30], earns: true },
  { cards: [10, 30], earns: true },
  { cards: [30, 0], earns: false },
  { cards: [4, 30], earns: false },
  { cards: [4, 1, 30], earns: true },
  { cards: [20, 30, 40], earns: false },
  { cards: [0], earns: true },
  { cards: [], earns: false },
])('playing $cards earns the points for asking first: $earns', ({ cards, earns }) => {
  const seller: Side = 0;
  const match = { ...mission(0), log: logOf(cards.map((card) => ({ side: seller, card }))) };
  assert.equal(askedFirst(match, seller), earns, String(cards));
});

test('every card has its own picture, with a smaller AVIF twin', () => {
  const PICTURES = join(ROOT, 'src/web/assets');
  const names = [
    ...SIDES.flatMap((side) => ALL_CARDS.map((card) => cardPicture(side, card))),
    cardPicture(0, LISTEN),
    cardPicture(0, WALK_AWAY),
  ];
  assert(!names.includes(null));
  assert.equal(names.length, 114);
  assert.equal(new Set(names).size, 114);
  const pictures = names.map((name) =>
    readFileSync(join(PICTURES, `${name}.webp`)).toString('base64'),
  );
  assert.equal(new Set(pictures).size, 114);

  const sizeOf = (name: string): number => statSync(join(PICTURES, name)).size;
  for (const name of readdirSync(PICTURES).filter((file) => file.endsWith('.webp'))) {
    assert.ok(
      sizeOf(name.replace('.webp', '.avif')) < sizeOf(name),
      name + ' needs a smaller AVIF twin: run scripts/art/avif.sh',
    );
  }
});
