import { engineScript } from '../scripts/build.ts';
import assert from 'node:assert/strict';
import { openDatabase } from '../src/server/sqlite.ts';
import fs from 'node:fs';
// The game preloads card pictures. Node has no Image, and loading them is checked in the browser.
globalThis.Image = class {};
// Dynamic, so this loads the bundle build.mjs just wrote and works in a fresh clone.
const worker = (await import('../dist/server/index.js')).default;
const env = { DB: openDatabase(':memory:') };
const call = async (body, status = 200) => {
  const r = await worker.fetch(
    new Request('https://localhost/api/room', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
    env,
  );
  assert.equal(r.status, status);
  return r.json();
};
for (let seat = 0; seat <= 1; seat++) {
  const host = await call({ a: 'create', seat, c: 0 });
  const { code } = host;
  const guest = await call({ a: 'join', code });
  assert.equal(guest.seat, 1 - seat);
  assert.notEqual(host.key, guest.key);
  await call({ a: 'join', code }, 409);
  await call({ a: 'sync', code, key: 'x' }, 403);
  const keys = seat ? [guest.key, host.key] : [host.key, guest.key];
  const move = (role, rev, i, fail = 200) =>
    call({ a: 'move', code, key: keys[role], rev, i, d: 5 }, fail);
  await move(1, 1, 1, 409);
  const p = await move(0, 1, 3);
  await move(0, 1, 2, 409);
  assert.equal(p.s.pending.d, 5);
  const q = await move(1, 2, 4);
  const res = await call({ a: 'sync', code, key: keys[0] });
  assert.deepEqual(res.s, q.s);
  assert.equal(q.s.log.length, 1);
}
const source =
  engineScript +
  '\n' +
  ['words'].map((k) => fs.readFileSync('src/web/' + k + '.js', 'utf8')).join('\n');
new Function(
  'assert',
  'localStorage',
  source +
    `
for(lang=0;lang<3;lang++)for(let c=0;c<30;c++){
 for(let x=0;x<5;x++)for(let y=0;y<5;y++){
 let s=initial(c),p=play(s,x,5)
 for(let txt of [say(s,0,x,x===3?5:0),say(p,1,y,p.pending.d),effect(1,y),ability(0,x,5),label(0,x),label(1,y),lens(0,x,c)])assert.ok(txt&&!/undefined|NaN|[|]/.test(txt))
 }
}
let tally=[0,0,0,0]
for(let i=0;i<2000;i++){
 let s=initial(i%3)
 while(!end(s)){
 const {m,d}=sellerAI(s),b=sample(policy(s,m,d),roll()),{p}=pairing(s,m,b,d)
 for(const odds of [p,policy(s,m,d),forecast(s,m,d)]){
 assert.equal(odds.reduce((a,b)=>a+b),100)
 assert.ok(odds.every(v=>Number.isInteger(v)&&v>=0))
 }
 if(b!==4)assert.equal(p[0],0)
 const next=play(play(s,m,d,0,null,0,infer(s)),b)
 assert.deepEqual(rewind(next,s.log.length),s)
 s=next
 }
 tally[end(s)]++
}
console.log('2000 games (signed, exit, timeout)',tally.slice(1))
`,
)(assert, {
  getItem() {
    return '0';
  },
});
console.log('Passed both host roles, stale and invalid moves, all pairings and locales');
new Function(
  'assert',
  'localStorage',
  source +
    `
for(let c=0;c<30;c++){
 for(let z=0;z<80;z++)assert.notEqual(randomCase(c),c)
 for(let limit of limits){
  let s=initial(c,limit)
  for(let i=0;i<limit;i++){
   assert(!end(s))
   s=play(play(s,0,0,0,null,0,0),0,0,50,2)
  }
  assert.equal(end(s),3)
 }
 for(let pack=0;pack<10;pack++)for(let d of [5,10,15]){
  let s=initial(c),pending=play(s,3,d,0,null,pack)
  assert.equal(pkg(pending),pack)
  const x=play(pending,4,0,50)
  assert.equal(pkg(x),pack);assert.equal(discount(x),d)
  assert.deepEqual(rewind(x,0),s)
 }
}
`.replace("Number(localStorage.getItem('parley-language'))", '0'),
)(assert, {
  getItem() {
    return '0';
  },
});
console.log('Passed random selection, 120 deadline cases and 900 offer configurations');
new Function(
  'assert',
  engineScript +
    `
for(let answer=0;answer<4;answer++){
 const s={...initial(1),meeting:3,log:[{m:0,b:0,d:0,o:1,hints:[Math.floor(answer/2)]},{m:2,b:2,d:0,o:1,hints:[2+answer%2]}]}
 const odds=[]
 for(let pitch=0;pitch<4;pitch++){
  const p=play(s,1,0,50,null,0,pitch)
  assert.equal(p.pending.answer,answer)
  odds.push(pairing(p,1,4,0).p[0])
  assert.equal(play(p,4,0,20).log.at(-1).pitch,pitch)
 }
 assert.equal(odds.indexOf(Math.max(...odds)),answer)
}
`,
)(assert);
const h = await call({ a: 'create', seat: 0, c: 29, limit: 20 });
const code = h.code;
const g = await call({ a: 'join', code });
let s = h.s;
let rev = 1;
for (let round = 1; round <= h.s.meeting; round++) {
  const msg = { a: 'move', code, key: h.key, rev, i: round === 1 ? 3 : 2, d: 10, pack: 4 };
  if (round === h.s.meeting) {
    await call(msg, 400);
    msg.pitch = 0;
  }
  const v = await call(msg);
  rev = v.rev;
  const res = await call({ a: 'move', code, key: g.key, rev, i: 0 });
  s = res.s;
  rev = res.rev;
}
assert.equal(s.log.at(-1).pitch, 0);
assert.equal(s.log.at(-1).pack, 4);
assert.equal(s.log.flatMap((x) => x.hints).length, 2);
assert.deepEqual((await call({ a: 'sync', code, key: h.key })).s, s);
console.log('Passed decision tests and synchronized a long room through the pivotal meeting');

// Mandates. No model requests or paid keys are used in these checks.
const mandateSource =
  engineScript +
  '\n' +
  ['dialogue', 'cardwords'].map((k) => fs.readFileSync('src/web/' + k + '.js', 'utf8')).join('\n');
new Function(
  'assert',
  'localStorage',
  source +
    '\n' +
    mandateSource +
    `
let seed=7899
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(lang=0;lang<3;lang++)for(let c=0;c<30;c++){
 const s=mission(c,10,rand)
 for(const i of [0,1])for(let j of suits)for(let v=0;v<DECK;v++){
  const id=10*j+v
  const replies=[0,1,2].map(rx=>reactionLine({i,id,kind:j,after:{rate:90}},rx,s))
  assert.equal(new Set(replies).size,3)
  for(const value of [...replies,spokenCard(s,i,id,90,1,true)])assert.ok(value&&!/undefined|NaN|@target|@proof|@value|[|#]/.test(value),value)
  for(const x of [lineDeal(s,i,id,90,1),nameDeal(i,id),reactionLine({i,id,kind:j},v%3)])assert.ok(x&&!/undefined|NaN|[|]/.test(x),[lang,i,j,v,x])
 }
}
let totals={}
for(let k=0;k<1200;k++){
 let s=mission(k%30,limits[k%4],rand)
 for(let i of [0,1]){
  const own=s.secret[i]
  for(let j of suits)assert(own.hand[j].length>=3&&own.hand[j].length<=5)
  const red=visible(s,i)
  assert.equal(red.secret[1-i],null);assert.equal(red.surprise,null)
  assert.deepEqual(red.secret[i].facts,[null,null,null,null])
 }
 assert.throws(()=>moveDeal(s,{id:70}))
 while(!s.over){
  const i=s.turn,move=aiMove(s,rand),pre=JSON.stringify(s)
  if(k<20){
   const grow=()=>{const job=planTree(visible(s,i),i,{id:move.id,rx:move.rx,rate:move.rate??90,term:move.term??0},12);let x;while(!(x=job.next()).done);return x.value}
   const tree=grow();assert.deepEqual(tree,grow())
   const walk=(nodes,depth)=>{for(const n of nodes){assert(n.v>=0&&n.v<=100,'score '+n.v);assert.equal(n.lights.length,4);if(depth%2)assert(n.share>0&&n.share<=1);walk(n.kids,depth+1)}}
   walk(tree,0);assert.deepEqual(tree.map(n=>n.k),planPiles(visible(s,i),i))
  }
  const next=moveDeal(s,move,rand)
  assert.equal(JSON.stringify(s),pre)
  if(move.id<50){
   const j=which(move.id)
   assert(!next.secret[i].hand[j].includes(move.id))
   assert(next.secret[i].hand[j].length===s.secret[i].hand[j].length)
   for(let z of suits)if(z!==j)assert.deepEqual(next.secret[i].hand[z],s.secret[i].hand[z])
  }
  s=next
  assert(s.log.length<=s.limit*2)
 }
 const score=scoreDeal(s)
 if(k<12){for(let h=0;h<s.log.length;h++){const ret=practiceAt(s,h);assert.deepEqual(ret.log,s.log.slice(0,h))}}
 assert(score.points>=0&&score.points<=100)
 if(s.signed){assert.equal(score.share[0]+score.share[1],100);assert.equal(gates(s).length,0)}
 else assert.equal(score.points,0)
 totals[s.over]=(totals[s.over]||0)+1
}
console.log('1200 Mandates simulations',totals)
let s=mission(2,5,rand,true);s.surprise=null
const go=(j,rx)=>{s=moveDeal(s,{id:s.secret[s.turn].hand[j][0],rx,term:0,rate:90},rand)}
go(0,-1);assert(s.secret[0].bonus.length===1)
go(1,1);go(2,1);go(3,1);go(4,1)
assert(!gates(s).length);s=moveDeal(s,{id:70});assert(s.signed)
s=mission(4,5,rand,true);s.surprise=null;s.risk[0]=80;s.crisis[0]=true
go(0,-1);assert.equal(s.over,'risk')
s=mission(4,5,rand,true);s.surprise=null;go(0,-1)
s.risk[1]=s.secret[1].risk+5;s.crisis[1]=true;go(2,2);assert(!s.over&&!s.crisis[1])
s=mission(1,5,rand,true);s.surprise=null;s.trust[1]=s.secret[1].trust;go(4,-1);assert.equal(s.over,'trust')
s=mission(2,5,rand,true);s.surprise=null;for(let j=0;j<10;j++)go(1,j?1:-1);assert.equal(s.over,'time')
`,
)(assert, {
  getItem() {
    return '0';
  },
});
const room = await call({ a: 'create', edition: 3, c: 5, seat: 0, limit: 10 });
const other = await call({ a: 'join', code: room.code });
assert(!room.s.secret[1] && !other.s.secret[0]);
assert.equal(room.s.openingHands, null);
assert.equal(other.s.rollTape, null);
const sent = { a: 'move', rev: 1, code: room.code, key: room.key };
await call({ ...sent, action: { id: 70 } }, 400);
// Cards 7 and 8 find extra clues or give one away, so use a plain question here.
const moved = await call({
  ...sent,
  action: { id: room.s.secret[0].hand[0].find((id) => ![7, 8].includes(id)), rx: -1 },
});
const sync = await call({ a: 'sync', code: room.code, key: other.key });
assert(!sync.s.secret[0] && !moved.s.secret[1]);
assert.deepEqual(sync.s.log, moved.s.log);
assert.equal(sync.s.secret[1].intel.length, 0);
assert.equal(moved.s.secret[0].intel.length, 1);
await call({ ...sent, action: { id: 0, rx: 0 } }, 409);
const match = crypto.randomUUID();
const model = (payload, cookie = '') =>
  worker.fetch(
    new Request('https://localhost/api/ai', {
      method: 'POST',
      headers: { origin: 'https://localhost', cookie, 'content-type': 'application/json' },
      body: JSON.stringify({ match, ...payload }),
    }),
    env,
  );
const fake = 'sk-' + 'test'.repeat(10);
const resp = await model({ a: 'open', token: fake });
assert.equal(resp.status, 200);
const grant = (await resp.json()).grant;
const cookie = resp.headers.get('set-cookie').split(';')[0];
assert(!JSON.stringify(grant).includes(fake) && !cookie.includes(fake));
const action = { a: 'move', grant, ids: [0, 1, 2], info: [0, 0], c: 0 };
assert.equal((await model(action)).status, 401);
const oldFetch = globalThis.fetch;
try {
  globalThis.fetch = async (url, options) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    assert.equal(options.headers.Authorization, 'Bearer ' + fake);
    assert(!options.body.includes(fake));
    return Response.json({
      output: [
        {
          content: [
            { type: 'output_text', text: JSON.stringify({ id: 1, rx: -1, rate: 90, term: 1 }) },
          ],
        },
      ],
    });
  };
  assert.equal((await (await model(action, cookie)).json()).id, 1);
  // OpenRouter: only free models, and every reply is checked however the model words it.
  const routerKey = 'sk-or-v1-' + 'a1'.repeat(32);
  const opened = await model({ a: 'open', token: routerKey });
  const routerMove = { ...action, grant: (await opened.json()).grant };
  const routerCookie = opened.headers.get('set-cookie').split(';')[0];
  let answer;
  globalThis.fetch = async (url, options) => {
    assert.equal(url, 'https://openrouter.ai/api/v1/chat/completions');
    assert.equal(options.headers.Authorization, 'Bearer ' + routerKey);
    const sent = JSON.parse(options.body);
    assert(
      sent.models.length &&
        sent.models.every((m) => m.endsWith(':free') || m === 'openrouter/free'),
    );
    assert(!options.body.includes(routerKey));
    return typeof answer === 'number'
      ? new Response('', { status: answer })
      : Response.json({ choices: [{ message: { content: answer } }] });
  };
  for (const [reply, status] of [
    ['{"id":2,"rx":-1,"rate":95,"term":0}', 200],
    ['Sure! ```json\n{"id":2,"rx":-1,"rate":95,"term":0}\n```', 200],
    ['{"id":44,"rx":-1,"rate":95,"term":0}', 502],
    ['I would rather not.', 502],
    [429, 429],
    [401, 401],
    [500, 502],
  ]) {
    answer = reply;
    const res = await model(routerMove, routerCookie);
    assert.equal(res.status, status, String(reply));
    if (status === 200) {
      assert.equal((await res.json()).id, 2);
    }
  }
} finally {
  globalThis.fetch = oldFetch;
}
console.log(
  'Passed all languages, legal signatures, crises, expiry, two-seat redaction and simulated Responses calls.',
);
new Function(
  'assert',
  engineScript +
    `
let a=rescueDeal()
assert.equal(a.secret[0].risk,62);assert.equal(a.risk[0],76)
assert.equal(moveDeal(a,{rx:1,id:50}).over,'risk')
a=moveDeal(a,{rx:2,id:50})
assert.equal(a.risk[0],54)
a=moveDeal(a,aiMove(a))
assert.equal(a.rate,90)
a=moveDeal(a,{rx:1,id:a.secret[0].hand[4][0]})
a=moveDeal(a,aiMove(a))
assert(a.signed)
assert.deepEqual(practiceAt(a,4).secret,rescueDeal().secret)
console.log('Verified Luma rescue, loss and re-entry.')
`,
)(assert);

