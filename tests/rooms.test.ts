// Online rooms: one guest, a key per seat, one turn at a time, and only legal moves.
import assert from 'node:assert/strict';
import { test } from 'bun:test';

import type { MatchView, Move, Side } from '../src/engine';
import { ACCEPT, ownSecret, WALK_AWAY } from '../src/engine';
import { createApi, firstCard, moveRequest } from './support/client';
import type { RoomReply, SavedGame } from './support/client';
import { createLocalServer, LOCAL_ORIGIN } from './support/local-server';

const ASK = 0;
const opening = (card: number): Move => ({ id: card, rx: -1 });

test.each([0, 1] as const)('a host in seat %i plays a guest by the rules', async (seat: Side) => {
  const { send } = createLocalServer();
  // Browsers leave out Origin in some cases, and a room must still work then.
  const { room } = createApi(send, LOCAL_ORIGIN);

  const host = await room.ask<RoomReply>({ a: 'create', seat, c: 0 });
  const { code } = host;
  const guest = await room.ask<RoomReply>({ a: 'join', code });
  assert.equal(guest.seat, 1 - seat);
  assert.notEqual(host.key, guest.key);
  await room.refuses(409, { a: 'join', code });
  await room.refuses(403, { a: 'sync', code, key: 'x' });

  const [seller, buyer] = seat === 1 ? [guest, host] : [host, guest];
  const sellerMove = opening(firstCard(seller, ASK));
  const buyerCard = firstCard(buyer, ASK);
  await room.refuses(409, moveRequest(buyer, 1, opening(buyerCard)));
  await room.refuses(400, moveRequest(seller, 1, opening(99)));
  await room.refuses(400, moveRequest(seller, 1, null));
  const first = await room.ask<RoomReply>(moveRequest(seller, 1, sellerMove));
  await room.refuses(409, moveRequest(seller, 1, sellerMove));
  assert.equal(first.s.log.length, 1);

  const second = await room.ask<RoomReply>(moveRequest(buyer, 2, { id: buyerCard, rx: 1 }));
  const seen = await room.ask<RoomReply>({ a: 'sync', code, key: buyer.key });
  assert.deepEqual(seen.s, second.s);
  assert.equal(seen.s.secret[0], null);
});

test('neither seat sees the hand, clues or random draws of the other', async () => {
  const { room } = createLocalServer();
  const host = await room.ask<RoomReply>({ a: 'create', edition: 3, c: 5, seat: 0, limit: 10 });
  const guest = await room.ask<RoomReply>({ a: 'join', code: host.code });
  assert(!host.s.secret[1] && !guest.s.secret[0]);
  assert.equal(host.s.openingHands, null);
  assert.equal(guest.s.rollTape, null);

  await room.refuses(400, moveRequest(host, 1, { id: ACCEPT }));
  // Cards 7 and 8 find extra clues or give one away, so use a plain question here.
  const question = ownSecret(host.s, 0).hand[ASK]?.find((card) => ![7, 8].includes(card));
  assert(question !== undefined);
  const moved = await room.ask<RoomReply>(moveRequest(host, 1, opening(question)));
  const synced = await room.ask<RoomReply>({ a: 'sync', code: host.code, key: guest.key });
  assert(!synced.s.secret[0] && !moved.s.secret[1]);
  assert.deepEqual(synced.s.log, moved.s.log);
  assert.equal(ownSecret(synced.s, 1).intel.length, 0);
  assert.equal(ownSecret(moved.s, 0).intel.length, 1);
  await room.refuses(409, moveRequest(host, 1, { id: 0, rx: 0 }));
});

test('both seats stay in the library after the room is gone', async () => {
  const { room, library, database } = createLocalServer();
  const players = [0, 1].map(() => ({
    device: crypto.randomUUID(),
    archiveId: crypto.randomUUID(),
  }));
  const [seller, buyer] = players;
  assert(seller && buyer);
  const readGame = async ({ device, archiveId }: typeof seller): Promise<SavedGame> => {
    const request = { a: 'read', owner: device, id: archiveId };
    return (await library.ask<{ record: SavedGame }>(request)).record;
  };

  const host = await room.ask<RoomReply>({
    a: 'create',
    edition: 3,
    limit: 10,
    c: 4,
    seat: 0,
    ...seller,
  });
  const guest = await room.ask<RoomReply>({ a: 'join', code: host.code, ...buyer });
  const moved = await room.ask<RoomReply>(
    moveRequest(host, guest.rev, opening(firstCard(host, ASK))),
  );
  assert(!moved.s.secret[1]);

  const live: MatchView = (await readGame(buyer)).s;
  assert(!live.secret[0] && !live.openingHands);
  assert.equal(live.log.length, 1);

  await room.ask(moveRequest(guest, moved.rev, { rx: -1, id: WALK_AWAY }));
  await database.prepare('DELETE FROM rooms WHERE code=?').bind(host.code).run();
  for (const player of players) {
    const { verified, s: match } = await readGame(player);
    assert(verified && match.over === 'walk' && match.log.length === 2);
  }
});
