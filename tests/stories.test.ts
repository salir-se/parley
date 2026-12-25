// The 84 stories: levels, possible prices, and the one special rule of each situation.
import assert from 'node:assert/strict';
import { describe, test } from 'bun:test';

import {
  AGAIN,
  at,
  BAD_NEWS,
  BARGAIN,
  BIG_BITE,
  BURNED,
  canAgree,
  CASHBACK,
  deals,
  DIG_DEEPER,
  FRIENDLY,
  goodWalk,
  intentEffect,
  LEAVE,
  MIDDLEMAN,
  mission,
  moveDeal,
  NOD_ALONG,
  OVERCHARGED,
  PAID_FIRST,
  PROMISE,
  PROVE_HERE,
  randomCase,
  RIVAL,
  RUSHED,
  scoreDeal,
  SIDES,
  SILENT,
  stories,
  storyRules,
  STRETCHED,
  WALK_AWAY,
  WORRIED,
} from '../src/engine';
import type { MatchState, Reaction } from '../src/engine';
import { logOf } from './support/log';
import { playToEnd } from './support/matches';

/** Levels of the situations that don't have all three. */
const FEWER_LEVELS = new Map([
  [FRIENDLY, [0, 1]],
  [PROVE_HERE, [0, 2]],
  [BAD_NEWS, [1, 2]],
  [PAID_FIRST, [1, 2]],
]);
const SITUATIONS = 20;
const LEVELS = [0, 1, 2] as const;
const PRICE_STEPS = [80, 85, 90, 95, 100];
/** The first card of the stacks and moves these tests play. */
const [ASK, BENEFIT, PROOF, PRICE, SIGN, LISTEN] = [0, 10, 20, 30, 40, 60] as const;

test('every situation has its levels, and every level has plenty of stories', () => {
  assert.equal(stories.length, deals.length);
  for (let situation = 0; situation < SITUATIONS; situation += 1) {
    const levels = stories.filter(([kind]) => kind === situation).map(([, level]) => level);
    assert.deepEqual(
      [...new Set(levels)].sort(),
      FEWER_LEVELS.get(situation) ?? [0, 1, 2],
      'each situation needs its levels',
    );
  }
  const sizes = LEVELS.map((level) => stories.filter((story) => story[1] === level).length);
  assert.deepEqual(sizes, [23, 26, 35]);
});

test('a random story is never the one just played', () => {
  const DRAWS = 80;
  for (const played of deals.keys()) {
    for (let n = 0; n < DRAWS; n += 1) {
      assert.notEqual(randomCase(played), played);
    }
  }
});

test('every pair of secret prices leaves room for a deal, except where leaving is right', () => {
  for (const [story, [situation]] of stories.entries()) {
    const [sellerPrices, buyerPrices] = storyRules(story).money;
    if (situation === LEAVE) {
      const fits = buyerPrices.map((price) => canAgree(88, price));
      assert(fits.includes(true) && fits.includes(false));
      continue;
    }
    for (const lowest of sellerPrices) {
      for (const highest of buyerPrices) {
        assert(
          PRICE_STEPS.some((price) => price >= lowest && price <= highest),
          `no price fits story ${story}`,
        );
      }
    }
  }
});

test('no story starts in a crisis or without trust', () => {
  for (const story of stories.keys()) {
    const { risk, riskMax, trust, trustMin } = storyRules(story);
    for (const side of SIDES) {
      assert(risk[side] <= Math.min(...riskMax[side]), `story ${story} starts in a crisis`);
      assert(trust[side] >= Math.max(...trustMin[side]), `story ${story} starts without trust`);
    }
  }
});

/** The first story of this situation, after these cards. The seller played the first of them. */
function talkAfter(situation: number, cards: readonly number[]): MatchState {
  const story = stories.findIndex(([kind]) => kind === situation);
  const log = logOf(cards.map((card, turn) => ({ side: turn % 2 === 0 ? 0 : 1, card })));
  return { ...mission(story, 5), log };
}

