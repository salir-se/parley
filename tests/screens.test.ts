// The real screens, drawn without a browser. Clicks and layout are checked by the smoke test.
import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, test } from 'bun:test';

import {
  ACCEPT,
  at,
  cap,
  deals,
  intentEffect,
  mission,
  moveDeal,
  otherSide,
  ownSecret,
  prices,
  SIDES,
  suits,
  visible,
} from '../src/engine';
import type { MatchState, MatchView, PlanNode, Side } from '../src/engine';
import { logOf } from './support/log';
import { LANGUAGE_INDEXES, loadScreens } from './support/plain-scripts';
import type { Screens } from './support/plain-scripts';

const BROKEN = /NaN|undefined/;
const ON_ONE_SCREEN = 0;
const COMPUTER = 2;
const MODES = [0, 1, 2, 3];
const LUCK_CARDS = 5;

const countOf = (part: string, html: string): number => html.split(part).length - 1;
const control = (action: string): string => `data-act="${action}"`;

let screens: Screens;

/** Shows this match on the board, past the start screen. */
function openMatch(match: MatchView, mode: number): void {
  screens.menu = false;
  screens.hasMatch = true;
  Object.assign(screens.game, { mode, joined: true, showBrief: false, seat: 0, s: match });
}

describe.each(LANGUAGE_INDEXES)('in language %i', (language) => {
  beforeEach(() => {
    screens = loadScreens();
    screens.lang = language;
  });

  test('the start screen has every choice, and no match to resume', () => {
    screens.menu = true;
    screens.hasMatch = false;
    screens.draw();
    const { innerHTML } = screens.app;
    for (const action of ['quick', 'setup', 'leader', 'guide', 'archive']) {
      assert.ok((innerHTML + screens.$('.tools').innerHTML).includes(control(action)));
    }
    assert.ok(!innerHTML.includes(control('resumeGame')));
  });

  test('a new match starts as the seller, against the computer', () => {
    screens.handle('setup');
    assert.equal(screens.tabMode, COMPUTER);
    assert.equal(screens.tabSeat, 0);
  });

  test('a match starts with the brief, before anybody can play', () => {
    for (const mode of MODES) {
      const match = mission(0);
      openMatch(match, mode);
      screens.game.showBrief = true;
      screens.draw();
      assert.ok(screens.app.innerHTML.includes(control('takeSeat')));
      assert.ok(!screens.app.innerHTML.includes(control('commit')));
      assert.equal(match.log.length, 0);
    }
  });

  describe('the guide', () => {
    let gameBefore: Screens['game'];
    beforeEach(() => {
      gameBefore = structuredClone(screens.game);
      screens.handle('guide');
    });

    test('only the middle price is right', () => {
      for (const price of [0, 2, 1]) {
        screens.handle('lessonPrice', price);
        assert.equal(screens.modal.innerHTML.includes('gGood'), price === 1);
      }
    });

    test('explains nine places on the board, for both seats', () => {
      screens.handle('lessonPage', 1);
      for (const side of SIDES) {
        screens.handle('lessonSeat', side);
        for (let spot = 0; spot < 9; spot += 1) {
          screens.handle('lessonSpot', spot);
          const { innerHTML } = screens.modal;
          assert.ok(innerHTML.includes(`${spot + 1} / 9`));
          assert.ok(innerHTML.includes(screens.money(side === 1 ? 45600 : 42240)));
          assert.equal(countOf(control('lessonSpot'), innerHTML), 11);
          assert.ok(innerHTML.includes(screens.suit(side, 0)));
          assert.doesNotMatch(innerHTML, BROKEN);
        }
      }
    });

    test('shows what each reply and card would really do', () => {
      // The lesson plays the seller's answer to a price, with the rules of the first cards.
      const lesson: MatchState = {
        ...mission(0, 10, Math.random, true),
        seen: [false, false, false, true, false],
        log: logOf([{ side: 1, card: 30 }]),
      };
      screens.handle('lessonPage', 2);
      for (const reply of [0, 1, 2] as const) {
        for (const [n, card] of [0, 20, 40].entries()) {
          assert.ok(screens.modal.innerHTML.includes('disabled'));
          screens.handle('lessonReply', reply);
          screens.handle('lessonCard', n);
          assert.ok(!screens.modal.innerHTML.includes('disabled'));
          screens.handle('lessonPlay');
          const { trust } = intentEffect(lesson, 0, card, reply);
          assert.ok(screens.modal.innerHTML.includes(screens.plus(trust) + ' &nbsp;'));
          assert.ok(screens.modal.innerHTML.includes('lessonAgain'));
          assert.doesNotMatch(screens.modal.innerHTML, BROKEN);
          screens.handle('lessonAgain');
        }
      }
    });

    test('scores the five plans only after the player picks one', () => {
      screens.handle('lessonPage', 3);
      assert.ok(!/score (good|fair|poor)/.test(screens.modal.innerHTML));
      for (let plan = 0; plan < 5; plan += 1) {
        screens.handle('lessonPlan', plan);
        const { innerHTML } = screens.modal;
        assert.equal(countOf('class="score ', innerHTML), 5);
        assert.ok(/score good/.test(innerHTML));
        assert.ok(/score poor/.test(innerHTML));
        assert.ok(innerHTML.includes('gBoardStep deal'));
      }
    });

    test('ends with an invitation to play, and opens the full rules', () => {
      screens.handle('lessonPage', 4);
      const lastPage = screens.modal.innerHTML;
      assert.ok(lastPage.includes(screens.nameDeal(1, ACCEPT)));
      assert.ok(lastPage.includes(control('quick')));
      screens.handle('lessonBook');
      assert.ok(screens.modal.innerHTML.includes(at(screens.fullRules, language)));
      screens.handle('lessonReturn');
      assert.equal(screens.modal.innerHTML, lastPage);
    });

    test('never changes the match, whatever the player presses', () => {
      for (const [action, n] of [
        ['lessonPrice', 1],
        ['lessonPage', 1],
        ['lessonSeat', 1],
        ['lessonSpot', 8],
        ['lessonPage', 2],
        ['lessonReply', 1],
        ['lessonCard', 0],
        ['lessonPlay', undefined],
        ['lessonAgain', undefined],
        ['lessonPage', 3],
        ['lessonPlan', 2],
        ['lessonPage', 4],
        ['lessonBook', undefined],
        ['lessonReturn', undefined],
      ] as const) {
        screens.handle(action, n);
        assert.deepEqual(screens.game, gameBefore);
      }
    });
  });

  test('help during a match leads back to it', () => {
    openMatch(mission(1), ON_ONE_SCREEN);
    screens.handle('help');
    screens.handle('lessonPage', 4);
    assert.ok(screens.modal.innerHTML.includes(control('dismiss')));
    assert.ok(!screens.modal.innerHTML.includes(control('setup')));
  });

  test('the list of all cards shows every stack, and leaves the match alone', () => {
    openMatch(mission(1), ON_ONE_SCREEN);
    const before = structuredClone(screens.game);
    for (const side of SIDES) {
      for (const stack of [...suits, LUCK_CARDS]) {
        screens.handle('variants', 10 * side + stack);
        const { innerHTML } = screens.modal;
        const cards = countOf('<article class="card actionFace', innerHTML);
        assert.equal(cards, stack === LUCK_CARDS ? 6 : 10);
        assert.doesNotMatch(innerHTML, BROKEN);
      }
    }
    assert.deepEqual(screens.game, before);
  });

  test('the list of all cards opens on a public replay, which has no secrets', () => {
    openMatch(mission(1), ON_ONE_SCREEN);
    screens.playback = { record: { publicView: true, s: { edition: 3, c: 1, log: [] } }, pos: 0 };
    screens.handle('academy');
    assert.doesNotMatch(screens.modal.innerHTML, BROKEN);
  });

  describe.each(SIDES)('from seat %i', (side) => {
    interface FirstTurn {
      /** The match with both players' secrets, on this player's first turn. */
      match: MatchState;
      /** What this player may see of it. */
      view: MatchView;
    }

    function startStory(story: number): FirstTurn {
      const start = mission(story);
      const opening = at(at(start.secret[0].hand, 0), 0);
      const match = side === 1 ? moveDeal(start, { id: opening, rx: -1 }) : start;
      Object.assign(screens.game, { mode: COMPUTER, seat: side, s: start });
      return { match, view: visible(match, side) };
    }

    /** Changes the secrets of the other side to numbers no story has. */
    function changeTheirSecret(match: MatchState): MatchState {
      const changed = structuredClone(match);
      Object.assign(changed.secret[otherSide(side)], { money: 12345, risk: 12345 });
      return changed;
    }

    test('every story is introduced without giving away a secret', () => {
      for (const story of deals.keys()) {
        const { match, view } = startStory(story);
        const openLine = screens.openLine(story);

        const brief = screens.beforeTurn(view);
        assert.ok(brief.includes(control('takeSeat')));
        assert.ok(brief.includes(screens.scenarios(story)));
        assert.ok(brief.includes(screens.money(at(prices, story))));
        assert.ok(brief.indexOf(screens.openingWords(story)) < brief.indexOf(openLine));
        assert.doesNotMatch(brief, BROKEN);

        screens.historyDeal({ ...view, rate: 85 });
        const history = screens.modal.innerHTML;
        assert.ok(history.includes(screens.openingScene(story, cap(match))));
        if (side === 1) {
          const firstMessage = screens.message(view, at(view.log, 0));
          assert.ok(history.indexOf(openLine) < history.indexOf(firstMessage));
        }

        const scene = screens.disposition(view, side);
        assert.ok(scene.includes(openLine));
        assert.ok(scene.includes(screens.roleName(0)) && scene.includes(screens.roleName(1)));

        const changed = changeTheirSecret(match);
        assert.equal(screens.disposition(changed, side), scene);
        assert.equal(screens.beforeTurn(changed), brief);
        screens.historyDeal(changed);
        assert.equal(screens.modal.innerHTML, history);
      }
    });

    test('every stack shows its hand, and only the price stack asks for terms', () => {
      const PRICE = 3;
      for (const story of deals.keys()) {
        const { view } = startStory(story);
        const secret = ownSecret(view, side);
        for (const suit of suits) {
          screens.answer = side === 1 ? 1 : -1;
          screens.group = suit;
          screens.choiceId = -1;
          const choices = screens.turnChoices(view, side);
          const hand = at(secret.hand, suit);
          assert.equal(countOf(control('intent'), choices), hand.length);
          assert.ok(hand.includes(screens.choiceId));
          assert.ok(choices.includes('class="impacts"'));
          assert.equal(choices.includes('class="bidFields"'), suit === PRICE);
          assert.doesNotMatch(choices, BROKEN);
        }

        secret.bonus = [50, 51];
        screens.group = LUCK_CARDS;
        assert.equal(countOf(control('intent'), screens.turnChoices(view, side)), 2);
      }
    });
  });

  describe('the first turn of the buyer', () => {
    const STORY = 25;
    const BUYER: Side = 1;
    let view: MatchView;
    let viewBefore: MatchView;
    beforeEach(() => {
      const start = mission(STORY);
      const opening = at(at(start.secret[0].hand, 0), 0);
      view = visible(moveDeal(start, { id: opening, rx: -1 }), BUYER);
      Object.assign(screens.game, { mode: COMPUTER, seat: BUYER, s: start });
      Object.assign(screens, { answer: -1, group: 0, choiceId: -1 });
      viewBefore = structuredClone(view);
    });
    afterEach(() => {
      assert.deepEqual(view, viewBefore, 'drawing a screen changed the match');
    });

    test('a card can only be played after choosing a reply', () => {
      const blocked = screens.turnChoices(view, BUYER);
      assert.ok(blocked.includes(control('needReply')) && !blocked.includes(control('commit')));
      assert.ok(blocked.includes(control('testMove')));
      screens.answer = 2;
      assert.ok(screens.turnChoices(view, BUYER).includes(control('commit')));
    });

    test('a question names the number and unit of its story', () => {
      const question = screens.lineDeal(view, BUYER, 0, 100, 0);
      assert.ok(question.includes('14') && /hours|timmar|часов/.test(question));
    });

    test('the What if? map hides scores until the player guesses, and follows the best path', () => {
      screens.answer = 2;
      const unscored = screens.mapDeal(view, BUYER);
      assert.ok(unscored.includes(control('forecastHelp')) && unscored.includes('treeStage'));
      assert.ok(unscored.includes('disabled'));

      const { planning } = screens;
      assert(planning);
      const answer: PlanNode = { k: 0, id: 0, share: 1, v: 60, lights: [1, 1, 1, 1], kids: [] };
      const option = (k: number, v: number): PlanNode => ({
        k,
        id: 10 * k,
        v,
        lights: [1, 0, 1, 2],
        kids: [answer],
      });
      planning.guess = 2;
      planning.tree = [option(2, 70), option(0, 90)];
      screens.followBest(planning);
      assert.deepEqual(planning.path, [1, 0]);

      planning.path = [0];
      planning.focus = 0;
      screens.followBest(planning);
      const scored = screens.mapDeal(view, BUYER);
      assert.ok(scored.includes('70') && scored.includes('90'));
      assert.ok(scored.includes(control('bestLine')));
      screens.explainMap();
      assert.ok(screens.modal.innerHTML.includes('class="lamps"'));
    });
  });
});
