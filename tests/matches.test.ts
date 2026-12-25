// Whole matches played by the computer: hands, secrets, endings and replays.
import assert from 'node:assert/strict';
import { describe, test } from 'bun:test';

import {
  ACCEPT,
  aiMove,
  at,
  gates,
  limits,
  mission,
  moveDeal,
  planPiles,
  planTree,
  practiceAt,
  rescueDeal,
  scoreDeal,
  SIDES,
  suits,
  visible,
  which,
} from '../src/engine';
import type { MatchState, Move, PlanNode, Random, Reaction, Side } from '../src/engine';
import { RESCUE_CARD } from './support/matches';

const MATCHES = 1200;
/** Planning is slow, so only the first matches check it. */
const PLANNED_MATCHES = 20;
const REPLAYED_MATCHES = 12;
const FIRST_CARD_OF_NO_STACK = 50;
const [ASK, BENEFIT, PROOF, PRICE, SIGN] = [0, 1, 2, 3, 4] as const;

/** The same numbers every run, so a failure can be repeated. */
function createRandom(): Random {
  let seed = 7899;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function checkDeal(match: MatchState): void {
  for (const side of SIDES) {
    for (const suit of suits) {
      const { length } = at(match.secret[side].hand, suit);
      assert(length >= 3 && length <= 5);
    }
    const view = visible(match, side);
    assert.equal(view.secret[1 - side], null);
    assert.equal(view.surprise, null);
    assert.deepEqual(view.secret[side]?.facts, [null, null, null, null]);
  }
  assert.throws(() => moveDeal(match, { id: ACCEPT, rx: -1 }));
}

function growTree(match: MatchState, side: Side, move: Move): PlanNode[] {
  const first = { id: move.id, rx: move.rx, rate: move.rate ?? 90, term: move.term ?? 0 };
  const work = planTree(visible(match, side), side, first, 12);
  let step = work.next();
  while (!step.done) {
    step = work.next();
  }
  return step.value;
}

/** Levels take turns: the player's options, then the likely answers with how likely they are. */
function checkNodes(nodes: PlanNode[], depth: number): void {
  for (const node of nodes) {
    assert(node.v >= 0 && node.v <= 100, `score ${node.v}`);
    assert.equal(node.lights.length, 4);
    if (depth % 2 === 1) {
      assert(node.share !== undefined && node.share > 0 && node.share <= 1);
    }
    checkNodes(node.kids, depth + 1);
  }
}

function checkPlan(match: MatchState, move: Move): void {
  const side = match.turn;
  const tree = growTree(match, side, move);
  assert.deepEqual(tree, growTree(match, side, move));
  checkNodes(tree, 0);
  assert.deepEqual(
    tree.map((node) => node.k),
    planPiles(visible(match, side), side),
  );
}

/** A played card leaves the hand, a new one takes its place, and no other stack changes. */
function checkHands(before: MatchState, after: MatchState, card: number): void {
  const { hand } = before.secret[before.turn];
  const { hand: nextHand } = after.secret[before.turn];
  const played = which(card);
  assert(!at(nextHand, played).includes(card));
  assert(at(nextHand, played).length === at(hand, played).length);
  for (const suit of suits.filter((other) => other !== played)) {
    assert.deepEqual(nextHand[suit], hand[suit]);
  }
}

function checkResult(match: MatchState): void {
  const { points, share } = scoreDeal(match);
  assert(points >= 0 && points <= 100);
  if (match.signed) {
    assert.equal(share[0] + share[1], 100);
    assert.equal(gates(match).length, 0);
  } else {
    assert.equal(points, 0);
  }
}

test(`the computer plays ${MATCHES} legal matches to the end`, () => {
  const random = createRandom();
  for (let n = 0; n < MATCHES; n += 1) {
    let match = mission(n % 30, at(limits, n % limits.length), random);
    checkDeal(match);
    while (!match.over) {
      const move = aiMove(match, random);
      const before = JSON.stringify(match);
      if (n < PLANNED_MATCHES) {
        checkPlan(match, move);
      }
      const next = moveDeal(match, move, random);
      assert.equal(JSON.stringify(match), before, 'a move changed the match it was given');
      if (move.id < FIRST_CARD_OF_NO_STACK) {
        checkHands(match, next, move.id);
      }
      match = next;
      assert(match.log.length <= match.limit * 2);
    }

    checkResult(match);
    if (n < REPLAYED_MATCHES) {
      for (const turn of match.log.keys()) {
        assert.deepEqual(practiceAt(match, turn).log, match.log.slice(0, turn));
      }
    }
  }
});

describe('every way a talk can end', () => {
  const random = createRandom();
  const startQuietly = (story: number): MatchState => ({
    ...mission(story, 5, random, true),
    surprise: null,
  });
  /** Plays the first card of a stack at 90% of the price, paid now. */
  const play = (match: MatchState, suit: number, rx: Reaction): MatchState => {
    const id = at(at(match.secret[match.turn].hand, suit), 0);
    return moveDeal(match, { id, rx, term: 0, rate: 90 }, random);
  };

  test('a signature, once all four conditions are met', () => {
    let match = play(startQuietly(2), ASK, -1);
    assert(match.secret[0].bonus.length === 1);
    for (const suit of [BENEFIT, PROOF, PRICE, SIGN]) {
      match = play(match, suit, 1);
    }
    assert(gates(match).length === 0);
    assert(moveDeal(match, { id: ACCEPT, rx: -1 }).signed);
  });

  test('too much risk for the second turn in a row', () => {
    const match = startQuietly(4);
    match.risk[0] = 80;
    match.crisis[0] = true;
    assert.equal(play(match, ASK, -1).over, 'risk');
  });

  test('a crisis that proof calms down does not end the talk', () => {
    const match = play(startQuietly(4), ASK, -1);
    match.risk[1] = match.secret[1].risk + 5;
    match.crisis[1] = true;
    const calmed = play(match, PROOF, 2);
    assert(!calmed.over && !calmed.crisis[1]);
  });

  test('no trust left', () => {
    const match = startQuietly(1);
    match.trust[1] = match.secret[1].trust;
    assert.equal(play(match, SIGN, -1).over, 'trust');
  });

  test('no rounds left', () => {
    let match = startQuietly(2);
    for (let turn = 0; turn < 10; turn += 1) {
      match = play(match, BENEFIT, turn === 0 ? -1 : 1);
    }
    assert.equal(match.over, 'time');
  });
});

test('the puzzle can be saved, lost and practised again', () => {
  const start = rescueDeal();
  assert.equal(start.secret[0].risk, 62);
  assert.equal(start.risk[0], 76);
  assert.equal(moveDeal(start, { rx: 1, id: RESCUE_CARD }).over, 'risk');

  let match = moveDeal(start, { rx: 2, id: RESCUE_CARD });
  assert.equal(match.risk[0], 54);
  match = moveDeal(match, aiMove(match));
  assert.equal(match.rate, 90);
  match = moveDeal(match, { rx: 1, id: at(at(match.secret[0].hand, SIGN), 0) });
  match = moveDeal(match, aiMove(match));
  assert(match.signed);
  assert.deepEqual(practiceAt(match, 4).secret, start.secret);
});
