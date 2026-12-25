// Online duels. A room code invites one guest. A random key per seat authorizes every request.
import { deals, end, initial, limits, mission, moveDeal, pkg, play, roll } from '../engine';
import type { ClassicState, MatchState, Move } from '../engine';
import type { Database, RoomRow } from './database';
import type { Input } from './http';
import { isIntegerBetween, isJsonPost, isOneOf, isRecord, isSameOrigin, json } from './http';
import { randomCode } from './identity';
import { registerSeat, saveRoom, seatView } from './library';

type RoomGame = MatchState | ClassicState;
type SeatNumber = 0 | 1;

interface Room {
  code: string;
  game: RoomGame;
  revision: number;
  hasBothPlayers: boolean;
}

const DAY = 86_400_000;
const fail = (error: string, status = 400): Response => json({ error }, status);

const isMatch = (game: RoomGame): game is MatchState => 'edition' in game;

const sendRoom = (room: Room, key: string, seat: SeatNumber): Response =>
  json({
    code: room.code,
    key,
    seat,
    s: seatView(room.game, seat),
    rev: room.revision,
    joined: room.hasBothPlayers,
  });

async function createRoom(db: Database, input: Input): Promise<Response> {
  const { c: story, seat, limit = 5 } = input;
  const isValid =
    isIntegerBetween(story, 0, deals.length - 1) &&
    isOneOf(limit, limits) &&
    isOneOf(seat, [0, 1] as const);
  if (!isValid) {
    return fail('invalid');
  }

  const isModern = input['edition'] === 3;
  const game: RoomGame = isModern
    ? { ...mission(story, limit), matchid: [crypto.randomUUID(), crypto.randomUUID()] }
    : initial(story, limit);
  const code = randomCode(10);
  const key = crypto.randomUUID();
  const now = Date.now();

  await db.prepare('DELETE FROM rooms WHERE expires < ?').bind(now).run();
  await db
    .prepare('INSERT INTO rooms VALUES(?,?,?,?,?,?)')
    .bind(code, seat === 0 ? key : '', seat === 1 ? key : null, JSON.stringify(game), 0, now + DAY)
    .run();
  await db
    .prepare(
      `DELETE FROM replay_seats
       WHERE NOT EXISTS (SELECT 1 FROM rooms WHERE rooms.code=replay_seats.room)`,
    )
    .bind()
    .run();
  await registerSeat(db, { code, seat }, input, now);

  return sendRoom({ code, game, revision: 0, hasBothPlayers: false }, key, seat);
}

async function joinRoom(
  db: Database,
  room: Room,
  freeSeat: SeatNumber,
  input: Input,
): Promise<Response> {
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
  return sendRoom({ ...room, revision: room.revision + 1, hasBothPlayers: true }, key, freeSeat);
}

function isTurnOf(game: RoomGame, seat: SeatNumber): boolean {
  if (isMatch(game)) {
    return game.over === '' && game.turn === seat;
  }
  return end(game) === 0 && (game.pending ? 1 : 0) === seat;
}

/** Plays a move, or throws. The engine checks every field, so the input can stay unchecked here. */
function applyMove(game: RoomGame, input: Input): RoomGame {
  if (isMatch(game)) {
    const { action } = input;
    if (!isRecord(action)) {
      throw new TypeError('action');
    }
    return moveDeal(game, action as unknown as Move);
  }

  const { i: card, d: discount, pack = pkg(game), pitch = null } = input;
  if (!isIntegerBetween(card, 0, 4)) {
    throw new TypeError('card');
  }
  return play(
    game,
    card,
    Number(discount),
    roll(),
    null,
    Number(pack),
    pitch === null ? null : Number(pitch),
  );
}

async function playMove(
  db: Database,
  room: Room,
  player: { key: string; seat: SeatNumber },
  input: Input,
): Promise<Response> {
  const isCurrent = room.hasBothPlayers && room.revision === input['rev'];
  if (!isCurrent || !isTurnOf(room.game, player.seat)) {
    return fail('stale', 409);
  }

  let game: RoomGame;
  try {
    game = applyMove(room.game, input);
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

  await saveRoom(db, room.code, (seat) => seatView(game, seat));
  return sendRoom({ ...room, game, revision: room.revision + 1 }, player.key, player.seat);
}

function seatOf(row: RoomRow, key: unknown): SeatNumber | null {
  if (typeof key !== 'string' || key === '') {
    return null;
  }
  if (key === row.seat0) {
    return 0;
  }
  return key === row.seat1 ? 1 : null;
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
  if (typeof code !== 'string' || !/^[A-Z2-9]{10}$/.test(code)) {
    return fail('invalid');
  }
  const row = await db
    .prepare('SELECT * FROM rooms WHERE code=? AND expires>?')
    .bind(code, Date.now())
    .first<RoomRow>();
  if (!row) {
    return fail('expired', 404);
  }

  const room: Room = {
    code,
    game: JSON.parse(row.board) as RoomGame,
    revision: row.rev,
    hasBothPlayers: Boolean(row.seat0 && row.seat1),
  };
  if (action === 'join') {
    return joinRoom(db, room, row.seat0 ? 1 : 0, input);
  }

  const seat = seatOf(row, key);
  if (seat === null || typeof key !== 'string') {
    return fail('expired', 403);
  }
  if (action === 'sync') {
    return sendRoom(room, key, seat);
  }
  return action === 'move' ? playMove(db, room, { key, seat }, input) : fail('invalid');
}