// In-memory leaderboard. No test players or scores are added to the hosted site.
const ticketA = crypto.randomUUID();
const ticketB = crypto.randomUUID();
const resultTest = async (data, status = 200, owner = ticketA) => {
  const resp = await worker.fetch(
    new Request('https://localhost/api/results', {
      method: 'POST',
      headers: { origin: 'https://localhost', 'content-type': 'application/json' },
      body: JSON.stringify({ owner, ...data }),
    }),
    env,
  );
  assert.equal(resp.status, status);
  return resp.json();
};
const runs = new Function(
  engineScript +
    `
 const all=[]
 for(let k=0;k<60;k++){
  let s=k===0?rescueDeal():mission(k%30,10)
  if(!k)s=moveDeal(s,{id:50,rx:2})
  while(!s.over)s=moveDeal(s,aiMove(s))
  if(s.signed)all.push({s,score:scoreDeal(s).points})
 }
 return all
`,
)();
assert(runs.length > 10);
const createScore = ({ s }) => ({
  a: 'post',
  alias: 'Лиса 8',
  c: s.c,
  limit: s.limit,
  mode: s.challenge ? 4 : 2,
  seat: 0,
  matchid: crypto.randomUUID(),
  challenge: !!s.challenge,
  cards: s.cards,
  opening: s.openingHands,
  event: s.surprise,
  moves: s.log.map((e, k) => ({
    id: e.id,
    rx: e.rx,
    rate: e.after.rate,
    term: e.after.term,
    rolls: s.rollTape?.[k],
  })),
});
for (const data of runs) {
  const request = createScore(data);
  const resp = await resultTest({ ...request, points: 999 });
  assert.equal(resp.score, data.score);
}
const posting = createScore(runs[0]);
await resultTest(posting);
await resultTest(posting);
await resultTest({ ...posting, alias: '<script>' }, 400);
await resultTest({ ...posting, mode: 1, code: 'INVALID' }, 403);
const aRanks = await resultTest({ a: 'board' });
assert.equal(aRanks.mine.length, runs.length + 1);
assert(aRanks.rows.every((x, k) => k === 0 || x.points <= aRanks.rows[k - 1].points));
const publicRanks = await resultTest({ a: 'board', mode: 4 }, 200, ticketB);
assert(
  publicRanks.rows.every(
    (x) => x.mode === 4 && !x.mine && !x.owner && !x.matchid && !x.opening && !x.secret,
  ),
);
await resultTest({ a: 'remove', matchid: posting.matchid }, 200, ticketB);
assert.equal((await resultTest({ a: 'board' })).mine.length, runs.length + 1);
await resultTest({ a: 'remove', matchid: posting.matchid });
assert.equal((await resultTest({ a: 'board' })).mine.length, runs.length);
console.log(
  'Passed score verification, sorting, filters, duplicate prevention, privacy and withdrawal tests.',
);
let verified = false;
for (let attempt = 0; attempt < 15 && !verified; attempt++) {
  const archId = crypto.randomUUID();
  const host = await call({
    a: 'create',
    edition: 3,
    c: 3,
    limit: 10,
    seat: 0,
    archiveId: archId,
    device: ticketA,
  });
  const guest = await call({ a: 'join', code: host.code });
  const seats = [host, guest];
  const moves = [2, 3, 4];
  let rev = guest.rev;
  let last;
  for (const [k, kind] of moves.entries()) {
    const seat = seats[k % 2];
    const id = seat.s.secret[k % 2].hand[kind][0];
    last = await call({
      a: 'move',
      code: host.code,
      key: seat.key,
      rev,
      action: { rx: k ? 1 : -1, id, term: 0, rate: 90 },
    });
    rev = last.rev;
  }
  if (!last.s.canAccept) {
    continue;
  }
  const signed = await call({
    a: 'move',
    code: host.code,
    key: guest.key,
    rev,
    action: { id: 70 },
  });
  // Neither seat may learn the ID that claims the other's leaderboard entry, even after signing.
  const hostView = await call({ a: 'sync', code: host.code, key: host.key });
  for (const [view, seat] of [
    [host, 0],
    [guest, 1],
    [last, 0],
    [signed, 1],
    [hostView, 0],
  ]) {
    assert.match(view.s.matchid[seat], /^[a-f0-9-]{36}$/);
    assert.equal(view.s.matchid[1 - seat], null);
  }
  const ticket = {
    a: 'post',
    alias: 'Practice seat',
    mode: 1,
    seat: 1,
    code: host.code,
    key: guest.key,
    matchid: signed.s.matchid[1],
  };
  await resultTest({ ...ticket, key: host.key }, 403);
  await resultTest(ticket);
  const board = await resultTest({ a: 'board', mode: 1 });
  assert.equal(board.rows[0].confirmed, 1);
  assert.equal(board.rows[0].scenario, 3);
  await env.DB.prepare('DELETE FROM rooms WHERE code=?').bind(host.code).run();
  const expired = {
    a: 'post',
    alias: 'Previous game',
    mode: 1,
    seat: 0,
    archiveId: archId,
    matchid: hostView.s.matchid[0],
    share: true,
  };
  await resultTest(expired);
  const old = (await resultTest({ a: 'board', mode: 1 })).rows.find(
    (v) => v.mine === expired.matchid,
  );
  assert(old.confirmed && old.watchid);
  await resultTest({ a: 'hide', matchid: expired.matchid });
  verified = true;
}
assert(verified);
console.log('Verified online result from completed room and rejected incorrect seat.');

