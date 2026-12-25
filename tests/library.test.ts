// Saved games: one private library per player, which a short-lived code can open on a second device.
import assert from 'node:assert/strict';
import { test } from 'bun:test';

import { moveDeal, rescueDeal } from '../src/engine';
import type { MatchState } from '../src/engine';
import type { Input } from '../src/server/http';
import type { Board, SavedGame } from './support/client';
import { createLocalServer } from './support/local-server';
import type { LocalServer } from './support/local-server';
import { playRescue, RESCUE_CARD, submissionOf } from './support/matches';

const PAGE_SIZE = 50;

interface GameList {
  items: { id: string; date: number; result: string }[];
  more: boolean;
}

/** What a browser saves. The key and the token must never be stored. */
const recordingOf = (match: object, mode = 0): Input & { id: string } => ({
  s: match,
  id: crypto.randomUUID(),
  date: Date.now(),
  mode,
  seat: 0,
  rolls: [1, 2],
  aiRolls: [3, 4],
  key: 'never record',
  token: 'not saved',
});

function loseRescue(): MatchState {
  const lost = moveDeal(rescueDeal(), { id: RESCUE_CARD, rx: 1 });
  assert.equal(lost.over, 'risk');
  return lost;
}

const createLinkCode = async ({ library }: LocalServer, owner: string): Promise<string> =>
  (await library.ask<{ pin: string }>({ a: 'code', owner })).pin;

async function linkDevice(server: LocalServer, owner: string): Promise<string> {
  const pin = await createLinkCode(server, owner);
  const link = { a: 'link', pin };
  const { credential } = await server.library.ask<{ credential: string }>(link);
  // A code works once.
  await server.library.refuses(410, link);
  return credential;
}

test('a saved game is private, and keeps no credentials', async () => {
  const { library } = createLocalServer();
  const owner = crypto.randomUUID();
  const record = recordingOf(playRescue(), 2);
  await library.ask({ a: 'save', owner, record });
  await library.refuses(404, { a: 'read', owner: crypto.randomUUID(), id: record.id });

  const read = { a: 'read', owner, id: record.id };
  const { record: restored } = await library.ask<{ record: SavedGame }>(read);
  assert(!('token' in restored) && !('key' in restored) && !restored.verified);
  assert.deepEqual(restored.s, record['s']);
});

test('a second device shares the library until the first one ends that', async () => {
  const server = createLocalServer();
  const { library, results, database } = server;
  const owner = crypto.randomUUID();
  const match = playRescue();
  const record = recordingOf(match, 2);
  await library.ask({ a: 'save', owner, record });
  await results.ask({ ...submissionOf(match), owner });

  const expired = await createLinkCode(server, owner);
  await database.prepare('UPDATE replay_codes SET expires=? WHERE pin=?').bind(1, expired).run();
  await library.refuses(410, { a: 'link', pin: expired });

  const linked = await linkDevice(server, owner);
  const read = { a: 'read', owner: linked, id: record.id };
  assert.deepEqual((await library.ask<{ record: SavedGame }>(read)).record.s, match);
  await library.ask({ a: 'save', owner: linked, record: recordingOf(loseRescue()) });
  const { items } = await library.ask<GameList>({ a: 'list', owner });
  assert.equal(items.length, 2);
  assert(items.some((game) => game.result === 'risk'));
  assert((await results.ask<Board>({ a: 'board', owner: linked })).mine.length > 0);

  await library.ask({ a: 'revoke', owner });
  await library.refuses(403, { a: 'list', owner: linked });
});

test('a recording from the first version of Parley is neither saved nor listed', async () => {
  const { library, database } = createLocalServer();
  const owner = crypto.randomUUID();
  const oldGame = { c: 5, limit: 5, log: [{ m: 1, b: 2, o: 1, d: 0 }], pending: null };
  await library.refuses(400, { a: 'save', owner, record: recordingOf(oldGame) });

  await database
    .prepare('INSERT INTO replay_library VALUES(?,?,?,?,?,?,?,?)')
    .bind(owner, crypto.randomUUID(), Date.now(), 2, 1, 0, '{"edition":0}', '{}')
    .run();
  assert.equal((await library.ask<GameList>({ a: 'list', owner })).items.length, 0);
});

test('a late write from an offline browser never replaces a longer game', async () => {
  const { library } = createLocalServer();
  const owner = crypto.randomUUID();
  const match = playRescue();
  const record = recordingOf(match, 2);
  await library.ask({ a: 'save', owner, record });

  const shorter: MatchState = { ...match, log: match.log.slice(0, -1), over: '' };
  await library.ask({ a: 'save', owner, record: { ...record, s: shorter } });
  const read = { a: 'read', owner, id: record.id };
  assert.deepEqual((await library.ask<{ record: SavedGame }>(read)).record.s, match);
});

test('a long library comes in pages', async () => {
  const { library } = createLocalServer();
  const owner = crypto.randomUUID();
  const total = PAGE_SIZE + 4;
  const lost = loseRescue();
  for (let n = 0; n < total; n += 1) {
    await library.ask({ a: 'save', owner, record: recordingOf(lost) });
  }

  const firstPage = await library.ask<GameList>({ a: 'list', owner });
  const last = firstPage.items.at(-1);
  assert(last);
  const next = { a: 'list', owner, before: last.date, id: last.id };
  const secondPage = await library.ask<GameList>(next);
  assert(firstPage.more && !secondPage.more);
  const ids = [...firstPage.items, ...secondPage.items].map((game) => game.id);
  assert.equal(new Set(ids).size, total);
});
