const MOVE_RULES =
  'Play Parley. Aim for joint gain in few turns with a fair split. Choose from available ids. Sign with 70 whenever legal. Otherwise establish proof (20s) and terms (30s), then request signature (40s). First digit encodes category, 0 to 5 are category zero. 50s are single-use risk relief. rx 0 challenges, 1 acknowledges, 2 reduces own risk by 12. Defend in crisis. Terms are 0 prepay or 1 phased. Seller floor or buyer ceiling and quote are percentages of list. Choose terms within your mandate. info is [buyer, turn number, turns left, price limit, risk, risk limit, trust, trust floor, preferred term, current quote, current term, evidence played, offer played, last card, known opponent price or -1, known opponent term or -1, known opponent risk limit or -1, known opponent bonus round or -1].';
// Players sign in with their own OpenRouter account. Only free models are ever requested.
// The last entry lets OpenRouter pick any free model when the named ones are busy.
const FREE_MODELS = ['z-ai/glm-5.3:free', 'nvidia/nemotron-3.5-super-vl:free', 'openrouter/free'];
async function freeMove(token, schema, input, legal, reply) {
  const resp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json',
      'X-Title': 'Parley',
    },
    redirect: 'manual',
    signal: AbortSignal.timeout(25000),
    body: JSON.stringify({
      models: FREE_MODELS,
      max_tokens: 1500,
      reasoning: { effort: 'low', exclude: true },
      messages: [
        {
          role: 'system',
          content:
            MOVE_RULES +
            ' Reply with one JSON object only, with the integer fields id, rx, rate and term. Allowed values: ' +
            JSON.stringify(
              Object.fromEntries(Object.entries(schema.properties).map(([k, v]) => [k, v.enum])),
            ),
        },
        { role: 'user', content: input },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: { name: 'negotiation_move', strict: true, schema },
      },
    }),
  });
  if (!resp.ok) {
    return reply({}, [401, 402, 403, 429].includes(resp.status) ? resp.status : 502);
  }
  // Free models differ in how strictly they follow the schema, so find the object and check it.
  const text = (await resp.json()).choices?.[0]?.message?.content || '';
  const move = JSON.parse(text.match(/\{[^{}]*\}/)?.[0] || 'null');
  if (!legal(move)) {
    return reply({}, 502);
  }
  return reply({ id: move.id, rx: move.rx, rate: move.rate, term: move.term });
}
// The only persisted credential component is a short-lived HttpOnly random
// wrapping key. The encrypted API key stays in the match tab's memory only.
async function modelMove(req) {
  const reply = (payload, status = 200, cookie = '') =>
    Response.json(payload, {
      status,
      headers: { 'Cache-Control': 'no-store', ...(cookie ? { 'Set-Cookie': cookie } : {}) },
    });
  if (
    req.method !== 'POST' ||
    req.headers.get('origin') !== new URL(req.url).origin ||
    !req.headers.get('content-type')?.startsWith('application/json') ||
    Number(req.headers.get('content-length')) > 8192
  ) {
    return reply({}, 403);
  }
  try {
    const x = await req.json();
    if (!/^[a-f0-9-]{36}$/.test(x.match)) {
      return reply({}, 400);
    }
    const name = 'parley_' + x.match;
    const cookie = (value, ttl) =>
      name + '=' + value + '; Path=/api/ai; Secure; HttpOnly; SameSite=Strict; Max-Age=' + ttl;
    if (x.a === 'close') {
      return reply({}, 200, cookie('', 0));
    }
    const encode = (b) => btoa(String.fromCharCode(...new Uint8Array(b)));
    const decode = (str) => Uint8Array.from(atob(str), (ch) => ch.charCodeAt(0));
    const crypt = (raw) =>
      crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
    if (x.a === 'open') {
      if (typeof x.token !== 'string' || !/^sk-[A-Za-z0-9_-]{12,500}$/.test(x.token)) {
        return reply({}, 401);
      }
      const raw = crypto.getRandomValues(new Uint8Array(32));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const encrypted = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        await crypt(raw),
        new TextEncoder().encode(x.token),
      );
      return reply({ grant: [encode(iv), encode(encrypted)] }, 200, cookie(encode(raw), 3600));
    }
    const raw = (req.headers.get('cookie') || '')
      .split(';')
      .map((v) => v.trim())
      .find((v) => v.startsWith(name + '='))
      ?.slice(name.length + 1);
    if (!raw || x.a !== 'move') {
      return reply({}, 401);
    }
    let token;
    try {
      token = new TextDecoder().decode(
        await crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: decode(x.grant[0]) },
          await crypt(decode(raw)),
          decode(x.grant[1]),
        ),
      );
    } catch {
      return reply({}, 401);
    }
    const { ids, info } = x;
    if (
      !Array.isArray(ids) ||
      ids.length > 30 ||
      !ids.length ||
      !ids.every((id) => Number.isInteger(id) && id >= 0 && id <= 70) ||
      !Array.isArray(info) ||
      info.length > 30 ||
      !info.every((v) => Number.isInteger(v) && v >= -1 && v <= 100)
    ) {
      return reply({}, 400);
    }
    const categoryNames = info[0]
      ? ['disclose needs', 'test ROI', 'request evidence', 'counter', 'seek signature']
      : ['discover', 'prove ROI', 'supply evidence', 'offer', 'seek signature'];
    const props = {
      id: { type: 'integer', enum: ids },
      rx: { type: 'integer', enum: info[1] ? [0, 1, 2] : [-1] },
      rate: { type: 'integer', enum: [80, 85, 90, 95, 100] },
      term: { type: 'integer', enum: [0, 1] },
    };
    const schema = {
      type: 'object',
      properties: props,
      required: Object.keys(props),
      additionalProperties: false,
    };
    const input = JSON.stringify({
      info,
      ids,
      categoryNames,
      scenario: deals[x.c]?.slice?.(0, 9) || [],
    });
    const legal = (move) =>
      move && Object.entries(props).every(([k, v]) => v.enum.includes(move[k]));
    if (token.startsWith('sk-or-')) {
      return await freeMove(token, schema, input, legal, reply);
    }
    const resp = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      redirect: 'manual',
      signal: AbortSignal.timeout(25000),
      body: JSON.stringify({
        model: 'gpt-5.4-mini',
        store: false,
        reasoning: { effort: 'none' },
        max_output_tokens: 200,
        instructions: MOVE_RULES,
        input,
        text: { format: { type: 'json_schema', name: 'negotiation_move', strict: true, schema } },
      }),
    });
    if (!resp.ok) {
      return reply({}, [401, 403, 429].includes(resp.status) ? resp.status : 502);
    }
    const data = await resp.json();
    const move = JSON.parse(
      data.output.flatMap((e) => e.content || []).find((e) => e.type === 'output_text').text,
    );
    if (!legal(move)) {
      return reply({}, 502);
    }
    return reply({ id: move.id, rx: move.rx, rate: move.rate, term: move.term });
  } catch {
    return reply({}, 502);
  }
}