// Server library. Two independent profiles and a short-lived link between devices.
const archiveTest = async (data, status = 200, owner = ticketA) => {
  const resp = await worker.fetch(
    new Request('https://localhost/api/library', {
      method: 'POST',
      headers: { origin: 'https://localhost', 'content-type': 'application/json' },
      body: JSON.stringify({ owner, ...data }),
    }),
    env,
  );
  assert.equal(resp.status, status, JSON.stringify([data.a, resp.status, status]));
  return resp.json();
};
const saveFixture = (s, mode = 0) => ({
  s,
  id: crypto.randomUUID(),
  date: Date.now(),
  mode,
  seat: 0,
  rolls: [1, 2],
  aiRolls: [3, 4],
  key: 'never record',
  token: 'not saved',
});
const baselineSize = (await archiveTest({ a: 'list' })).items.length;
const privateGame = saveFixture(runs[0].s, 2);
const gameid = privateGame.id;
await archiveTest({ a: 'save', record: privateGame });
await archiveTest({ a: 'read', id: gameid }, 404, ticketB);
const timeout = (await archiveTest({ a: 'code' })).pin;
await env.DB.prepare('UPDATE replay_codes SET expires=? WHERE pin=?').bind(1, timeout).run();
await archiveTest({ a: 'link', pin: timeout }, 410, ticketB);
const pair = (await archiveTest({ a: 'code' })).pin;
const linked = (await archiveTest({ a: 'link', pin: pair }, 200, ticketB)).credential;
await archiveTest({ a: 'link', pin: pair }, 410, ticketB);
const restored = (await archiveTest({ a: 'read', id: gameid }, 200, linked)).record;
assert(!restored.token && !restored.key && !restored.verified);
assert.deepEqual(restored.s, privateGame.s);
const lostGame = new Function(engineScript + ';return moveDeal(rescueDeal(),{id:50,rx:1})')();
assert.equal(lostGame.over, 'risk');
const lostRecord = saveFixture(lostGame);
await archiveTest({ a: 'save', record: lostRecord }, 200, linked);
const oldGame = new Function(engineScript + ';return play(play(initial(5),1,0),2)')();
const classic = saveFixture(oldGame);
await archiveTest({ a: 'save', record: classic });
assert.deepEqual((await archiveTest({ a: 'read', id: classic.id }, 200, linked)).record.s, oldGame);
const short = structuredClone(privateGame);
short.s.log.pop();
short.s.over = '';
await archiveTest({ a: 'save', record: short });
assert.deepEqual((await archiveTest({ a: 'read', id: gameid })).record.s, privateGame.s);
const again = await archiveTest({ a: 'list' });
assert.equal(again.items.length, baselineSize + 3);
assert(again.items.some((x) => x.result === 'risk'));
const linkedBoard = await resultTest({ a: 'board' }, 200, linked);
assert(linkedBoard.mine.length > 0);
await archiveTest({ a: 'revoke' });
await archiveTest({ a: 'list' }, 403, linked);
for (let k = 0; k < 52; k++) {
  await archiveTest({ a: 'save', record: { ...classic, id: crypto.randomUUID() } });
}
const page1 = await archiveTest({ a: 'list' });
const cursor = page1.items.at(-1);
const page2 = await archiveTest({ a: 'list', before: cursor.date, id: cursor.id });
assert(page1.more && !page2.more);
assert.equal(new Set([...page1.items, ...page2.items].map((r) => r.id)).size, baselineSize + 55);
console.log(
  'Verified private Mandates and Classic archive, losses, stale-write protection, paging, one-use links and revocation.',
);
const unpublished = createScore(runs[0]);
await resultTest(unpublished);
const findPublic = async () =>
  (await resultTest({ a: 'board', mode: unpublished.mode })).rows.find(
    (row) => row.mine === unpublished.matchid,
  );
