// Browser identity is a private, random capability. Only short-lived, single-use
// codes can create a second device. Neither credentials nor codes go in a URL.
const isReplayId = (v) =>
  typeof v === 'string' && /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(v);
async function replayOwner(db, credential) {
  if (isReplayId(credential)) {
    return credential;
  }
  if (
    typeof credential !== 'string' ||
    !credential.startsWith('linked:') ||
    !isReplayId(credential.slice(7))
  ) {
    return null;
  }
  const row = await db
    .prepare('SELECT owner FROM replay_devices WHERE device=?')
    .bind(credential.slice(7))
    .first();
  return row?.owner || null;
}
function checkedRecord(x) {
  if (
    !isReplayId(x?.id) ||
    !Number.isSafeInteger(x.date) ||
    x.date < 0 ||
    x.date > Date.now() + 86400000 ||
    ![0, 1, 2, 3].includes(x.mode) ||
    ![0, 1].includes(x.seat)
  ) {
    throw Error('record');
  }
  const s = x.s;
  if (
    !Number.isInteger(s?.c) ||
    !deals[s.c] ||
    !Array.isArray(s.log) ||
    s.log.length > 100 ||
    ![4, ...limits].includes(cap(s)) ||
    (!s.log.length && !s.pending)
  ) {
    throw Error('state');
  }
  // Serialized play consists of integer card choices, random draws, public flags
  // and outcome codes. Discard room credentials and any model session material.
  const keep = (obj, keys) =>
    Object.fromEntries(keys.filter((k) => Object.hasOwn(obj, k)).map((k) => [k, obj[k]]));
  const clean = keep(
    s,
    s.edition
      ? [
          'edition',
          'story',
          'cards',
          'later',
          'c',
          'limit',
          'turn',
          'log',
          'secret',
          'trust',
          'risk',
          'crisis',
          'rate',
          'term',
          'seen',
          'over',
          'event',
          'count',
          'failed',
          'signed',
          'openingHands',
          'surprise',
          'rollTape',
          'challenge',
          'matchid',
          'canAccept',
        ]
      : ['c', 'limit', 'meeting', 'variant', 'log', 'pending', 'opening'],
  );
  const validString = new Set(['', 'signed', 'time', 'walk', 'trust', 'risk']);
  function validate(v, depth) {
    if (depth > 10) {
      throw Error('depth');
    }
    if (v === null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) {
      return;
    }
    if (typeof v === 'string' && (validString.has(v) || isReplayId(v))) {
      return;
    }
    if (v && typeof v === 'object') {
      for (const [k, item] of Object.entries(v)) {
        if (
          !/^[a-zA-Z0-9]{1,20}$/.test(k) ||
          ['token', 'key', 'owner', 'code', 'grant', 'constructor', 'prototype'].includes(k)
        ) {
          throw Error('field');
        }
        validate(item, depth + 1);
      }
      return;
    }
    throw Error('value');
  }
  validate(clean, 0);
  if (s.edition) {
    if (
      s.edition !== 3 ||
      !Array.isArray(s.secret) ||
      !validString.has(s.over) ||
      s.log.some((e) => ![0, 1].includes(e.i) || !Number.isInteger(e.id) || !e.before || !e.after)
    ) {
      throw Error('event');
    }
  } else if (
    s.log.some((e) => !validIndex(e.m) || !validIndex(e.b) || ![0, 1, 2, 3].includes(e.o))
  ) {
    throw Error('classic');
  }
  const rolls = (a) =>
    Array.isArray(a) && a.length <= 50 && a.every((n) => Number.isInteger(n) && n >= 0 && n < 100)
      ? a
      : [];
  return {
    id: x.id,
    date: x.date,
    mode: x.mode,
    seat: x.seat,
    practice: !!x.practice,
    model: ['gpt-5.4-mini', 'openrouter-free'].includes(x.model) ? x.model : null,
    s: clean,
    rolls: rolls(x.rolls),
    aiRolls: rolls(x.aiRolls),
  };
}
async function storeRecord(db, owner, input, verified = false) {
  const r = checkedRecord(input);
  const s = r.s;
  const finished = s.edition ? !!s.over : !!end(s);
  const revision = s.log.length * 2 + Number(!!s.pending);
  const summary = {
    id: r.id,
    date: r.date,
    mode: r.mode,
    seat: r.seat,
    c: s.c,
    limit: cap(s),
    edition: s.edition || 0,
    result: s.edition ? s.over : end(s),
    turns: s.edition ? s.log.length : revision,
    model: r.model,
    practice: r.practice,
    challenge: !!s.challenge,
    points: s.signed || goodWalk(s) ? scoreDeal(s).points : null,
    badges: s.signed ? achievements(s) : 0,
  };
  // Late writes from an offline browser must not roll a saved game backwards.
  const statement =
    db.prepare(`INSERT INTO replay_library(owner,gameid,played,revision,complete,verified,summary,recording)
 VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(owner,gameid) DO UPDATE SET revision=excluded.revision,
 complete=excluded.complete,verified=excluded.verified,summary=excluded.summary,recording=excluded.recording
 WHERE (excluded.verified>replay_library.verified AND excluded.revision>=replay_library.revision)
 OR (replay_library.complete=0 AND excluded.revision>replay_library.revision AND excluded.verified>=replay_library.verified)`);
  await statement
    .bind(
      owner,
      r.id,
      r.date,
      revision,
      +finished,
      +verified,
      JSON.stringify(summary),
      JSON.stringify(r),
    )
    .run();
  return revision;
}
async function registerSeat(db, code, seat, x, now) {
  if (!isReplayId(x.archiveId) || !x.device) {
    return;
  }
  const owner = await replayOwner(db, x.device);
  if (owner) {
    await db
      .prepare(
        'INSERT OR IGNORE INTO replay_seats(room,seat,owner,gameid,played) VALUES(?,?,?,?,?)',
      )
      .bind(code, seat, owner, x.archiveId, now)
      .run();
  }
}
async function saveRoom(db, code, s) {
  // Archive each seat even if one of the two players has closed their browser.
  const seats = await db.prepare('SELECT * FROM replay_seats WHERE room=?').bind(code).all();
  for (const a of seats.results) {
    await storeRecord(
      db,
      a.owner,
      { id: a.gameid, mode: 1, seat: a.seat, date: a.played, s: visible(s, a.seat) },
      true,
    );
  }
}
async function libraryAPI(req, db) {
  const reply = (body, status = 200) =>
    Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
  if (
    req.method !== 'POST' ||
    !req.headers.get('content-type')?.startsWith('application/json') ||
    req.headers.get('origin') !== new URL(req.url).origin
  ) {
    return reply({}, 403);
  }
  try {
    const raw = await req.text();
    if (raw.length > 160000) {
      return reply({}, 413);
    }
    const x = JSON.parse(raw);
    const now = Date.now();
    if (x.a === 'link') {
      if (typeof x.pin !== 'string' || !/^([A-Z2-9]){16}$/.test(x.pin)) {
        return reply({}, 400);
      }
      const claimed = await db
        .prepare('DELETE FROM replay_codes WHERE pin=? AND expires>? RETURNING owner')
        .bind(x.pin, now)
        .first();
      if (!claimed) {
        return reply({}, 410);
      }
      const device = crypto.randomUUID();
      await db
        .prepare('INSERT INTO replay_devices VALUES(?,?,?)')
        .bind(device, claimed.owner, now)
        .run();
      return reply({ credential: 'linked:' + device });
    }
    const owner = await replayOwner(db, x.owner);
    if (!owner) {
      return reply({}, 403);
    }
    if (x.a === 'code' && owner === x.owner) {
      const pin = Array.from(
        crypto.getRandomValues(new Uint8Array(16)),
        (b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32],
      ).join('');
      await db
        .prepare('DELETE FROM replay_codes WHERE expires<=? OR owner=?')
        .bind(now, owner)
        .run();
      await db
        .prepare('INSERT INTO replay_codes VALUES(?,?,?)')
        .bind(pin, owner, now + 600000)
        .run();
      return reply({ pin });
    }
    if (x.a === 'revoke' && owner === x.owner) {
      await db.prepare('DELETE FROM replay_codes WHERE owner=?').bind(owner).run();
      await db.prepare('DELETE FROM replay_devices WHERE owner=?').bind(owner).run();
      return reply({ ok: true });
    }
    if (x.a === 'unlink' && owner !== x.owner) {
      await db.prepare('DELETE FROM replay_devices WHERE device=?').bind(x.owner.slice(7)).run();
      return reply({ ok: true });
    }
    if (x.a === 'save') {
      return reply({ revision: await storeRecord(db, owner, x.record) });
    }
    if (x.a === 'list') {
      const after = Number.isSafeInteger(x.before) && isReplayId(x.id);
      const rows = await db
        .prepare(
          'SELECT summary,verified FROM replay_library WHERE owner=? AND (played<? OR (played=? AND gameid<?)) ORDER BY played DESC,gameid DESC LIMIT 51',
        )
        .bind(
          owner,
          after ? x.before : Number.MAX_SAFE_INTEGER,
          after ? x.before : Number.MAX_SAFE_INTEGER,
          after ? x.id : '',
        )
        .all();
      return reply({
        items: rows.results
          .slice(0, 50)
          .map((r) => ({ ...JSON.parse(r.summary), verified: !!r.verified })),
        more: rows.results.length > 50,
      });
    }
    if (x.a === 'read' && isReplayId(x.id)) {
      const row = await db
        .prepare('SELECT recording,verified FROM replay_library WHERE owner=? AND gameid=?')
        .bind(owner, x.id)
        .first();
      return row
        ? reply({ record: { ...JSON.parse(row.recording), verified: !!row.verified } })
        : reply({}, 404);
    }
    return reply({}, 400);
  } catch {
    return reply({}, 400);
  }
}
