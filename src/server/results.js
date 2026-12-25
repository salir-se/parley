// Standings can include a separate, revocable recording of public actions.
function spectate(s) {
  const frame = (f) => ({
    rate: f.rate,
    term: f.term,
    trust: f.trust,
    risk: f.risk,
    crisis: f.crisis,
    seen: f.seen,
    count: f.count,
    over: f.over,
  });
  const log = s.log.map((e) => ({
    i: e.i,
    id: e.id,
    kind: e.kind,
    rx: e.rx,
    event: e.event,
    pressure: !!e.pressure,
    ...(e.luck == null ? {} : { luck: e.luck }),
    before: frame(e.before),
    after: frame(e.after),
  }));
  return {
    edition: 3,
    ...(s.story ? { story: s.story } : {}),
    ...(s.cards ? { cards: s.cards } : {}),
    c: s.c,
    limit: s.limit,
    turn: s.turn,
    log,
    signed: true,
    over: 'signed',
    rate: s.rate,
    term: s.term,
    count: s.count,
  };
}
// Online matches use the original room. Local results are replayed and marked local.
function replaySubmission(x) {
  if (
    !!x.challenge !== (x.mode === 4) ||
    !Number.isInteger(x.c) ||
    !deals[x.c] ||
    (x.challenge ? x.limit !== 4 : !limits.includes(x.limit)) ||
    !Array.isArray(x.moves) ||
    x.moves.length > 2 * x.limit
  ) {
    throw Error();
  }
  let s = x.challenge ? rescueDeal() : mission(x.c, x.limit);
  // A match played before the ten-card stacks is checked with its own rules.
  const size = x.cards ? DECK : 6;
  if (!x.challenge && !x.cards) {
    delete s.cards;
  }
  const rules = storyRules(x.c);
  if (!x.challenge) {
    const valid = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
    if (!valid(x.event?.when, 3, 5) || !rules.events.includes(x.event?.type)) {
      throw Error();
    }
    s.surprise = x.event;
    for (const i of [0, 1]) {
      const p = x.opening[i];
      if (
        !rules.money[i].includes(p.money) ||
        !rules.riskMax[i].includes(p.risk) ||
        !rules.trustMin[i].includes(p.trust) ||
        !valid(p.by, 3, Math.min(x.limit, rules.latest)) ||
        ![0, 1].includes(p.priority)
      ) {
        throw Error();
      }
      for (const g of suits) {
        if (
          !Array.isArray(p.hand[g]) ||
          !Array.isArray(p.draw[g]) ||
          !valid(p.hand[g].length, 3, 5) ||
          p.hand[g]
            .concat(p.draw[g])
            .sort((a, b) => a - b)
            .some((v, n) => v !== g * 10 + n) ||
          p.hand[g].length + p.draw[g].length !== size
        ) {
          throw Error();
        }
      }
      Object.assign(s.secret[i], {
        money: p.money,
        risk: p.risk,
        trust: p.trust,
        by: p.by,
        priority: p.priority,
        hand: p.hand.slice(0, 5),
        draw: p.draw.slice(0, 5),
      });
    }
  }
  for (const a of x.moves.slice(s.log.length)) {
    // The rolls decide the luck cards, so the same match gives the same result.
    const rolls =
      Array.isArray(a.rolls) &&
      a.rolls.length <= 12 &&
      a.rolls.every((v) => typeof v === 'number' && v >= 0 && v < 1)
        ? a.rolls.slice()
        : [];
    s = moveDeal(s, a, () => rolls.shift() ?? 0.99);
  }
  return s;
}
async function resultsAPI(req, db) {
  const reply = (payload, status = 200) =>
    Response.json(payload, { status, headers: { 'Cache-Control': 'no-store' } });
  const uuid = (v) => typeof v === 'string' && /^[a-f0-9-]{36}$/.test(v);
  if (
    req.method !== 'POST' ||
    !req.headers.get('content-type')?.startsWith('application/json') ||
    req.headers.get('origin') !== new URL(req.url).origin
  ) {
    return reply({}, 403);
  }
  try {
    const raw = await req.text();
    if (raw.length > 32000) {
      return reply({}, 413);
    }
    const x = JSON.parse(raw);
    if (x.a === 'watch' && isReplayId(x.id)) {
      const entry = await db
        .prepare(
          'SELECT alias,mode,seat,points,split,badges,public_replay FROM results WHERE id=? AND public_replay IS NOT NULL',
        )
        .bind(x.id)
        .first();
      if (!entry) {
        return reply({}, 404);
      }
      const { public_replay, ...meta } = entry;
      return reply({ record: { ...meta, publicView: true, s: JSON.parse(public_replay) } });
    }
    x.owner = await replayOwner(db, x.owner);
    if (!x.owner) {
      return reply({}, 403);
    }
    if (x.a === 'board') {
      const mode = [0, 1, 2, 3, 4, 5].includes(x.mode) ? x.mode : -1;
      const rows = await db
        .prepare(
          'SELECT CASE WHEN public_replay IS NOT NULL THEN id END AS watchid,alias,scenario,mode,seat,points,split,cards,badges,confirmed,created,CASE WHEN owner=? THEN matchid ELSE NULL END AS mine FROM results WHERE (?=-1 OR mode=?) AND (?=0 OR public_replay IS NOT NULL) ORDER BY points DESC,cards ASC,created ASC LIMIT 50',
        )
        .bind(x.owner, mode, mode, x.watchable ? 1 : 0)
        .all();
      const mine = await db
        .prepare('SELECT matchid FROM results WHERE owner=?')
        .bind(x.owner)
        .all();
      return reply({ rows: rows.results, mine: mine.results.map((v) => v.matchid) });
    }
    if (!uuid(x.matchid)) {
      return reply({}, 400);
    }
    if (x.a === 'hide') {
      await db
        .prepare('UPDATE results SET public_replay=NULL WHERE owner=? AND matchid=?')
        .bind(x.owner, x.matchid)
        .run();
      return reply({ ok: true });
    }
    if (x.a === 'remove') {
      await db
        .prepare('DELETE FROM results WHERE owner=? AND matchid=?')
        .bind(x.owner, x.matchid)
        .run();
      return reply({ ok: true });
    }
    if (
      x.a !== 'post' ||
      typeof x.alias !== 'string' ||
      !/^([\p{L}\p{N} _.-]){2,22}$/u.test(x.alias.trim()) ||
      ![0, 1, 2, 3, 4, 5].includes(x.mode) ||
      ![0, 1].includes(x.seat)
    ) {
      return reply({}, 400);
    }
    let s;
    let confirmed = 0;
    if (x.mode === 1) {
      if (isReplayId(x.archiveId)) {
        const saved = await db
          .prepare(
            'SELECT recording FROM replay_library WHERE owner=? AND gameid=? AND verified=1 AND complete=1',
          )
          .bind(x.owner, x.archiveId)
          .first();
        if (saved) {
          const game = JSON.parse(saved.recording);
          if (
            game.seat !== x.seat ||
            game.mode !== 1 ||
            game.s.matchid?.[game.seat] !== x.matchid
          ) {
            return reply({}, 403);
          }
          s = game.s;
          confirmed = 1;
        }
      }
      if (!s) {
        const row = await db
          .prepare('SELECT * FROM rooms WHERE code=? AND expires>?')
          .bind(x.code, Date.now())
          .first();
        if (!row || !x.key || row['seat' + x.seat] !== x.key) {
          return reply({}, 403);
        }
        s = JSON.parse(row.board);
        confirmed = 1;
        if (x.matchid !== s.matchid?.[x.seat]) {
          return reply({}, 403);
        }
      }
    } else {
      s = replaySubmission(x);
    }
    if (!s.edition || !s.signed) {
      return reply({}, 400);
    }
    const score = scoreDeal(s);
    const stored = await db
      .prepare(
        'INSERT INTO results VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(matchid) DO UPDATE SET alias=excluded.alias,public_replay=excluded.public_replay WHERE results.owner=excluded.owner AND results.scenario=excluded.scenario AND results.mode=excluded.mode AND results.points=excluded.points AND results.split=excluded.split AND results.cards=excluded.cards AND results.badges=excluded.badges',
      )
      .bind(
        crypto.randomUUID(),
        x.owner,
        x.matchid,
        x.alias.trim(),
        s.c,
        x.mode,
        x.seat,
        score.points,
        score.share[0],
        s.count[0] + s.count[1],
        achievements(s),
        Date.now(),
        confirmed,
        x.share === true ? JSON.stringify(spectate(s)) : null,
      )
      .run();
    if (!stored.meta.changes) {
      return reply({}, 409);
    }
    return reply({ ok: true, score: score.points });
  } catch {
    return reply({}, 400);
  }
}