assert(!(await findPublic()).watchid);
await resultTest({ ...unpublished, share: true });
const publicId = (await findPublic()).watchid;
assert(publicId);
const view = (await resultTest({ a: 'watch', id: publicId }, 200, ticketB)).record;
assert.equal(view.publicView, true);
assert.equal(view.s.log.length, runs[0].s.log.length);
assert.deepEqual(
  view.s.log.map((e) => e.id),
  runs[0].s.log.map((e) => e.id),
);
assert.deepEqual(
  view.s.log.map((e) => e.after),
  runs[0].s.log.map((e) => e.after),
);
assert(
  !/secret|openingHands|rollTape|surprise|owner|matchid|device|token|key|reveals|intel/.test(
    JSON.stringify(view),
  ),
);
await resultTest({ a: 'hide', matchid: unpublished.matchid }, 200, ticketB);
assert((await findPublic()).watchid);
await resultTest({ a: 'hide', matchid: unpublished.matchid });
await resultTest({ a: 'watch', id: publicId }, 404, ticketB);
assert(!(await findPublic()).watchid);
assert.equal((await resultTest({ a: 'board', watchable: true })).rows.length, 0);
console.log(
  'Verified public replay opt-in, exact moves, privacy, filtering, and withdrawal independent of score.',
);
const seatGames = [crypto.randomUUID(), crypto.randomUUID()];
const first = await call({
  a: 'create',
  edition: 3,
  limit: 10,
  c: 4,
  seat: 0,
  device: ticketA,
  archiveId: seatGames[0],
});
const guest2 = await call({
  a: 'join',
  code: first.code,
  device: ticketB,
  archiveId: seatGames[1],
});
const serverTurn = await call({
  a: 'move',
  code: first.code,
  key: first.key,
  rev: guest2.rev,
  action: { rx: -1, id: first.s.secret[0].hand[0][0] },
});
assert(!serverTurn.s.secret[1]);
const beforeEnd = (await archiveTest({ a: 'read', id: seatGames[1] }, 200, ticketB)).record;
assert(!beforeEnd.s.secret[0] && !beforeEnd.s.openingHands);
assert.equal(beforeEnd.s.log.length, 1);
await call({
  a: 'move',
  code: first.code,
  key: guest2.key,
  rev: serverTurn.rev,
  action: { rx: -1, id: 80 },
});
await env.DB.prepare('DELETE FROM rooms WHERE code=?').bind(first.code).run();
for (let i = 0; i < 2; i++) {
  const stored = (await archiveTest({ a: 'read', id: seatGames[i] }, 200, i ? ticketB : ticketA))
    .record;
  assert(stored.verified && stored.s.over === 'walk' && stored.s.log.length === 2);
}
console.log('Verified server-side storage of both seats beyond room expiry.');

// Exercise the actual #cards dispatch, including redacted replay records.
const academyUI =
  ['rules', 'guide'].map((k) => fs.readFileSync('src/web/' + k + '.js', 'utf8')).join('\n') +
  '\n' +
  fs
    .readFileSync('src/web/ui.js', 'utf8')
    .split(/^ {2}save\(\);\n {2}draw\(\);\n {2}poll\(\);\n {2}syncOld\(\);$/m)[0];
