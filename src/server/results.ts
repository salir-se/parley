// The leaderboard. An entry can include a separate recording of public actions,
// which its owner can take back at any time.
import { achievements, scoreDeal } from '../engine';
import type { LogEntry, MatchView, Outcome } from '../engine';
import type { Database, RoomRow } from './database';
import type { Input } from './http';
import { isIntegerBetween, isJsonPost, isSameOrigin, json, parseInput } from './http';
import { findOwner, isUuid } from './identity';
import { isMatch } from './recording';
import type { Recording } from './recording';
import { replaySubmission } from './submission';

const MAX_BODY = 32_000;
const ONLINE = 1;
const ALIAS = /^[\p{L}\p{N} _.-]{2,22}$/u;

interface ResultRow {
  watchid: string | null;
  alias: string;
  scenario: number;
  mode: number;
  seat: number;
  points: number;
  split: number;
  cards: number;
  badges: number;
  confirmed: number;
  created: number;
  mine: string | null;
}

interface WatchRow {
  alias: string;
  mode: number;
  seat: number;
  points: number;
  split: number;
  badges: number;
  public_replay: string;
}

/** Thrown when a player asks for a result that belongs to someone else. */
class NotYours extends Error {}

const publicOutcome = ({
  rate,
  term,
  trust,
  risk,
  crisis,
  seen,
  count,
  over,
}: Outcome): Outcome => ({
  rate,
  term,
  trust,
  risk,
  crisis,
  seen,
  count,
  over,
});

const publicEntry = (entry: LogEntry): LogEntry => ({
  i: entry.i,
  id: entry.id,
  kind: entry.kind,
  rx: entry.rx,
  event: entry.event,
  pressure: Boolean(entry.pressure),
  ...(entry.luck === undefined ? {} : { luck: entry.luck }),
  before: publicOutcome(entry.before),
  after: publicOutcome(entry.after),
});

/** What everybody may watch: the moves and the public numbers, never a hand or a limit. */
const publicReplay = (match: MatchView): object => ({
  edition: 3,
  ...(match.story ? { story: match.story } : {}),
  ...(match.cards ? { cards: match.cards } : {}),
  c: match.c,
  limit: match.limit,
  turn: match.turn,
  log: match.log.map(publicEntry),
  signed: true,
  over: 'signed',
  rate: match.rate,
  term: match.term,
  count: match.count,
});

async function watch(db: Database, id: string): Promise<Response> {
  const row = await db
    .prepare(
      `SELECT alias,mode,seat,points,split,badges,public_replay FROM results
       WHERE id=? AND public_replay IS NOT NULL`,
    )
    .bind(id)
    .first<WatchRow>();
  if (!row) {
    return json({}, 404);
  }
  const { public_replay: replay, ...entry } = row;
  return json({ record: { ...entry, publicView: true, s: parseInput(replay) } });
}

async function board(db: Database, owner: string, input: Input): Promise<Response> {
  const mode = isIntegerBetween(input['mode'], 0, 5) ? input['mode'] : -1;
  const rows = await db
    .prepare(
      `SELECT CASE WHEN public_replay IS NOT NULL THEN id END AS watchid,
              alias,scenario,mode,seat,points,split,cards,badges,confirmed,created,
              CASE WHEN owner=? THEN matchid ELSE NULL END AS mine
       FROM results
       WHERE (?=-1 OR mode=?) AND (?=0 OR public_replay IS NOT NULL)
       ORDER BY points DESC,cards ASC,created ASC LIMIT 50`,
    )
    .bind(owner, mode, mode, input['watchable'] ? 1 : 0)
    .all<ResultRow>();
  const own = await db
    .prepare('SELECT matchid FROM results WHERE owner=?')
    .bind(owner)
    .all<{ matchid: string }>();

  return json({ rows: rows.results, mine: own.results.map(({ matchid }) => matchid) });
}

async function findSavedGame(db: Database, owner: string, input: Input): Promise<MatchView | null> {
  if (!isUuid(input['archiveId'])) {
    return null;
  }
  const saved = await db
    .prepare(
      `SELECT recording FROM replay_library
       WHERE owner=? AND gameid=? AND verified=1 AND complete=1`,
    )
    .bind(owner, input['archiveId'])
    .first<{ recording: string }>();
  if (!saved) {
    return null;
  }

  const { s: game, seat, mode } = JSON.parse(saved.recording) as Recording;
  const isOwnSeat = seat === input['seat'] && mode === ONLINE;
  if (!isOwnSeat || !isMatch(game) || game.matchid?.[seat] !== input['matchid']) {
    throw new NotYours();
  }
  return game;
}

