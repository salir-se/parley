// Every player's saved games, and the links between their devices.
import { visible } from '../engine';
import type { MatchState } from '../engine';
import type { Database } from './database';
import type { Input } from './http';
import { isJsonPost, isSameOrigin, json, parseInput } from './http';
import { deviceOf, findOwner, isUuid, linkedCredential, randomCode } from './identity';
import { checkRecording, isFinished, revisionOf, summarize } from './recording';
import type { AnyGame, RecordingSummary } from './recording';

const MAX_BODY = 160_000;
const PAGE_SIZE = 50;
const CODE_LIFETIME = 600_000;

const PRIVATE = { 'Cache-Control': 'private, no-store' };
const reply = (payload: unknown, status = 200): Response => json(payload, status, PRIVATE);

interface SeatRow {
  seat: number;
  owner: string;
  gameid: string;
  played: number;
}

/** Saves a game, unless a newer or verified version is already there. */
async function storeRecording(
  db: Database,
  owner: string,
  input: unknown,
  isVerified = false,
): Promise<number> {
  const recording = checkRecording(input);
  const revision = revisionOf(recording.s);

  // Late writes from an offline browser must not roll a saved game backwards.
  await db
    .prepare(
      `INSERT INTO replay_library(owner,gameid,played,revision,complete,verified,summary,recording)
       VALUES(?,?,?,?,?,?,?,?)
       ON CONFLICT(owner,gameid) DO UPDATE SET
         revision=excluded.revision, complete=excluded.complete, verified=excluded.verified,
         summary=excluded.summary, recording=excluded.recording
       WHERE (excluded.verified>replay_library.verified
              AND excluded.revision>=replay_library.revision)
          OR (replay_library.complete=0
              AND excluded.revision>replay_library.revision
              AND excluded.verified>=replay_library.verified)`,
    )
    .bind(
      owner,
      recording.id,
      recording.date,
      revision,
      Number(isFinished(recording.s)),
      Number(isVerified),
      JSON.stringify(summarize(recording)),
      JSON.stringify(recording),
    )
    .run();

  return revision;
}

/** Remembers which saved game belongs to a seat in an online room. */
export async function registerSeat(
  db: Database,
  room: { code: string; seat: number },
  input: Input,
  now: number,
): Promise<void> {
  const { archiveId, device } = input;
  if (!isUuid(archiveId) || !device) {
    return;
  }
  const owner = await findOwner(db, device);
  if (!owner) {
    return;
  }

  await db
    .prepare('INSERT OR IGNORE INTO replay_seats(room,seat,owner,gameid,played) VALUES(?,?,?,?,?)')
    .bind(room.code, room.seat, owner, archiveId, now)
    .run();
}

/** Saves an online game for each seat, even if one of the players has closed the browser. */
export async function saveRoom(
  db: Database,
  code: string,
  viewFor: (seat: number) => AnyGame,
): Promise<void> {
  const seats = await db
    .prepare('SELECT seat,owner,gameid,played FROM replay_seats WHERE room=?')
    .bind(code)
    .all<SeatRow>();

  for (const { seat, owner, gameid, played } of seats.results) {
    const recording = { id: gameid, mode: 1, seat, date: played, s: viewFor(seat) };
    await storeRecording(db, owner, recording, true);
  }
}

export const seatView = (game: MatchState | AnyGame, seat: number): AnyGame =>
  'edition' in game ? visible(game, seat === 0 ? 0 : 1) : game;

async function claimLink(db: Database, pin: unknown, now: number): Promise<Response> {
  if (typeof pin !== 'string' || !/^[A-Z2-9]{16}$/.test(pin)) {
    return reply({}, 400);
  }

  const claimed = await db
    .prepare('DELETE FROM replay_codes WHERE pin=? AND expires>? RETURNING owner')
    .bind(pin, now)
    .first<{ owner: string }>();
  if (!claimed) {
    return reply({}, 410);
  }

  const device = crypto.randomUUID();
  await db
    .prepare('INSERT INTO replay_devices VALUES(?,?,?)')
    .bind(device, claimed.owner, now)
    .run();
  return reply({ credential: linkedCredential(device) });
}