const storageStub = { getItem: () => null, setItem() {} };
const stubNodes = new Map();
const docStub = {
  documentElement: {},
  addEventListener() {},
  querySelectorAll: () => [],
  querySelector(q) {
    if (!stubNodes.has(q)) {
      stubNodes.set(q, { addEventListener() {}, classList: { remove() {} }, showModal() {} });
    }
    return stubNodes.get(q);
  },
};
new Function(
  'assert',
  'localStorage',
  'sessionStorage',
  'document',
  'window',
  'location',
  source +
    '\n' +
    mandateSource +
    '\n' +
    academyUI +
    `
for(lang=0;lang<3;lang++){
 menu=true;academy=false;hasMatch=false
 draw()
 for(const act of ['quick','setup','leader','guide','archive']){
  assert.ok((app.innerHTML+$('.tools').innerHTML).includes('data-act="'+act+'"'))
 }
 assert.ok(!app.innerHTML.includes('data-act="resumeGame"'))
 const beforeLesson=structuredClone(game)
 handle('guide')
 for(const index of [0,2,1]){
  handle('lessonPrice',index)
  assert.equal(modal.innerHTML.includes('gGood'),index===1)
 }
 handle('lessonPage',1)
 for(const i of [0,1]){
  handle('lessonSeat',i)
  for(let n=0;n<9;n++){
   handle('lessonSpot',n)
   assert.ok(modal.innerHTML.includes((n+1)+' / 9'))
   assert.ok(modal.innerHTML.includes(money(i?45600:42240)))
   assert.equal(modal.innerHTML.split('data-act="lessonSpot"').length-1,11)
   assert.ok(modal.innerHTML.includes(suit(i,0)))
   assert.doesNotMatch(modal.innerHTML,/NaN|undefined/)
  }
 }
 handle('lessonPage',2)
 for(let r=0;r<3;r++)for(let k=0;k<3;k++){
  assert.ok(modal.innerHTML.includes('disabled'))
  handle('lessonReply',r)
  handle('lessonCard',k)
  assert.ok(!modal.innerHTML.includes('disabled'))
  handle('lessonPlay')
  const expected=intentEffect({seen:[false,false,false,true,false],log:[{kind:3}],term:0},0,[0,20,40][k],r)
  assert.ok(modal.innerHTML.includes(plus(expected.trust)+' &nbsp;'))
  assert.ok(modal.innerHTML.includes('lessonAgain'))
  assert.doesNotMatch(modal.innerHTML,/NaN|undefined/)
  handle('lessonAgain')
 }
 handle('lessonPage',3)
 assert.ok(!/score (good|fair|poor)/.test(modal.innerHTML))
 for(const n of [0,1,2,3,4]){handle('lessonPlan',n);assert.equal(modal.innerHTML.split('class="score ').length-1,5);assert.ok(/score good/.test(modal.innerHTML)&&/score poor/.test(modal.innerHTML)&&modal.innerHTML.includes('gBoardStep deal'))}
 handle('lessonPage',4)
 const lastPage=modal.innerHTML
 assert.ok(lastPage.includes(nameDeal(1,70))&&lastPage.includes('data-act="quick"'))
 handle('lessonBook')
 assert.ok(modal.innerHTML.includes(fullRules[lang]))
 handle('lessonReturn')
 assert.equal(modal.innerHTML,lastPage)
 assert.deepEqual(game,beforeLesson)

 handle('setup')
 assert.equal(tabMode,2)
 assert.equal(tabSeat,0)
 assert.equal(modern,true)
 game.mode=2
 for(const c of deals.keys()){
  const fresh=mission(c)
  game.s=fresh
  for(const i of [0,1]){
   game.seat=i
   const round=i?moveDeal(fresh,{id:fresh.secret[0].hand[0][0],rx:-1}):fresh
   const clean=visible(round,i)
   const intro=beforeTurn(clean)
   assert.ok(intro.includes('data-act="takeSeat"')&&intro.includes(scenarios(c)))
   assert.ok(intro.includes(money(prices[c]))&&intro.indexOf(openingWords(c)) < intro.indexOf(openLine(c)))
   assert.doesNotMatch(intro,/NaN|undefined/)
   historyDeal({...clean,rate:85})
   const storyHtml=modal.innerHTML
   assert.ok(storyHtml.includes(openingScene(c,cap(fresh))))
   if(i)assert.ok(storyHtml.indexOf(openLine(c))<storyHtml.indexOf(message(clean,clean.log[0])))
   if(c===25&&i){
    const isolated=structuredClone(clean)
    answer=-1;group=0;choiceId=-1
    const blocked=turnChoices(clean,i)
    assert.ok(blocked.includes('data-act="needReply"')&&!blocked.includes('data-act="commit"'))
    assert.ok(blocked.includes('data-act="testMove"'))
    const words=lineDeal(clean,1,0,100,0)
    assert.ok(words.includes('14')&&/hours|timmar|часов/.test(words))
    answer=2
    assert.ok(turnChoices(clean,i).includes('data-act="commit"'))
    planning=null
    const view=mapDeal(clean,i)
    assert.ok(view.includes('data-act="forecastHelp"')&&view.includes('treeStage')&&view.includes('disabled'))
    planning.guess=2;planning.tree=[2,0].map((k,n)=>({k,id:10*k,v:70+n*20,lights:[1,0,1,2],kids:[{k:0,id:0,share:1,v:60,lights:[1,1,1,1],kids:[]}]}))
    followBest(planning)
    assert.deepEqual(planning.path,[1,0])
    planning.path=[0];planning.focus=0;followBest(planning)
    const scored=mapDeal(clean,i)
    assert.ok(scored.includes('70')&&scored.includes('90')&&scored.includes('data-act="bestLine"'))
    explainMap()
    assert.ok(modal.innerHTML.includes('class="lamps"'))
    assert.deepEqual(clean,isolated)
    planning=null
   }
   const startScene=disposition(clean,i)
   assert.ok(startScene.includes(openLine(c)))
   assert.ok(startScene.includes(roleName(0))&&startScene.includes(roleName(1)))
   const hidden=structuredClone(round)
   hidden.secret[1-i].money=12345
   hidden.secret[1-i].risk=12345
   assert.equal(disposition(hidden,i),startScene)
   assert.equal(beforeTurn(hidden),intro)
   historyDeal(hidden)
   assert.equal(modal.innerHTML,storyHtml)
   for(group=0;group<5;group++){
    answer=i?1:-1;choiceId=-1
    const base=turnChoices(clean,i),hand=clean.secret[i].hand[group]
    assert.equal(base.split('data-act="intent"').length-1,hand.length)
    assert.ok(hand.includes(choiceId))
    assert.ok(base.includes('class="impacts"'))
    assert.equal(base.includes('class="bidFields"'),group===3)
    assert.doesNotMatch(base,/NaN|undefined/)
   }
   clean.secret[i].bonus=[50,51]
   group=5
   assert.equal(turnChoices(clean,i).split('data-act="intent"').length-1,2)
  }
 }
 menu=false;academy=false;hasMatch=true
 game.showBrief=true
 for(const mode of [0,1,2,3]){
  game.mode=mode;game.joined=true
  for(const first of [initial(0),mission(0)]){
   game.s=first
   draw()
   assert.ok(app.innerHTML.includes('data-act="takeSeat"'))
   assert.ok(!app.innerHTML.includes('data-act="commit"'))
   assert.equal(first.log.length,0)
  }
 }
 game.showBrief=false
 game.mode=0;game.seat=0;academy=true
 menu=false;hasMatch=true
 const classic=initial(1),mandates=mission(1)
 game.s=classic
 academy=false;handle('help')
 assert.ok(modal.innerHTML.includes('lessonClassic'))
 game.s=mandates;handle('help');handle('lessonPage',4)
 assert.ok(modal.innerHTML.includes('data-act="dismiss"')&&!modal.innerHTML.includes('data-act="setup"'))
 academy=true;game.s=classic
 draw()
 const html=app.innerHTML
 assert.equal(html.split('data-act="learnS"').length-1,5)
 assert.equal(html.split('data-act="learnB"').length-1,5)
 assert.equal(html.split('data-act="pair"').length-1,25)
 game.s=mandates
 draw()
 assert.ok(html===app.innerHTML)
 const snapshot=structuredClone(game)
 for(const i of [0,1])for(let j=0;j<=5;j++){
  handle('variants',10*i+j)
  assert.equal(modal.innerHTML.split('<article class="card actionFace').length-1,j===5?6:10)
  assert.doesNotMatch(modal.innerHTML,/NaN|undefined/)
 }
 for(const m of all)for(const b of all){
  studyM=m;studyB=b
  handle('practice')
  assert.match(modal.innerHTML,/<article>/)
  assert.doesNotMatch(modal.innerHTML,/NaN|undefined/)
 }
 assert.deepEqual(game,snapshot)
 studyM=studyB=0
 playback={record:{publicView:true,s:{edition:3,c:1,log:[]}}}
 draw()
 assert.ok(html===app.innerHTML)
 playback=null
}
})();`,
)(assert, storageStub, storageStub, docStub, docStub, { hash: '#cards' });
console.log(
  'Verified identical illustrated Academy for Classic, Mandates and replay, 64 lessons and all pair trials in three languages.',
);
console.log(
  'Verified the price puzzle, nine board regions for both seats, nine practice pairs, game isolation and Classic help in all three languages.',
);
console.log(
  'Verified start menu, both human seats and all hand categories across 30 scenarios and three languages.',
);
const shell = await worker.fetch(new Request('https://localhost/'), env);
assert.equal(shell.headers.get('cache-control'), 'no-cache');
// A reload downloads nothing when the page is unchanged, and the bare address speaks the visitor's language.
assert.equal(
  (
    await worker.fetch(
      new Request('https://localhost/en', {
        headers: { 'if-none-match': shell.headers.get('etag') },
      }),
      env,
    )
  ).status,
  304,
);
for (const [asked, lang] of [
  ['sv-SE,sv;q=0.9,en;q=0.8', 'sv'],
  ['de-DE,ru;q=0.5', 'ru'],
  ['de', 'en'],
  ['', 'en'],
]) {
  assert.ok(
    (
      await (
        await worker.fetch(
          new Request('https://localhost/', { headers: { 'accept-language': asked } }),
          env,
        )
      ).text()
    ).includes('<html lang="' + lang + '"'),
    asked,
  );
}
const page = await shell.text();
const revision = page.match(/data-build="(v[a-f0-9]{12})"/)[1];
assert.ok(page.includes('class="brand" href="./" data-act="home"'));
// Everything a page needs to run comes in one response, so a release can never mix versions.
const assets = Array.from(page.matchAll(/data-from="([a-z]+\.(?:js|css))"/g), (m) => m[1]);
assert.equal(assets.length, 10);
assert.ok(!/<script src=|<link rel="stylesheet"/.test(page));
for (const name of assets) {
  for (const path of [name, revision + '.' + name, 'v000000000000.' + name]) {
    const asset = await worker.fetch(new Request('https://localhost/' + path), env);
    assert.equal(asset.status, 200);
    assert.equal(asset.headers.get('cache-control'), 'no-store');
    const body = await asset.text();
    assert.ok(page.includes(body.replaceAll('</script', '<\\/script')));
  }
}
const legacy = await worker.fetch(new Request('https://localhost/ui.js?v=7'), env);
const guard = (await legacy.text()).split('const paths = ')[0] + '})();';
const check = new Function(
  'document',
  'location',
  'getComputedStyle',
  'setTimeout',
  'history',
  guard,
);
const mixed = { currentScript: true, documentElement: { dataset: {} } };
const current = { currentScript: true, documentElement: { dataset: { build: revision } } };
for (const path of ['#cards', '#play', '#scores']) {
  let href = 'https://localhost/?state=x' + path;
  const delays = [];
  let cleaned = '';
  const open = (page, style) => {
    let next;
    check(
      page,
      { href, replace: (u) => (next = u) },
      () => ({ getPropertyValue: () => style }),
      (run, ms) => {
        delays.push(ms);
        run();
      },
      { replaceState: (a, b, u) => (cleaned = u) },
    );
    if (next) {
      href = next;
    }
    return !!next;
  };
  while (open(mixed, '') && delays.length < 9) {}
  assert.deepEqual(delays, [0, 1500, 3000]);
  assert.equal(cleaned, '/?state=x' + path);
  href = 'https://localhost/?parley-refresh=2' + path;
  cleaned = '';
  assert.equal(open(current, revision), false);
  assert.equal(cleaned, '/' + path);
}
console.log(
  'Verified versioned assets, caching and bounded recovery preserving Academy, game and leaderboard routes.',
);

