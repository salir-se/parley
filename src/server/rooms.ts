// Online duels. A room code invites one guest. A random key per seat authorizes every request.
import { limits, mission, visible } from '../engine';
import type { MatchState, Side } from '../engine';
import type { Database } from './database';
import type { Input } from './http';
import { isJsonPost, isOneOf, isRecord, isSameOrigin, json } from './http';
import { isCode, randomCode } from './identity';
import { registerSeat, saveRoom } from './library';
import { findPlayer, findRoom } from './room-store';
import type { Player } from './room-store';
import { isSeat, isStory, playSentMove } from './sent-match';

interface Room {
  code: string;
  game: MatchState;
  revision: number;
  hasBothPlayers: boolean;
}

const CODE_LENGTH = 10;
const ROOM_LIFETIME_MS = 86_400_000;

const fail = (error: string, status = 400): Response => json({ error }, status);

const sendRoom = (room: Room, { key, seat }: Player): Response =>
  json({
    code: room.code,
    key,
    seat,
    s: visible(room.game, seat),
    rev: room.revision,
    joined: room.hasBothPlayers,
  });

async function createRoom(db: Database, input: Input): Promise<Response> {
  const { c: story, seat, limit = 5 } = input;
  if (!isStory(story) || !isOneOf(limit, limits) || !isSeat(seat)) {
    return fail('invalid');
  }

  const matchid = [crypto.randomUUID(), crypto.randomUUID()];
  const game: MatchState = { ...mission(story, limit), matchid };
  const code = randomCode(CODE_LENGTH);
  const key = crypto.randomUUID();
  const now = Date.now();

  await db.prepare('DELETE FROM rooms WHERE expires < ?').bind(now).run();
  await db
    .prepare('INSERT INTO rooms(code,seat0,seat1,board,rev,expires) VALUES(?,?,?,?,?,?)')
    .bind(
      code,
      seat === 0 ? key : '',
      seat === 1 ? key : null,
      JSON.stringify(game),
      0,
      now + ROOM_LIFETIME_MS,
    )
    .run();
  await db
    .prepare(
      `DELETE FROM replay_seats
       WHERE NOT EXISTS (SELECT 1 FROM rooms WHERE rooms.code=replay_seats.room)`,
    )
    .bind()
    .run();
  await registerSeat(db, { code, seat }, input, now);

  return sendRoom({ code, game, revision: 0, hasBothPlayers: false }, { key, seat });
}

async function joinRoom(db: Database, room: Room, freeSeat: Side, input: Input): Promise<Response> {
  if (room.hasBothPlayers) {
    return fail('full', 409);
  }

  const key = crypto.randomUUID();
  const column = freeSeat === 0 ? 'seat0' : 'seat1';
  // The revision check lets only one of two simultaneous guests in.
  const taken = await db
    .prepare(`UPDATE rooms SET ${column}=?,rev=rev+1 WHERE code=? AND rev=?`)
    .bind(key, room.code, room.revision)
    .run();
  if (taken.meta.changes === 0) {
    return fail('full', 409);
  }

  await registerSeat(db, { code: room.code, seat: freeSeat }, input, Date.now());
  return sendRoom(
    { ...room, revision: room.revision + 1, hasBothPlayers: true },
    { key, seat: freeSeat },
  );
}

async function playMove(db: Database, room: Room, player: Player, input: Input): Promise<Response> {
  const isCurrent = room.hasBothPlayers && room.revision === input['rev'];
  const isMyTurn = room.game.over === '' && room.game.turn === player.seat;
  if (!isCurrent || !isMyTurn) {
    return fail('stale', 409);
  }

  const { action } = input;
  if (!isRecord(action)) {
    return fail('invalid');
  }
  let game: MatchState;
  try {
    game = playSentMove(room.game, action);
  } catch {
    return fail('invalid');
  }

  const saved = await db
    .prepare('UPDATE rooms SET board=?,rev=rev+1 WHERE code=? AND rev=?')
    .bind(JSON.stringify(game), room.code, room.revision)
    .run();
  if (saved.meta.changes === 0) {
    return fail('stale', 409);
  }

  await saveRoom(db, room.code, (seat) => visible(game, seat));
  return sendRoom({ ...room, game, revision: room.revision + 1 }, player);
}

export async function roomApi(request: Request, db: Database): Promise<Response> {
  const isForeign = request.headers.has('origin') && !isSameOrigin(request);
  if (!isJsonPost(request) || isForeign) {
    return fail('invalid');
  }

  const input: unknown = await request.json().catch(() => null);
  if (!isRecord(input)) {
    return fail('invalid');
  }
  if (input['a'] === 'create') {
    return createRoom(db, input);
  }

  const { a: action, code, key } = input;
  if (!isCode(code, CODE_LENGTH)) {
    return fail('invalid');
  }
  const row = await findRoom(db, code);
  if (!row) {
    return fail('expired', 404);
  }

  const room: Room = {
    code,
    game: JSON.parse(row.board) as MatchState,
    revision: row.rev,
    hasBothPlayers: Boolean(row.seat0 && row.seat1),
  };
  if (action === 'join') {
    return joinRoom(db, room, row.seat0 ? 1 : 0, input);
  }

  const player = findPlayer(row, key);
  if (!player) {
    return fail('expired', 403);
  }
  if (action === 'sync') {
    return sendRoom(room, player);
  }
  return action === 'move' ? playMove(db, room, player, input) : fail('invalid');
}
