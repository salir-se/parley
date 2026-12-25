// The leaderboard: scores are checked by the server, and a player's own data stays private.
import assert from 'node:assert/strict';
import { test } from 'bun:test';

import { ACCEPT, at, mission, scoreDeal } from '../src/engine';
import type { MatchView } from '../src/engine';
import { firstCard, moveRequest } from './support/client';
import type { Board, BoardRow, Endpoint, RoomReply } from './support/client';
import { createLocalServer } from './support/local-server';
import { playRescue, playToEnd, submissionOf } from './support/matches';

const ONLINE = 1;
const PUZZLE = 4;

const readBoard = (results: Endpoint, owner: string, filter = {}): Promise<Board> =>
  results.ask<Board>({ a: 'board', owner, ...filter });

test('scores are worked out again, sorted, kept once and removed only by their owner', async () => {
  const { results } = createLocalServer();
  const owner = crypto.randomUUID();
  const stranger = crypto.randomUUID();
  const normalMatches = Array.from({ length: 59 }, (_, n) => playToEnd(mission((n + 1) % 30, 10)));
  const signed = [playRescue(), ...normalMatches].filter((match) => match.signed);
  assert(signed.length > 10);

  for (const match of signed) {
    const claimed = { ...submissionOf(match), owner, points: 999 };
    const { score } = await results.ask<{ score: number }>(claimed);
    assert.equal(score, scoreDeal(match).points);
  }
  const extra = { ...submissionOf(at(signed, 0)), owner };
  await results.ask(extra);
  await results.ask(extra);
  await results.refuses(400, { ...extra, alias: '<script>' });
  await results.refuses(403, { ...extra, mode: ONLINE, code: 'INVALID' });

  const { rows, mine } = await readBoard(results, owner);
  assert.equal(mine.length, signed.length + 1);
  assert(rows.every((row, n) => n === 0 || row.points <= at(rows, n - 1).points));

  const puzzles = await readBoard(results, stranger, { mode: PUZZLE });
  assert(puzzles.rows.length > 0);
  const secretFields = ['owner', 'matchid', 'opening', 'secret'];
  assert(
    puzzles.rows.every(
      (row) => row.mode === PUZZLE && !row.mine && secretFields.every((name) => !(name in row)),
    ),
  );

  const removal = { a: 'remove', matchid: extra.matchid };
  await results.ask({ ...removal, owner: stranger });
  assert.equal((await readBoard(results, owner)).mine.length, signed.length + 1);
  await results.ask({ ...removal, owner });
  assert.equal((await readBoard(results, owner)).mine.length, signed.length);
});

interface SignedRoom {
  host: RoomReply;
  guest: RoomReply;
  /** Every reply the two seats received, in order. */
  replies: RoomReply[];
}

/** Plays proof, price and signature. Returns null when the secret limits don't allow a deal. */
async function trySigning(room: Endpoint, host: RoomReply): Promise<SignedRoom | null> {
  const guest = await room.ask<RoomReply>({ a: 'join', code: host.code });
  const replies = [host, guest];
  let last = guest;
  for (const [turn, suit] of [2, 3, 4].entries()) {
    const player = turn % 2 === 0 ? host : guest;
    const rx = turn === 0 ? -1 : 1;
    const action = { rx, id: firstCard(player, suit), term: 0, rate: 90 } as const;
    last = await room.ask<RoomReply>(moveRequest(player, last.rev, action));
  }
  replies.push(last);
  if (!last.s.canAccept) {
    return null;
  }

  replies.push(await room.ask<RoomReply>(moveRequest(guest, last.rev, { id: ACCEPT })));
  // Neither seat may learn the other's match ID, even after signing.
  replies.push(await room.ask<RoomReply>({ a: 'sync', code: host.code, key: host.key }));
  return { host, guest, replies };
}

const matchIdOf = ({ s: match, seat }: { s: MatchView; seat: number }): string => {
  const id = match.matchid?.[seat];
  assert(id);
  return id;
};

test('an online result belongs to its own seat, also after the room is gone', async () => {
  const { room, results, database } = createLocalServer();
  const owner = crypto.randomUUID();

  let archiveId = '';
  let game: SignedRoom | null = null;
  for (let attempt = 0; attempt < 15 && !game; attempt += 1) {
    archiveId = crypto.randomUUID();
    const start = { a: 'create', edition: 3, c: 3, limit: 10, seat: 0, archiveId, device: owner };
    game = await trySigning(room, await room.ask<RoomReply>(start));
  }
  assert(game, 'no match could be signed in 15 attempts');
  const { host, guest, replies } = game;

  // The match ID claims a leaderboard entry, so nobody may see the other seat's.
  for (const { s: match, seat } of replies) {
    assert.match(String(match.matchid?.[seat]), /^[a-f0-9-]{36}$/);
    assert.equal(match.matchid?.[1 - seat], null);
  }

  const guestResult = {
    a: 'post',
    owner,
    alias: 'Practice seat',
    mode: ONLINE,
    seat: 1,
    code: host.code,
    key: guest.key,
    matchid: matchIdOf(guest),
  };
  await results.refuses(403, { ...guestResult, key: host.key });
  await results.ask(guestResult);
  const [first] = (await readBoard(results, owner, { mode: ONLINE })).rows;
  assert.equal(first?.confirmed, 1);
  assert.equal(first.scenario, 3);

  await database.prepare('DELETE FROM rooms WHERE code=?').bind(host.code).run();
  const hostResult = {
    a: 'post',
    owner,
    alias: 'Previous game',
    mode: ONLINE,
    seat: 0,
    archiveId,
    matchid: matchIdOf(host),
    share: true,
  };
  await results.ask(hostResult);
  const { rows } = await readBoard(results, owner, { mode: ONLINE });
  const archived = rows.find((row) => row.mine === hostResult.matchid);
  assert(archived?.confirmed && archived.watchid);
  await results.ask({ a: 'hide', owner, matchid: hostResult.matchid });
});

test('a replay is public only while its owner wants that, and shows no secrets', async () => {
  const { results } = createLocalServer();
  const owner = crypto.randomUUID();
  const stranger = crypto.randomUUID();
  const match = playRescue();
  assert(match.signed);
  const result = { ...submissionOf(match), owner };
  const findRow = async (): Promise<BoardRow> => {
    const { rows } = await readBoard(results, owner, { mode: result.mode });
    const row = rows.find(({ mine }) => mine === result.matchid);
    assert(row);
    return row;
  };

  await results.ask(result);
  assert(!(await findRow()).watchid);
  await results.ask({ ...result, share: true });
  const { watchid } = await findRow();
  assert(watchid);

  const watch = { a: 'watch', id: watchid, owner: stranger };
  const { record } = await results.ask<{ record: { publicView: boolean; s: MatchView } }>(watch);
  assert.equal(record.publicView, true);
  assert.equal(record.s.log.length, match.log.length);
  assert.deepEqual(
    record.s.log.map((entry) => entry.id),
    match.log.map((entry) => entry.id),
  );
  assert.deepEqual(
    record.s.log.map((entry) => entry.after),
    match.log.map((entry) => entry.after),
  );
  assert(
    !/secret|openingHands|rollTape|surprise|owner|matchid|device|token|key|reveals|intel/.test(
      JSON.stringify(record),
    ),
  );

  const hide = { a: 'hide', matchid: result.matchid };
  await results.ask({ ...hide, owner: stranger });
  assert((await findRow()).watchid);
  await results.ask({ ...hide, owner });
  await results.refuses(404, watch);
  assert(!(await findRow()).watchid);
  assert.equal((await readBoard(results, owner, { watchable: true })).rows.length, 0);
});