{
  const g = new Function(engineScript + ';return {askedFirst}')();
  const log = (...ids) => ({ log: ids.map((id) => ({ i: 0, id, kind: Math.floor(id / 10) })) });
  for (const [ids, want] of [
    [[0, 20, 30], true],
    [[10, 30], true],
    [[30, 0], false],
    [[4, 30], false],
    [[4, 1, 30], true],
    [[20, 30, 40], false],
    [[0], true],
    [[], false],
  ]) {
    assert.equal(g.askedFirst(log(...ids), 0), want, String(ids));
  }
  console.log('Verified that only a real question before the price earns the asking points.');
}

{
  const g = new Function(
    engineScript +
      ';return {mission,moveDeal,intentEffect,storyRules,stories,deals,aiMove,scoreDeal,visible,goodWalk,canAgree}',
  )();
  assert.equal(g.stories.length, g.deals.length);
  for (let kind = 0; kind < 14; kind++) {
    assert.deepEqual(
      [...new Set(g.stories.filter((x) => x[0] === kind).map((x) => x[1]))].sort(),
      kind ? [0, 1, 2] : [0, 1],
      'each situation needs its levels',
    );
  }
  for (let level = 0; level < 3; level++) {
    assert.equal(g.stories.filter((x) => x[1] === level).length, 18);
  }
  // Every possible pair of secret prices must leave room for a deal on the price list.
  g.stories.forEach((_, c) => {
    const x = g.storyRules(c);
    if (g.stories[c][0] === 8) {
      assert(
        x.money[1].some((b) => g.canAgree(88, b)) && x.money[1].some((b) => !g.canAgree(88, b)),
      );
      return;
    }
    for (const a of x.money[0]) {
      for (const b of x.money[1]) {
        assert(
          [80, 85, 90, 95, 100].some((v) => v >= a && v <= b),
          'no price fits story ' + c,
        );
      }
    }
  });
  g.stories.forEach((_, c) => {
    const x = g.storyRules(c);
    for (const i of [0, 1]) {
      assert(x.risk[i] <= Math.min(...x.riskMax[i]), 'story ' + c + ' starts in a crisis');
      assert(x.trust[i] >= Math.max(...x.trustMin[i]), 'story ' + c + ' starts without trust');
    }
  });
  // Each situation has one rule, and it disappears once the player does the right thing first.
  const find = (kind) => g.stories.findIndex((x) => x[0] === kind);
  const at = (c, ids) => ({
    ...g.mission(c, 5),
    log: ids.map((id, k) => ({ i: k % 2, id, kind: Math.floor(id / 10) })),
  });
  for (const [kind, id, rx, bad, good] of [
    [1, 30, 1, [20, 0], [0, 0]],
    [2, 30, 1, [20, 0], [0, 0]],
    [2, 40, 1, [20, 0], [1, 0]],
    [3, 30, 1, [0, 0], [20, 0]],
    [4, 0, 1, [20, 0, 30, 0], [20, 0]],
    [5, 20, 0, null, null],
    [6, 30, 1, [0, 0], [10, 0]],
    [7, 30, 1, [0, 60], [0, 20]],
  ]) {
    const c = find(kind);
    if (bad) {
      assert(g.intentEffect(at(c, bad), 0, id, rx).twist);
      assert(!g.intentEffect(at(c, good), 0, id, rx).twist);
    } else {
      assert(g.intentEffect(at(c, [0, 0]), 0, id, 0).twist);
      assert(!g.intentEffect(at(c, [0, 0]), 0, id, 1).twist);
    }
    assert(
      !g.intentEffect({ ...at(c, bad || [0, 0]), story: undefined }, 0, id, rx).twist,
      'old recordings keep the old numbers',
    );
  }
  // A discount is only a trap when nothing real comes back, or nothing was shown first.
  const priced = (kind, ids, term, rate, rx = 1) =>
    !!g.intentEffect(at(find(kind), ids), 0, 30, rx, term, rate).twist;
  assert(priced(9, [0, 0], 1, 90) && !priced(9, [0, 0], 0, 90) && !priced(9, [0, 0], 1, 100));
  assert(priced(13, [0, 0], 0, 90) && !priced(13, [10, 0], 0, 90) && !priced(13, [0, 0], 0, 100));
  assert(
    priced(11, [20, 0], 0, 90) &&
      !priced(11, [0, 0], 0, 90) &&
      priced(12, [0, 0], 0, 90) &&
      !priced(12, [20, 0], 0, 90),
  );
  assert(
    priced(10, [0, 0], 0, 90, 0) && priced(10, [0, 0], 0, 90, 2) && !priced(10, [0, 0], 0, 90, 1),
  );
  // Walking away scores only when no price fits, and most when the player found that out first.
  const leave = (money, intel) => {
    const s = g.mission(36, 5);
    s.secret[0].money = 88;
    s.secret[1].money = money;
    s.log = [
      { i: 0, id: 0, kind: 0 },
      { i: 1, id: 0, kind: 0 },
    ];
    s.secret[0].intel = intel;
    return g.moveDeal(s, { id: 80 });
  };
  assert(g.goodWalk(leave(80, [0])) && !g.goodWalk(leave(95, [0])));
  assert.equal(g.scoreDeal(leave(95, [0])).points, 0);
  assert(
    g.scoreDeal(leave(80, [0])).points > g.scoreDeal(leave(80, [])).points &&
      g.scoreDeal(leave(80, [0])).points <= 100,
  );
  // The average seller must find hard stories harder, and never hopeless.
  const wins = [0, 0, 0];
  const games = [0, 0, 0];
  for (let t = 0; t < 6000; t++) {
    let s = g.mission(t % 54, 5);
    const level = g.stories[t % 54][1];
    while (!s.over) {
      s = g.moveDeal(s, g.aiMove(s));
    }
    games[level]++;
    wins[level] += s.signed || g.goodWalk(s);
  }
  const odds = wins.map((w, k) => w / games[k]);
  assert(
    odds[0] > odds[1] && odds[1] > odds[2] && odds[0] > 0.9 && odds[2] > 0.6 && odds[2] < 0.92,
    String(odds),
  );
  console.log(
    'Verified fourteen situations, three levels and one visible rule per story.',
    odds.map((x) => Math.round(100 * x) + '%').join(' / '),
  );
}