async function createLinkCode(db: Database, owner: string, now: number): Promise<Response> {
  const pin = randomCode(16);
  await db.prepare('DELETE FROM replay_codes WHERE expires<=? OR owner=?').bind(now, owner).run();
  await db
    .prepare('INSERT INTO replay_codes VALUES(?,?,?)')
    .bind(pin, owner, now + CODE_LIFETIME)
    .run();
  return reply({ pin });
}

async function revokeDevices(db: Database, owner: string): Promise<Response> {
  await db.prepare('DELETE FROM replay_codes WHERE owner=?').bind(owner).run();
  await db.prepare('DELETE FROM replay_devices WHERE owner=?').bind(owner).run();
  return reply({ ok: true });
}

async function unlinkDevice(db: Database, credential: string): Promise<Response> {
  await db.prepare('DELETE FROM replay_devices WHERE device=?').bind(deviceOf(credential)).run();
  return reply({ ok: true });
}

async function listGames(db: Database, owner: string, input: Input): Promise<Response> {
  const { before, id } = input;
  const isNextPage = Number.isSafeInteger(before) && isUuid(id);
  const date = isNextPage ? Number(before) : Number.MAX_SAFE_INTEGER;
  const lastId = isNextPage ? id : '';

  // One row more than a page shows whether there is another page.
  const rows = await db
    .prepare(
      `SELECT summary,verified FROM replay_library
       WHERE owner=? AND (played<? OR (played=? AND gameid<?))
       ORDER BY played DESC,gameid DESC LIMIT ?`,
    )
    .bind(owner, date, date, lastId, PAGE_SIZE + 1)
    .all<{ summary: string; verified: number }>();

  const items = rows.results.slice(0, PAGE_SIZE).map((row) => ({
    ...(JSON.parse(row.summary) as RecordingSummary),
    verified: row.verified === 1,
  }));
  return reply({ items, more: rows.results.length > PAGE_SIZE });
}

async function readGame(db: Database, owner: string, id: string): Promise<Response> {
  const row = await db
    .prepare('SELECT recording,verified FROM replay_library WHERE owner=? AND gameid=?')
    .bind(owner, id)
    .first<{ recording: string; verified: number }>();
  if (!row) {
    return reply({}, 404);
  }
  return reply({ record: { ...parseInput(row.recording), verified: row.verified === 1 } });
}

async function answer(db: Database, input: Input): Promise<Response> {
  const { a: action, owner: credential } = input;
  const now = Date.now();
  if (action === 'link') {
    return claimLink(db, input['pin'], now);
  }

  const owner = await findOwner(db, credential);
  if (!owner || typeof credential !== 'string') {
    return reply({}, 403);
  }

  // Only the first device may invite or remove others. A linked one can only leave.
  const isMainDevice = owner === credential;
  if (isMainDevice && action === 'code') {
    return createLinkCode(db, owner, now);
  }
  if (isMainDevice && action === 'revoke') {
    return revokeDevices(db, owner);
  }
  if (!isMainDevice && action === 'unlink') {
    return unlinkDevice(db, credential);
  }
  if (action === 'save') {
    return reply({ revision: await storeRecording(db, owner, input['record']) });
  }
  if (action === 'list') {
    return listGames(db, owner, input);
  }
  if (action === 'read' && isUuid(input['id'])) {
    return readGame(db, owner, input['id']);
  }
  return reply({}, 400);
}

export async function libraryApi(request: Request, db: Database): Promise<Response> {
  if (!isJsonPost(request) || !isSameOrigin(request)) {
    return reply({}, 403);
  }

  const body = await request.text();
  if (body.length > MAX_BODY) {
    return reply({}, 413);
  }

  try {
    return await answer(db, parseInput(body));
  } catch {
    // Everything that throws here is a request that failed a check.
    return reply({}, 400);
  }
}