describe('each situation has one rule, which goes away when the player does the right thing first', () => {
  test.each([
    {
      name: 'BARGAIN: ask before the price',
      situation: BARGAIN,
      card: PRICE,
      wrong: [PROOF, ASK],
      right: [ASK, ASK],
    },
    {
      name: 'BURNED: ask before the price',
      situation: BURNED,
      card: PRICE,
      wrong: [PROOF, ASK],
      right: [ASK, ASK],
    },
    {
      name: 'BURNED: ask before signing',
      situation: BURNED,
      card: SIGN,
      wrong: [PROOF, ASK],
      right: [ASK + 1, ASK],
    },
    {
      name: 'WORRIED: show proof first',
      situation: WORRIED,
      card: PRICE,
      wrong: [ASK, ASK],
      right: [PROOF, ASK],
    },
    {
      name: 'RUSHED: no late questions',
      situation: RUSHED,
      card: ASK,
      wrong: [PROOF, ASK, PRICE, ASK],
      right: [PROOF, ASK],
    },
    {
      name: 'RIVAL: show the benefit first',
      situation: RIVAL,
      card: PRICE,
      wrong: [ASK, ASK],
      right: [BENEFIT, ASK],
    },
    {
      name: 'SILENT: wait for an answer',
      situation: SILENT,
      card: PRICE,
      wrong: [ASK, LISTEN],
      right: [ASK, PROOF],
    },
    {
      name: 'DIG_DEEPER: ask twice before the price',
      situation: DIG_DEEPER,
      card: PRICE,
      wrong: [ASK, ASK],
      right: [ASK, ASK, BENEFIT, ASK],
    },
    {
      name: 'PROVE_HERE: ask before showing proof',
      situation: PROVE_HERE,
      card: PROOF,
      wrong: [BENEFIT + 9, ASK],
      right: [ASK, ASK],
    },
    {
      name: 'BAD_NEWS: no price before the proof',
      situation: BAD_NEWS,
      card: PRICE,
      wrong: [ASK, ASK],
      right: [PROOF, ASK],
    },
    {
      name: 'BAD_NEWS: the proof may not wait until the third turn',
      situation: BAD_NEWS,
      card: PROOF,
      wrong: [ASK, ASK, BENEFIT, ASK],
      right: [ASK, ASK],
    },
  ])('$name', ({ situation, card, wrong, right }) => {
    const tripped = talkAfter(situation, wrong);
    assert(intentEffect(tripped, 0, card, 1).twist);
    assert(!intentEffect(talkAfter(situation, right), 0, card, 1).twist);

    const { story: _, ...oldRecording } = tripped;
    assert(!intentEffect(oldRecording, 0, card, 1).twist, 'old recordings keep the old numbers');
  });

  test('BIG_BITE: only starting small is safe, and signing looks at the terms on the table', () => {
    const [PAY_NOW, START_SMALL] = [0, 1];
    const talk = talkAfter(BIG_BITE, [ASK, ASK]);
    assert(intentEffect(talk, 0, PRICE, 1, PAY_NOW).twist);
    assert(!intentEffect(talk, 0, PRICE, 1, START_SMALL).twist);

    const agreed = { ...talk, term: START_SMALL };
    assert(!intentEffect(agreed, 0, SIGN, 1, PAY_NOW).twist);
    assert(intentEffect({ ...talk, term: PAY_NOW }, 0, SIGN, 1, START_SMALL).twist);
  });

  test('PAID_FIRST: only payment now is safe', () => {
    const [PAY_NOW, START_SMALL] = [0, 1];
    const talk = talkAfter(PAID_FIRST, [ASK, ASK]);
    assert(intentEffect(talk, 0, PRICE, 1, START_SMALL).twist);
    assert(!intentEffect(talk, 0, PRICE, 1, PAY_NOW).twist);
    assert(intentEffect({ ...talk, term: START_SMALL }, 0, SIGN, 1).twist);
  });

  test('NOD_ALONG: “I hear you” is only a trap when she asks for something', () => {
    for (const asksForMore of [PRICE, SIGN]) {
      const talk = talkAfter(NOD_ALONG, [ASK, asksForMore]);
      assert(intentEffect(talk, 0, PROOF, 1).twist);
      assert(!intentEffect(talk, 0, PROOF, 0).twist && !intentEffect(talk, 0, PROOF, 2).twist);
    }
    assert(!intentEffect(talkAfter(NOD_ALONG, [ASK, ASK]), 0, PROOF, 1).twist);
  });

  test('STRETCHED: don’t push back', () => {
    const talk = talkAfter(STRETCHED, [ASK, ASK]);
    assert(intentEffect(talk, 0, PROOF, 0).twist);
    assert(!intentEffect(talk, 0, PROOF, 1).twist);

    const { story: _, ...oldRecording } = talk;
    assert(!intentEffect(oldRecording, 0, PROOF, 0).twist, 'old recordings keep the old numbers');
  });
});