// Every card in both hands has its own picture on disk, and no two cards share one.
{
  const ui = fs.readFileSync('src/web/ui.js', 'utf8');
  const line = (n) => ui.match(new RegExp('^ {2}const ' + n + ' = [^]*?;$', 'm'))[0];
  const file = new Function(
    'which',
    line('specialArt') + '\n' + line('cardFile') + '\nreturn cardFile',
  )((id) => Math.floor(id / 10));
  const names = [0, 1]
    .flatMap((i) => [...Array(56).keys()].map((id) => file(i, id)))
    .concat(file(0, 60), file(0, 80));
  assert.equal(names.length, 114);
  assert.equal(new Set(names).size, 114);
  const bytes = names.map((n) =>
    fs.readFileSync('src/web/assets/' + n + '.webp').toString('base64'),
  );
  assert.equal(new Set(bytes).size, 114);
  for (const n of fs.readdirSync('src/web/assets').filter((x) => x.endsWith('.webp'))) {
    assert.ok(
      fs.statSync('src/web/assets/' + n.replace('.webp', '.avif')).size <
        fs.statSync('src/web/assets/' + n).size,
      n + ' needs a smaller AVIF twin: run scripts/art/avif.sh',
    );
  }
  console.log('Verified 114 cards, each with its own picture.');
}