async function findRoomGame(db: Database, input: Input, seat: number): Promise<MatchView> {
  const { code, key, matchid } = input;
  if (typeof code !== 'string' || typeof key !== 'string' || key === '') {
    throw new NotYours();
  }

  const row = await db
    .prepare('SELECT * FROM rooms WHERE code=? AND expires>?')
    .bind(code, Date.now())
    .first<RoomRow>();
  if (!row || key !== (seat === 0 ? row.seat0 : row.seat1)) {
    throw new NotYours();
  }

  const game = JSON.parse(row.board) as MatchView;
  if (matchid !== game.matchid?.[seat]) {
    throw new NotYours();
  }
  return game;
}

/** Online matches come from the server itself. Local ones are replayed and marked as local. */
async function findMatch(
  db: Database,
  owner: string,
  input: Input,
  seat: number,
): Promise<MatchView> {
  if (input['mode'] !== ONLINE) {
    return replaySubmission(input);
  }
  return (await findSavedGame(db, owner, input)) ?? findRoomGame(db, input, seat);
}

async function post(db: Database, owner: string, input: Input): Promise<Response> {
  const { alias, mode, seat, matchid } = input;
  const name = typeof alias === 'string' ? alias.trim() : '';
  const isValid =
    ALIAS.test(name) &&
    isIntegerBetween(mode, 0, 5) &&
    isIntegerBetween(seat, 0, 1) &&
    isUuid(matchid);
  if (!isValid) {
    return json({}, 400);
  }

  const match = await findMatch(db, owner, input, seat);
  if (!match.signed) {
    return json({}, 400);
  }

  const score = scoreDeal(match);
  // A match has one entry. Posting again may only change the name or the public recording.
  const stored = await db
    .prepare(
      `INSERT INTO results VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
       ON CONFLICT(matchid) DO UPDATE SET
         alias=excluded.alias, public_replay=excluded.public_replay
       WHERE results.owner=excluded.owner AND results.scenario=excluded.scenario
         AND results.mode=excluded.mode AND results.points=excluded.points
         AND results.split=excluded.split AND results.cards=excluded.cards
         AND results.badges=excluded.badges`,
    )
    .bind(
      crypto.randomUUID(),
      owner,
      matchid,
      name,
      match.c,
      mode,
      seat,
      score.points,
      score.share[0],
      match.count[0] + match.count[1],
      achievements(match),
      Date.now(),
      mode === ONLINE ? 1 : 0,
      input['share'] === true ? JSON.stringify(publicReplay(match)) : null,
    )
    .run();

  return stored.meta.changes === 0 ? json({}, 409) : json({ ok: true, score: score.points });
}

async function answer(db: Database, input: Input): Promise<Response> {
  const { a: action, id, matchid } = input;
  if (action === 'watch' && isUuid(id)) {
    return watch(db, id);
  }

  const owner = await findOwner(db, input['owner']);
  if (!owner) {
    return json({}, 403);
  }
  if (action === 'board') {
    return board(db, owner, input);
  }
  if (!isUuid(matchid)) {
    return json({}, 400);
  }

  switch (action) {
    case 'hide':
      await db
        .prepare('UPDATE results SET public_replay=NULL WHERE owner=? AND matchid=?')
        .bind(owner, matchid)
        .run();
      return json({ ok: true });
    case 'remove':
      await db
        .prepare('DELETE FROM results WHERE owner=? AND matchid=?')
        .bind(owner, matchid)
        .run();
      return json({ ok: true });
    case 'post':
      return post(db, owner, input);
    default:
      return json({}, 400);
  }
}

export async function resultsApi(request: Request, db: Database): Promise<Response> {
  if (!isJsonPost(request) || !isSameOrigin(request)) {
    return json({}, 403);
  }

  const body = await request.text();
  if (body.length > MAX_BODY) {
    return json({}, 413);
  }

  try {
    return await answer(db, parseInput(body));
  } catch (error) {
    return json({}, error instanceof NotYours ? 403 : 400);
  }
}
