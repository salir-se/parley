// Room codes are single-guest invitations. Per-seat random credentials authorize every request.
const validIndex = (x) => Number.isInteger(x) && x >= 0 && x <= 4;
async function api(request, env) {
  const json = (obj, status = 200) =>
    Response.json(obj, { status, headers: { 'Cache-Control': 'no-store' } });
  const fail = (error, status = 400) => json({ error }, status);
  if (
    request.method !== 'POST' ||
    !request.headers.get('content-type')?.startsWith('application/json')
  ) {
    return fail('invalid');
  }
  if (
    request.headers.get('origin') &&
    request.headers.get('origin') !== new URL(request.url).origin
  ) {
    return fail('invalid');
  }
  const x = await request.json().catch(() => null);
  if (!x || typeof x !== 'object') {
    return fail('invalid');
  }
  const db = env.DB;
  const now = Date.now();
  const ttl = 86400000;
  const token = crypto.randomUUID();
  const send = (code, key, seat, s, rev, joined) =>
    json({ code, key, seat, s: visible(s, seat), rev, joined });
  if (x.a === 'create') {
    if (
      !Number.isInteger(x.c) ||
      !deals[x.c] ||
      !limits.includes(x.limit ?? 5) ||
      ![0, 1].includes(x.seat)
    ) {
      return fail('invalid');
    }
    const s = x.edition === 3 ? mission(x.c, x.limit) : initial(x.c, x.limit);
    const code = Array.from(
      crypto.getRandomValues(new Uint8Array(10)),
      (n) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n % 32],
    ).join('');
    if (s.edition) {
      s.matchid = [crypto.randomUUID(), crypto.randomUUID()];
    }
    await db.prepare('DELETE FROM rooms WHERE expires < ?').bind(now).run();
    await db
      .prepare('INSERT INTO rooms VALUES(?,?,?,?,?,?)')
      .bind(code, x.seat ? '' : token, x.seat ? token : null, JSON.stringify(s), 0, now + ttl)
      .run();
    await db
      .prepare(
        'DELETE FROM replay_seats WHERE NOT EXISTS (SELECT 1 FROM rooms WHERE rooms.code=replay_seats.room)',
      )
      .bind()
      .run();
    await registerSeat(db, code, x.seat, x, now);
    return send(code, token, x.seat, s, 0, false);
  }
  if (typeof x.code !== 'string' || !/^[A-Z2-9]{10}$/.test(x.code)) {
    return fail('invalid');
  }
  const row = await db
    .prepare('SELECT * FROM rooms WHERE code=? AND expires>?')
    .bind(x.code, now)
    .first();
  if (!row) {
    return fail('expired', 404);
  }
  const s = JSON.parse(row.board);
  const joined = !!(row.seat0 && row.seat1);
  const rev = row.rev;
  if (x.a === 'join') {
    if (joined) {
      return fail('full', 409);
    }
    const seat = row.seat0 ? 1 : 0;
    const result = await db
      .prepare('UPDATE rooms SET seat' + seat + '=?,rev=rev+1 WHERE code=? AND rev=?')
      .bind(token, x.code, rev)
      .run();
    if (!result.meta.changes) {
      return fail('full', 409);
    }
    await registerSeat(db, x.code, seat, x, now);
    return send(x.code, token, seat, s, rev + 1, true);
  }
  const seat = x.key && x.key === row.seat0 ? 0 : x.key && x.key === row.seat1 ? 1 : -1;
  if (seat < 0) {
    return fail('expired', 403);
  }
  if (x.a === 'sync') {
    return send(x.code, x.key, seat, s, rev, joined);
  }
  if (x.a !== 'move' || (!s.edition && !validIndex(x.i))) {
    return fail('invalid');
  }
  if (
    !joined ||
    rev !== x.rev ||
    (s.edition ? s.over || s.turn !== seat : end(s) || Number(!!s.pending) !== seat)
  ) {
    return fail('stale', 409);
  }
  let next;
  try {
    next = s.edition
      ? moveDeal(s, x.action)
      : play(s, x.i, x.d, roll(), null, x.pack ?? pkg(s), x.pitch);
  } catch {
    return fail('invalid');
  }
  const result = await db
    .prepare('UPDATE rooms SET board=?,rev=rev+1 WHERE code=? AND rev=?')
    .bind(JSON.stringify(next), x.code, rev)
    .run();
  if (!result.meta.changes) {
    return fail('stale', 409);
  }
  await saveRoom(db, x.code, next);
  return send(x.code, x.key, seat, next, rev + 1, true);
}
async function handle(request, env) {
  const response = await route(request, env);
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'same-origin');
  response.headers.set('Content-Security-Policy', "frame-ancestors 'none'");
  if (env.ENVIRONMENT === 'staging') {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return response;
}
// The first language the browser asks for that we have. Crawlers ask for none and get English.
function visitorLanguage(request) {
  const wanted = (request.headers.get('accept-language') || '')
    .toLowerCase()
    .split(',')
    .map((x) => x.trim().slice(0, 2));
  return wanted.find((x) => ['en', 'sv', 'ru'].includes(x)) || 'en';
}
async function route(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  // Bound on Cloudflare only. The standalone server relies on its reverse proxy.
  if (path.startsWith('/api/') && env.API_LIMIT) {
    const { success } = await env.API_LIMIT.limit({
      key: request.headers.get('cf-connecting-ip') || 'unknown',
    });
    if (!success) {
      return Response.json(
        { error: 'busy' },
        { status: 429, headers: { 'Cache-Control': 'no-store', 'Retry-After': '60' } },
      );
    }
  }
  if (path === '/api/library') {
    return libraryAPI(request, env.DB);
  }
  if (path === '/api/results') {
    return resultsAPI(request, env.DB);
  }
  if (path === '/api/ai') {
    return modelMove(request);
  }
  if (path === '/api/room') {
    return api(request, env);
  }
  // One address per page, so links and search results never split between two.
  if (/^\/(en|sv|ru)(\/[a-z0-9\/-]*)?\/$/.test(path)) {
    return new Response(null, {
      status: 301,
      headers: { Location: path.replace(/\/+$/, '') + url.search },
    });
  }
  // Resolve an old shell's asset names too. The UI checks for mismatched releases.
  const asset = path.replace(/^\/v[a-f0-9]{12}\.([a-z]+\.(?:js|css))$/, '/$1');
  const file = files[asset === '/' ? '/' + visitorLanguage(request) : asset];
  if (!Array.isArray(file)) {
    return new Response('Not found', { status: 404 });
  }
  if (file[2]) {
    // Always ask again, but skip the download when nothing changed.
    const headers = { 'Content-Type': file[0], 'Cache-Control': 'no-cache', ETag: file[2] };
    if (asset === '/') {
      headers.Vary = 'Accept-Language';
    }
    if (asset.startsWith('/about/')) {
      headers['X-Robots-Tag'] = 'noindex';
    }
    if ((request.headers.get('if-none-match') || '').includes(file[2].slice(2))) {
      return new Response(null, { status: 304, headers });
    }
    return new Response(file[1].replaceAll('__ORIGIN__', url.origin), { headers });
  }
  return new Response(file[1], {
    headers: { 'Content-Type': file[0], 'Cache-Control': 'no-store' },
  });
}