// Every card plays differently, a played card is replaced from its stack, and luck and tricks do what they say.
new Function(
  'assert',
  'localStorage',
  source +
    '\n' +
    mandateSource +
    `
 const pairs=(a,f)=>a.forEach((x,m)=>a.slice(m+1).forEach((y,n)=>f(x,y,m,m+1+n)))
 for(const i of [0,1]){
  const all=cardRules[i].flat();assert.equal(all.length,56)
  for(const group of cardRules[i])pairs(group,(x,y,m,n)=>assert.notDeepEqual(x,y,'side '+i+' cards '+m+' and '+n+' are the same'))
  for(lang=0;lang<3;lang++){const names=[...Array(56).keys()].map(id=>nameDeal(i,id));assert.equal(new Set(names).size,56,'names repeat: '+names.filter((x,n)=>names.indexOf(x)!==n));assert(names.every(x=>x&&!/undefined|[;|#]/.test(x)))}
 }
 let good=0,bad=0,late=0,drawn=0
 for(let k=0;k<3000;k++){
  let s=mission(k%54,5)
  for(const p of s.secret)for(const j of suits)assert.equal(p.hand[j].length+p.draw[j].length,DECK)
  while(!s.over){
   const i=s.turn,a=aiMove(s),n=moveDeal(s,a),e=n.log.at(-1),j=which(a.id)
   if(a.id<50){
    drawn++
    const clue=ruleOf(i,a.id).clue
    if(clue!=null)assert(n.secret[i].intel.includes(clue),'card '+a.id+' promises a clue it does not give')
    assert.equal(n.secret[i].fresh,s.secret[i].draw[j][0],'the next card in the stack comes to the hand')
    assert(n.secret[i].hand[j].includes(n.secret[i].fresh)&&!s.secret[i].hand[j].includes(n.secret[i].fresh))
    assert.equal(visible(n,1-i).secret[i],n.over?n.secret[i]:null,'the new card stays secret')
   }
   if(e.luck!=null)e.luck?good++:bad++
   if(e.late){late++;for(const id of e.late)assert(isTrick(i,id)||isTrick(1-i,id))}
   for(const p of n.secret){assert.equal(new Set(p.stars).size,p.stars.length);assert(p.stars.length<=2)}
   s=n
  }
  if(k<200)for(let x=0;x<s.log.length;x++){const back=practiceAt(s,x);assert.deepEqual([back.risk,back.trust,back.turn],[s.log[x].before.risk,s.log[x].before.trust,s.log[x].i])}
 }
 assert(good>300&&bad>300&&late>30)
 // A clue makes the odds better, and never certain.
 const s=mission(0,5),base=luckChance(s,0,55);s.secret[0].intel=[0,1,2,3];assert(base===50&&luckChance(s,0,55)===82)
 // Recordings from before this version still have six cards a stack and the old numbers.
 const old=mission(0,5,Math.random,true);assert.equal(old.secret[0].hand[0].length+old.secret[0].draw[0].length,6)
 assert.equal(intentEffect({...old,story:1},0,5,-1).trust,6)
 console.log('Verified 100 different cards and 12 luck cards:',drawn,'cards drawn,',good,'lucky and',bad,'unlucky,',late,'tricks caught up.')
`,
)(assert, {
  getItem() {
    return '0';
  },
  setItem() {},
});

// Pages for search engines, AI assistants and link previews.
{
  const {
    LANGUAGES: langs,
    pageText: ui,
    quickQuestions,
    talks,
  } = await import('../src/pages/content.ts');
  const { default: site } = await import('../dist/server/index.js?pages');
  const origin = 'https://play.example.org';
  const get = (path, env = {}) => site.fetch(new Request(origin + path), env);
  const kinds = new Function(engineScript + ';return new Set(stories.map(x=>x[0]))')();
  assert.deepEqual(new Set(talks.map((x) => x.kind)), kinds);
  assert.equal(new Set(talks.map((x) => x.slug)).size, kinds.size);
  const locs = [...(await (await get('/sitemap.xml')).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(
    (m) => m[1],
  );
  assert.equal(locs.length, 3 * (talks.length + 2));
  const titles = new Set();
  for (const loc of locs) {
    const res = await get(loc.slice(origin.length));
    const html = await res.text();
    const lang = loc.split('/')[3];
    assert.equal(res.status, 200, loc);
    assert.ok(
      html.includes('<html lang="' + lang + '"') &&
        html.includes('<link rel="canonical" href="' + loc + '">'),
      loc,
    );
    assert.ok(!html.includes('__ORIGIN__'), loc);
    // Every language version must list all versions, or search engines ignore the links.
    const others = [...html.matchAll(/<link rel="alternate" hreflang="(..)" href="(.*?)">/g)];
    assert.deepEqual(
      others.map((m) => m[1]),
      langs,
    );
    for (const m of others) {
      assert.ok(locs.includes(m[2]), m[2]);
    }
    const description = html.match(/<meta name="description" content="(.*?)">/)[1];
    assert.ok(description.length > 50 && description.length < 200, loc + ' ' + description.length);
    assert.ok(html.includes('property="og:image" content="' + origin + '/share-' + lang + '.jpg"'));
    titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
    const shown = html.replace(/<(script|style)\b.*?<\/\1>/gs, '');
    assert.equal(shown.match(/<h1/g)?.length ?? 0, 1, loc);
    for (const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
      JSON.parse(m[1]);
    }
    for (const m of shown.matchAll(/href="(\/[^"#]*)/g)) {
      if (!/\.png$/.test(m[1])) {
        assert.equal((await get(m[1])).status, 200, m[1]);
      }
    }
    for (const m of shown.matchAll(/src="\/(card[^"]+)"/g)) {
      assert.ok(fs.existsSync('dist/assets/' + m[1].split('?')[0]), m[1]);
    }
  }
  assert.equal(titles.size, locs.length);
  // The text people read must be the text in the structured data.
  for (let l = 0; l < 3; l++) {
    const html = await (await get('/' + langs[l])).text();
    for (const { question: q } of quickQuestions) {
      assert.ok(html.includes('<h3>' + q[l] + '</h3>'));
    }
    assert.ok(
      fs.readFileSync('src/web/ui.js', 'utf8').includes(ui.title[l]),
      'the game and the page must agree on the title',
    );
    const size = fs.statSync('dist/assets/share-' + langs[l] + '.jpg').size;
    assert.ok(size < 300000, 'chat apps skip big preview pictures');
  }
  assert.ok(
    (await (await get('/')).text()).includes('<link rel="canonical" href="' + origin + '/en">'),
  );
  assert.equal((await get('/sv/')).headers.get('location'), '/sv');
  assert.equal((await get('/de')).status, 404);
  assert.equal(
    (await get('/en', { ENVIRONMENT: 'staging' })).headers.get('x-robots-tag'),
    'noindex, nofollow',
  );
  assert.equal((await get('/en', { ENVIRONMENT: 'production' })).headers.get('x-robots-tag'), null);
  assert.match(
    await (await get('/robots.txt')).text(),
    /Sitemap: https:\/\/play\.example\.org\/sitemap\.xml/,
  );
  console.log(
    'Verified ' +
      locs.length +
      ' search pages, their language links, previews and structured data.',
  );
}

// Links in the docs must lead somewhere, including to a heading on the page.
{
  const slug = (x) =>
    x
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N} _-]/gu, '')
      .replace(/ /g, '-');
  const heads = (file) =>
    new Set([...fs.readFileSync(file, 'utf8').matchAll(/^#+ (.+)$/gm)].map((m) => slug(m[1])));
  let count = 0;
  for (const file of [
    'README.md',
    '.github/CONTRIBUTING.md',
    'docs/Self-hosting.md',
    'docs/Deploy.md',
    'docs/TypeScript.md',
    'promo/README.md',
  ]) {
    for (const m of fs.readFileSync(file, 'utf8').matchAll(/(?:\]\(|src=")([^)"\s]+)/g)) {
      if (/^https?:/.test(m[1])) {
        continue;
      }
      const [path, anchor] = m[1].split('#');
      const target = path
        ? new URL(path, new URL('../' + file, import.meta.url))
        : new URL('../' + file, import.meta.url);
      assert.ok(fs.existsSync(target), file + ' links to a missing file: ' + m[1]);
      if (anchor) {
        assert.ok(heads(target).has(anchor), file + ' links to a missing heading: ' + m[1]);
      }
      count++;
    }
  }
  console.log('Verified ' + count + ' links in the docs.');
}
