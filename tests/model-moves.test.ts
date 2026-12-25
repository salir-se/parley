// Matches against an online AI. The services are replaced by stand-ins, so no paid key is used.
import assert from 'node:assert/strict';
import { afterEach, test } from 'bun:test';

import type { Input } from '../src/server/http';
import { createLocalServer, LOCAL_ORIGIN } from './support/local-server';

const OPENAI_KEY = 'sk-' + 'test'.repeat(10);
const OPENROUTER_KEY = 'sk-or-v1-' + 'a1'.repeat(32);
const POSITION = { a: 'move', ids: [0, 1, 2], info: [0, 0], c: 0 };

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

interface ServiceRequest {
  url: string;
  authorization: string | null;
  body: string;
}

/** Answers every request that leaves the server with `reply`. */
function replaceServices(reply: (request: ServiceRequest) => Response): void {
  const standIn = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const request = new Request(input, init);
    const authorization = request.headers.get('authorization');
    return reply({ url: request.url, authorization, body: await request.text() });
  };
  globalThis.fetch = Object.assign(standIn, { preconnect: realFetch.preconnect });
}

const match = crypto.randomUUID();
const { send } = createLocalServer();

const askModel = (body: Input, cookie = ''): Promise<Response> =>
  send(
    new Request(LOCAL_ORIGIN + '/api/ai', {
      method: 'POST',
      headers: { origin: LOCAL_ORIGIN, cookie, 'content-type': 'application/json' },
      body: JSON.stringify({ match, ...body }),
    }),
  );

/** Hands over the player's key. The locked key and the cookie only work together. */
async function openMatch(token: string): Promise<{ grant: unknown; cookie: string }> {
  const response = await askModel({ a: 'open', token });
  assert.equal(response.status, 200);
  const { grant } = (await response.json()) as { grant: unknown };
  const [cookie = ''] = (response.headers.get('set-cookie') ?? '').split(';');
  assert(!JSON.stringify(grant).includes(token) && !cookie.includes(token));
  return { grant, cookie };
}

test('an OpenAI key stays locked, and only reaches OpenAI', async () => {
  const { grant, cookie } = await openMatch(OPENAI_KEY);
  const move = { ...POSITION, grant };
  assert.equal((await askModel(move)).status, 401);

  replaceServices(({ url, authorization, body }) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    assert.equal(authorization, 'Bearer ' + OPENAI_KEY);
    assert(!body.includes(OPENAI_KEY));
    const text = JSON.stringify({ id: 1, rx: -1, rate: 90, term: 1 });
    return Response.json({ output: [{ content: [{ type: 'output_text', text }] }] });
  });
  const answer = (await (await askModel(move, cookie)).json()) as { id: number };
  assert.equal(answer.id, 1);
});

test.each([
  ['{"id":2,"rx":-1,"rate":95,"term":0}', 200],
  ['Sure! ```json\n{"id":2,"rx":-1,"rate":95,"term":0}\n```', 200],
  ['{"id":44,"rx":-1,"rate":95,"term":0}', 502],
  ['I would rather not.', 502],
  [429, 429],
  [401, 401],
  [500, 502],
])('OpenRouter answering %j gives the player status %i', async (reply, status) => {
  const { grant, cookie } = await openMatch(OPENROUTER_KEY);
  replaceServices(({ url, authorization, body }) => {
    assert.equal(url, 'https://openrouter.ai/api/v1/chat/completions');
    assert.equal(authorization, 'Bearer ' + OPENROUTER_KEY);
    const { models } = JSON.parse(body) as { models: string[] };
    const isFree = (model: string): boolean =>
      model.endsWith(':free') || model === 'openrouter/free';
    assert(models.length > 0 && models.every(isFree));
    assert(!body.includes(OPENROUTER_KEY));
    return typeof reply === 'number'
      ? new Response('', { status: reply })
      : Response.json({ choices: [{ message: { content: reply } }] });
  });

  const response = await askModel({ ...POSITION, grant }, cookie);
  assert.equal(response.status, status);
  if (status === 200) {
    assert.equal(((await response.json()) as { id: number }).id, 2);
  }
});

test('a damaged or oversized request is refused before it reaches a model', async () => {
  replaceServices(() => assert.fail('nothing may leave the server'));
  const post = (body: string): Promise<Response> =>
    send(
      new Request(LOCAL_ORIGIN + '/api/ai', {
        method: 'POST',
        headers: { origin: LOCAL_ORIGIN, 'content-type': 'application/json' },
        body,
      }),
    );
  assert.equal((await post('{"a":')).status, 400);
  assert.equal((await post(JSON.stringify({ a: 'x'.repeat(9000) }))).status, 413);
});
