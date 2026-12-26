// What we count, and above all what we don't.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, test } from 'bun:test';

import './support/browser';
import { EVENTS_FILE, eventTypes } from '~/scripts/events';
import { stories } from '#engine';
import { SELLER } from '#engine/codes';
import { SITUATION_NAMES } from '@/analytics/watch-game.config';
import { addService, countPage, expectService, track } from '@/analytics/analytics';
import { cleanProperties, mayCount, NO_STATISTICS } from '@/analytics/privacy';
import { watchGame } from '@/analytics/watch-game';
import { destinationOf } from '@/analytics/watch-links';
import { app, openDialog } from '@/game/app';
import { openPlanner } from '@/game/planning';
import { startMatch, startPuzzle, takeSeat, walkAway } from '@/game/match';
import { Mode } from '@/game/modes';

interface Sent {
  name: string;
  facts: Record<string, unknown>;
}
const sent: Sent[] = [];
const names = (): string[] => sent.map(({ name }) => name);
/** Everything but the screens, which change with nearly every event. */
const matchEvents = (): Sent[] => sent.filter(({ name }) => name !== 'screen_opened');
const lastMatchEvent = (): Sent['facts'] => matchEvents().at(-1)?.facts ?? {};
const screens = (): unknown[] =>
  sent.filter(({ name }) => name === 'screen_opened').map(({ facts }) => facts['screen']);

describe('before the service has loaded', () => {
  test('events wait and keep their order, and nothing is kept when nobody counts', () => {
    track('screen_opened', { screen: 'lost' });
    expectService();
    countPage('game', { language: 'sv' });
    track('screen_opened', { screen: 'guide' });
    assert.equal(names().length, 0);

    addService({
      name: 'test',
      page: (name = '', facts = {}) => sent.push({ name: 'page ' + name, facts }),
      track: (name, facts = {}) => sent.push({ name, facts }),
    });
    assert.deepEqual(sent, [
      { name: 'page game', facts: { language: 'sv' } },
      { name: 'screen_opened', facts: { screen: 'guide' } },
    ]);
  });
});

describe('a match', () => {
  watchGame();
  beforeEach(() => {
    sent.length = 0;
  });
  const start = (): void => startMatch({ mode: Mode.computer, seat: SELLER, story: 30, limit: 5 });

  const matchNames = (): string[] => matchEvents().map(({ name }) => name);

  test('is counted when it starts, with every turn, and once when it ends', () => {
    start();
    assert.deepEqual(matchNames(), ['match_started']);
    assert.equal(lastMatchEvent()['mode'], 'computer');
    assert.equal(lastMatchEvent()['side'], 'seller');
    assert.equal(lastMatchEvent()['story'], 30);

    takeSeat();
    openPlanner();
    walkAway();
    app.set({ isPaused: true });
    const all = ['match_started', 'planner_opened', 'turn_played', 'match_finished'];
    assert.deepEqual(matchNames(), all);
    assert.equal(lastMatchEvent()['result'], 'walked_away');
    assert.equal(lastMatchEvent()['used_planner'], true);
    assert.equal(lastMatchEvent()['turns'], 1);
  });

  test('is not new when an AI model connects to it and changes its ID', () => {
    start();
    app.set({ game: { ...app.get().game, id: crypto.randomUUID(), model: 'x' } });
    assert.deepEqual(matchNames(), ['match_started']);
  });

  test('tells the puzzle apart', () => {
    startPuzzle();
    assert.equal(lastMatchEvent()['mode'], 'puzzle');
  });

  test('says which screens the player sees, each time one opens', () => {
    app.set({ isAtMenu: true, dialog: null });
    sent.length = 0;
    openDialog({ kind: 'guide' });
    app.set({ dialog: null });
    start();
    takeSeat();
    openPlanner();
    walkAway();
    app.set({ isPaused: true });
    assert.deepEqual(screens(), ['guide', 'start', 'story', 'board', 'planner', 'result']);
  });

  test('never says who is playing', () => {
    start();
    takeSeat();
    walkAway();
    const { game } = app.get();
    const everything = JSON.stringify(sent);
    const owner = localStorage.getItem('parley-owner') ?? 'no owner';
    for (const secret of [game.id, JSON.parse(owner) as string]) {
      assert.ok(!everything.includes(secret));
    }
    const allowed = ['mode', 'side', 'story', 'situation', 'level', 'rounds'];
    allowed.push('result', 'turns', 'points', 'used_planner');
    assert.deepEqual(Object.keys(lastMatchEvent()).sort(), allowed.sort());
  });

  test('has a name for every situation', () => {
    for (const [situation] of stories) {
      assert.ok(SITUATION_NAMES[situation], String(situation));
    }
  });
});

test('a link is counted by where it goes, without the private parts', () => {
  const to = (address: string): string => destinationOf(new URL(address, location.href));
  assert.equal(to('/en/learn/silent-buyer#top'), '/en/learn/silent-buyer');
  assert.equal(to('/en#join=ABCDEFGHJK'), '/en');
  assert.equal(to('https://buymeacoffee.com/salir?x=1'), 'buymeacoffee.com/salir');
  assert.equal(to('mailto:somebody@example.com'), 'mailto:');
});

test('the types of the events match events.yaml', () => {
  assert.equal(readFileSync(EVENTS_FILE, 'utf8'), eventTypes(), 'run: bun run events');
});

describe('privacy', () => {
  const storage = (value: string | null): { getItem: (key: string) => string | null } => ({
    getItem: (key) => (key === NO_STATISTICS ? value : null),
  });

  test('a player can say no, here or in the browser', () => {
    assert.equal(mayCount({ storage: storage(null), navigator: {} }), true);
    assert.equal(mayCount({ storage: storage(null), navigator: { doNotTrack: '0' } }), true);
    assert.equal(mayCount({ storage: storage('1'), navigator: {} }), false);
    assert.equal(mayCount({ storage: storage(null), navigator: { doNotTrack: '1' } }), false);
    const refused = { globalPrivacyControl: true };
    assert.equal(mayCount({ storage: storage(null), navigator: refused }), false);
  });

  test('invitations and sign-in answers never leave with an address', () => {
    const cleaned = cleanProperties({
      $current_url: 'https://parley.salir.one/en?code=secret&state=x#join=ABCDEFGHJK',
      $referrer: 'https://openrouter.ai/auth?token=secret',
      $browser: 'Firefox',
      turns: 4,
    });
    assert.deepEqual(cleaned, {
      $current_url: 'https://parley.salir.one/en',
      $referrer: 'https://openrouter.ai/auth',
      $browser: 'Firefox',
      turns: 4,
    });
  });
});
