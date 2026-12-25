// The short online match that both servers must handle: one move, seen by the guest and saved.
import assert from 'node:assert/strict';

import { firstCard, moveRequest } from './client';
import type { Api, Board, RoomReply, SavedGame } from './client';

export interface OnlineMatch {
  owner: string;
  archiveId: string;
  guest: RoomReply;
  /** The room after the host's first move. */
  moved: RoomReply;
}

export async function startOnlineMatch({ room }: Api): Promise<OnlineMatch> {
  const owner = crypto.randomUUID();
  const archiveId = crypto.randomUUID();
  const start = { a: 'create', seat: 0, c: 0, limit: 10, edition: 3, device: owner, archiveId };
  const host = await room.ask<RoomReply>(start);
  const guest = await room.ask<RoomReply>({ a: 'join', code: host.code });
  const opening = { id: firstCard(host, 0), rx: -1 } as const;
  const moved = await room.ask<RoomReply>(moveRequest(host, guest.rev, opening));
  return { owner, archiveId, guest, moved };
}

/** The guest sees the move, the host's library has it, and nobody is on the leaderboard yet. */
export async function checkOnlineMatch(api: Api, match: OnlineMatch): Promise<void> {
  const { owner, archiveId, guest, moved } = match;
  const synced = await api.room.ask<RoomReply>({ a: 'sync', code: guest.code, key: guest.key });
  assert.equal(synced.rev, moved.rev);
  assert.equal(synced.s.log.length, 1);

  const read = { a: 'read', owner, id: archiveId };
  const { record } = await api.library.ask<{ record: SavedGame }>(read);
  assert.equal(record.s.log.length, 1);
  assert.deepEqual((await api.results.ask<Board>({ a: 'board', owner })).rows, []);
}
