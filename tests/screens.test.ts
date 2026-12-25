// The real screens, drawn without a browser. Clicks, layout and the help are checked by the
// smoke test.
import { drawPage, openMatch, resetApp } from './support/screens';

import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, test } from 'bun:test';

import {
  at,
  mission,
  moveDeal,
  otherSide,
  ownSecret,
  prices,
  SIDES,
  stories,
  suits,
  visible,
} from '../src/engine';
import type { MatchState, MatchView, PlanNode, Side } from '../src/engine';
import { LANGUAGES, r, setLanguage } from '../src/i18n';
import { app, currentChoice, openDialog } from '../src/web/game/app';
import { openSetup } from '../src/web/game/match';
import { Mode, MODES } from '../src/web/game/modes';
import { completePath } from '../src/web/game/plan';
import { planKey, showTree } from '../src/web/game/planning';
import { openingOffer } from '../src/web/parts/OpeningScene';
import { fullNames, money } from '../src/web/texts/common';
import { cardLine, messageAt } from '../src/web/texts/dialogue';
import { openLine, storyTitle } from '../src/web/texts/stories';

const BROKEN = /NaN|undefined|\[object|\{\{/;
const LUCK = 5;
const PRICE = 3;

const countOf = (part: string, html: string): number => html.split(part).length - 1;
const control = (action: string): string => `data-act="${action}"`;

beforeEach(resetApp);

describe.each(LANGUAGES)('in language %s', (language) => {
  beforeEach(() => setLanguage(language));

  test('the start screen has every choice, and no match to resume', () => {
    const page = drawPage();
    for (const action of ['quick', 'setup', 'leader', 'guide', 'archive']) {
      assert.ok(page.includes(control(action)), action);
    }
    assert.ok(!page.includes(control('resumeGame')));
    assert.doesNotMatch(page, BROKEN);
  });

  test('a new match starts as the seller, against the computer', () => {
    openSetup();
    const { mode, seat } = app.get().setup;
    assert.deepEqual([mode, seat], [Mode.computer, 0]);
    assert.ok(drawPage().includes(control('start')));
  });

  test('a match starts with the brief, before anybody can play', () => {
    for (const mode of MODES) {
      openMatch({ match: mission(0), mode, showBrief: true });
      const page = drawPage();
      assert.ok(page.includes(control('takeSeat')));
      assert.ok(!page.includes(control('commit')));
    }
  });

  test('the list of all cards shows every stack, and leaves the match alone', () => {
    openMatch({ match: mission(1), mode: Mode.sharedScreen });
    const before = structuredClone(app.get().game);
    for (const side of SIDES) {
      for (const stack of [...suits, LUCK]) {
        openDialog({ kind: 'cards', side, stack });
        const page = drawPage();
        const cards = countOf('<article class="card actionFace', page);
        assert.equal(cards, stack === LUCK ? 6 : 10);
        assert.doesNotMatch(page, BROKEN);
      }
    }
    assert.deepEqual(app.get().game, before);
  });

  test('every dialog about a match opens without broken text', () => {
    const start = mission(1);
    const card = at(at(start.secret[0].hand, 0), 0);
    openMatch({ match: moveDeal(start, { id: card, rx: -1 }), mode: Mode.computer, side: 1 });
    for (const kind of [
      ...(['limits', 'story', 'clues', 'chat', 'leave', 'planHelp'] as const),
      ...(['guide', 'puzzle', 'language', 'setup', 'archive', 'devices', 'medals'] as const),
    ]) {
      openDialog({ kind });
      const page = drawPage();
      assert.ok(page.includes('id="modalHeading"'), kind);
      assert.doesNotMatch(page, BROKEN, kind);
    }
  });

  describe.each(SIDES)('from seat %i', (side) => {
    /** This player's first turn: with both players' secrets, and as this player may see it. */
    function startStory(story: number): { match: MatchState; view: MatchView } {
      const start = mission(story);
      const opening = at(at(start.secret[0].hand, 0), 0);
      const match = side === 1 ? moveDeal(start, { id: opening, rx: -1 }) : start;
      // A pushy first question can end a hard story at once. Then there is no turn to look at.
      return match.over ? startStory(story) : { match, view: visible(match, side) };
    }
    /** Changes the secrets of the other side to numbers no story has. */
    function changeTheirSecret(match: MatchState): MatchState {
      const changed = structuredClone(match);
      Object.assign(changed.secret[otherSide(side)], { money: 12_345, risk: 12_345 });
      return changed;
    }
    const drawMatch = (match: MatchView, showBrief = false): string => {
      openMatch({ match, mode: Mode.computer, side, showBrief });
      return drawPage();
    };

    test('every story is introduced without giving away a secret', () => {
      for (const story of stories.keys()) {
        const { match, view } = startStory(story);
        const firstWords = openLine(r, story);
        const brief = drawMatch(view, true);
        assert.ok(brief.includes(storyTitle(r, story)));
        assert.ok(brief.includes(money(r, at(prices, story))));
        const offerAt = brief.indexOf(openingOffer(r, story));
        assert.ok(offerAt >= 0 && offerAt < brief.indexOf(firstWords));
        assert.doesNotMatch(brief, BROKEN);

        const board = drawMatch(view);
        assert.ok(board.includes(firstWords));
        assert.ok(SIDES.every((k) => board.includes(fullNames[k])));
        assert.doesNotMatch(board, BROKEN);

        openDialog({ kind: 'chat' });
        const chat = drawPage().split('id="modalHeading"')[1] ?? '';
        if (side === 1) {
          assert.ok(chat.indexOf(firstWords) < chat.indexOf(messageAt(r, view, 0)));
        }

        const changed = changeTheirSecret(match);
        assert.equal(drawMatch(changed, true), brief);
        assert.equal(drawMatch(changed), board);
        openDialog({ kind: 'chat' });
        assert.equal(drawPage().split('id="modalHeading"')[1], chat);
      }
    });

    test('every stack shows its hand, and only the price stack asks for terms', () => {
      for (const story of stories.keys()) {
        const { view } = startStory(story);
        const secret = ownSecret(view, side);
        const drawStack = (stack: number): string => {
          openMatch({ match: view, mode: Mode.computer, side });
          app.set({ draft: { stack, card: null, reply: side === 1 ? 1 : -1, rate: 95, term: 0 } });
          return drawPage();
        };
        for (const stack of suits) {
          const page = drawStack(stack);
          const hand = at(secret.hand, stack);
          assert.equal(countOf(control('intent'), page), hand.length);
          assert.ok(hand.includes(currentChoice(app.get().draft, view, side).card));
          assert.equal(page.includes('class="bidFields"'), stack === PRICE);
        }
        secret.bonus = [50, 51];
        assert.equal(countOf(control('intent'), drawStack(LUCK)), 2);
      }
    });
  });
});

describe('the first turn of the buyer', () => {
  const STORY = 25;
  const BUYER: Side = 1;
  let view: MatchView;
  let viewBefore: MatchView;
  beforeEach(() => {
    setLanguage('en');
    const start = mission(STORY);
    const opening = at(at(start.secret[0].hand, 0), 0);
    view = visible(moveDeal(start, { id: opening, rx: -1 }), BUYER);
    viewBefore = structuredClone(view);
    openMatch({ match: view, mode: Mode.computer, side: BUYER });
  });
  afterEach(() => assert.deepEqual(view, viewBefore, 'drawing a screen changed the match'));

  const reply = (): void => app.set({ draft: { ...app.get().draft, reply: 2 } });

  test('a card can only be played after choosing a reply', () => {
    const blocked = drawPage();
    assert.ok(blocked.includes(control('needReply')) && !blocked.includes(control('commit')));
    assert.ok(blocked.includes(control('testMove')));
    reply();
    assert.ok(drawPage().includes(control('commit')));
  });

  test('a question names the number and unit of its story', () => {
    const question = cardLine(r, view, BUYER, { id: 0, rate: 100, term: 0 });
    assert.ok(question.includes('14') && question.includes('hours'), question);
  });

  test('the What if? map hides its scores until the player guesses', () => {
    reply();
    app.set({ isPlanning: true });
    const unscored = drawPage();
    assert.ok(unscored.includes(control('forecastHelp')) && unscored.includes('data-part="tree"'));
    assert.ok(!unscored.includes(control('bestLine')) && unscored.includes('disabled'));

    const answer: PlanNode = { k: 0, id: 0, share: 1, v: 60, lights: [1, 1, 1, 1], kids: [] };
    const option = (k: number, v: number): PlanNode => ({
      ...{ k, v, id: 10 * k, lights: [1, 0, 1, 2], kids: [answer] },
    });
    const tree = [option(2, 70), option(0, 90)];
    assert.deepEqual(completePath(tree, []), [1, 0], 'the best line starts with the best score');
    assert.deepEqual(completePath(tree, [0]), [0, 0]);

    const key = planKey(app.get());
    app.set({ plan: { key, guess: 2, tree: null, path: [], focus: 0 } });
    showTree(key, tree);
    assert.deepEqual(app.get().plan?.path, [0, 0], 'the tree opens at the guess');
    const scored = drawPage();
    assert.ok(scored.includes('70') && scored.includes('90'));
    assert.ok(scored.includes(control('bestLine')));
  });
});