describe('a discount is only a trap when nothing real comes back, or nothing was shown first', () => {
  const PAY_NOW = 0;
  const START_SMALL = 1;
  const HEARD: Reaction = 1;
  /** Whether the seller's price trips the situation's rule after opening with `first`. */
  const isTrap = (
    situation: number,
    first: number,
    {
      term = PAY_NOW,
      rate = 90,
      reaction = HEARD,
    }: { term?: number; rate?: number; reaction?: Reaction } = {},
  ): boolean =>
    intentEffect(talkAfter(situation, [first, ASK]), 0, PRICE, reaction, term, rate).twist;

  test('PROMISE: a discount needs payment now', () => {
    assert(isTrap(PROMISE, ASK, { term: START_SMALL }));
    assert(!isTrap(PROMISE, ASK));
    assert(!isTrap(PROMISE, ASK, { term: START_SMALL, rate: 100 }));
  });

  test('AGAIN: a discount needs a benefit first', () => {
    assert(isTrap(AGAIN, ASK));
    assert(!isTrap(AGAIN, BENEFIT));
    assert(!isTrap(AGAIN, ASK, { rate: 100 }));
  });

  test('MIDDLEMAN: ask first', () => {
    assert(isTrap(MIDDLEMAN, PROOF));
    assert(!isTrap(MIDDLEMAN, ASK));
  });

  test('CASHBACK: show proof first', () => {
    assert(isTrap(CASHBACK, ASK));
    assert(!isTrap(CASHBACK, PROOF));
  });

  test('OVERCHARGED: only listening helps', () => {
    assert(isTrap(OVERCHARGED, ASK, { reaction: 0 }));
    assert(isTrap(OVERCHARGED, ASK, { reaction: 2 }));
    assert(!isTrap(OVERCHARGED, ASK));
  });
});

test('leaving scores only when no price fits, and most when the player found that out', () => {
  const FIRST_LEAVE_STORY = 36;
  const leave = (buyerPrice: number, intel: number[]): MatchState => {
    const match = mission(FIRST_LEAVE_STORY, 5);
    match.secret[0].money = 88;
    match.secret[1].money = buyerPrice;
    match.secret[0].intel = intel;
    match.log = logOf([
      { side: 0, card: ASK },
      { side: 1, card: ASK },
    ]);
    return moveDeal(match, { id: WALK_AWAY, rx: -1 });
  };
  const knowsPrice = [0];

  assert(goodWalk(leave(80, knowsPrice)));
  assert(!goodWalk(leave(95, knowsPrice)));
  assert.equal(scoreDeal(leave(95, knowsPrice)).points, 0);
  const { points } = scoreDeal(leave(80, knowsPrice));
  assert(points > scoreDeal(leave(80, [])).points && points <= 100);
});

test('harder stories are harder for an average seller, and never hopeless', () => {
  const MATCHES = 6000;
  const wins = [0, 0, 0];
  const games = [0, 0, 0];
  for (let n = 0; n < MATCHES; n += 1) {
    const story = n % stories.length;
    const [, level] = at(stories, story);
    const match = playToEnd(mission(story, 5));
    games[level] = at(games, level) + 1;
    wins[level] = at(wins, level) + (match.signed || goodWalk(match) ? 1 : 0);
  }

  const [easy, medium, hard] = LEVELS.map((level) => at(wins, level) / at(games, level));
  assert(easy !== undefined && medium !== undefined && hard !== undefined);
  assert(
    easy > medium && medium > hard && easy > 0.9 && hard > 0.6 && hard < 0.92,
    [easy, medium, hard].join(),
  );
});
