// Matches between AI models. Players bring their own OpenAI key or OpenRouter account.
import { deals } from '../engine';
import type { Input } from './http';
import { isIntegerBetween, isJsonPost, isOneOf, isRecord, isSameOrigin, json } from './http';
import { isUuid } from './identity';

const MAX_BODY = 8192;
const COOKIE_LIFETIME = 3600;
const TIMEOUT = 25_000;
const MOVE_RULES =
  'Play Parley. Aim for joint gain in few turns with a fair split. Choose from available ids. Sign with 70 whenever legal. Otherwise establish proof (20s) and terms (30s), then request signature (40s). First digit encodes category, 0 to 5 are category zero. 50s are single-use risk relief. rx 0 challenges, 1 acknowledges, 2 reduces own risk by 12. Defend in crisis. Terms are 0 prepay or 1 phased. Seller floor or buyer ceiling and quote are percentages of list. Choose terms within your mandate. info is [buyer, turn number, turns left, price limit, risk, risk limit, trust, trust floor, preferred term, current quote, current term, evidence played, offer played, last card, known opponent price or -1, known opponent term or -1, known opponent risk limit or -1, known opponent bonus round or -1].';
const SELLER_CARDS = ['discover', 'prove ROI', 'supply evidence', 'offer', 'seek signature'];
const BUYER_CARDS = ['disclose needs', 'test ROI', 'request evidence', 'counter', 'seek signature'];

// Only free models are ever requested. The last entry lets OpenRouter pick any free model
// when the named ones are busy.
const FREE_MODELS = ['z-ai/glm-5.3:free', 'nvidia/nemotron-3.5-super-vl:free', 'openrouter/free'];

/** The values a model may choose for each part of its move. */
type Choices = Record<'id' | 'rx' | 'rate' | 'term', number[]>;

interface Question {
  token: string;
  choices: Choices;
  input: string;
}

/** The model service answered with an error, or with something that is not a move. */
class ModelError extends Error {
  constructor(readonly status: number) {
    super('The model gave no usable move');
  }
}

const moveSchema = (choices: Choices): object => ({
  type: 'object',
  properties: Object.fromEntries(
    Object.entries(choices).map(([name, values]) => [name, { type: 'integer', enum: values }]),
  ),
  required: Object.keys(choices),
  additionalProperties: false,
});

function checkMove(move: unknown, choices: Choices): Record<string, unknown> {
  const isLegal =
    isRecord(move) &&
    Object.entries(choices).every(([name, values]) => isOneOf(move[name], values));
  if (!isLegal) {
    throw new ModelError(502);
  }
  const { id, rx, rate, term } = move;
  return { id, rx, rate, term };
}

async function askService(
  url: string,
  token: string,
  body: object,
  passOn: number[],
  headers: Record<string, string> = {},
): Promise<unknown> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', ...headers },
    // A redirect could send the player's key to another address.
    redirect: 'manual',
    signal: AbortSignal.timeout(TIMEOUT),
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new ModelError(passOn.includes(response.status) ? response.status : 502);
  }
  return response.json();
}

async function askOpenRouter({ token, choices, input }: Question): Promise<unknown> {
  const instructions = `${MOVE_RULES} Reply with one JSON object only, with the integer fields id, rx, rate and term. Allowed values: ${JSON.stringify(choices)}`;
  const answer = (await askService(
    'https://openrouter.ai/api/v1/chat/completions',
    token,
    {
      models: FREE_MODELS,
      max_tokens: 1500,
      reasoning: { effort: 'low', exclude: true },
      messages: [
        { role: 'system', content: instructions },
        { role: 'user', content: input },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: { name: 'negotiation_move', strict: true, schema: moveSchema(choices) },
      },
    },
    [401, 402, 403, 429],
    { 'X-Title': 'Parley' },
  )) as { choices?: { message?: { content?: string } }[] };

  // Free models differ in how strictly they follow the schema, so find the object in the text.
  const text = answer.choices?.[0]?.message?.content ?? '';
  return JSON.parse(/\{[^{}]*\}/.exec(text)?.[0] ?? 'null');
}

async function askOpenAi({ token, choices, input }: Question): Promise<unknown> {
  const answer = (await askService(
    'https://api.openai.com/v1/responses',
    token,
    {
      model: 'gpt-5.4-mini',
      store: false,
      reasoning: { effort: 'none' },
      max_output_tokens: 200,
      instructions: MOVE_RULES,
      input,
      text: {
        format: {
          type: 'json_schema',
          name: 'negotiation_move',
          strict: true,
          schema: moveSchema(choices),
        },
      },
    },
    [401, 403, 429],
  )) as { output: { content?: { type: string; text: string }[] }[] };

  const parts = answer.output.flatMap(({ content }) => content ?? []);
  return JSON.parse(parts.find(({ type }) => type === 'output_text')?.text ?? 'null');
}

const encode = (bytes: Uint8Array): string => btoa(String.fromCharCode(...bytes));
const decode = (text: string): Uint8Array<ArrayBuffer> =>
  Uint8Array.from(atob(text), (character) => character.charCodeAt(0));

const importKey = (raw: Uint8Array<ArrayBuffer>): Promise<CryptoKey> =>
  crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);

const cookieName = (match: string): string => 'parley_' + match;
const cookieHeader = (match: string, value: string, seconds: number): Record<string, string> => ({
  'Set-Cookie': `${cookieName(match)}=${value}; Path=/api/ai; Secure; HttpOnly; SameSite=Strict; Max-Age=${seconds}`,
});

/**
 * Locks the player's key for one match. The lock goes into a short-lived cookie that scripts
 * can't read, and the locked key stays in the browser tab. The server keeps neither.
 */
async function openMatch(match: string, token: unknown): Promise<Response> {
  if (typeof token !== 'string' || !/^sk-[A-Za-z0-9_-]{12,500}$/.test(token)) {
    return json({}, 401);
  }

  const raw = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const locked = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    await importKey(raw),
    new TextEncoder().encode(token),
  );
  const grant = [encode(iv), encode(new Uint8Array(locked))];
  return json({ grant }, 200, cookieHeader(match, encode(raw), COOKIE_LIFETIME));
}

async function unlockToken(
  request: Request,
  match: string,
  grant: unknown,
): Promise<string | null> {
  const prefix = cookieName(match) + '=';
  const raw = (request.headers.get('cookie') ?? '')
    .split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(prefix))
    ?.slice(prefix.length);
  const [iv, locked] = Array.isArray(grant) ? (grant as unknown[]) : [];
  if (!raw || typeof iv !== 'string' || typeof locked !== 'string') {
    return null;
  }

  try {
    const algorithm = { name: 'AES-GCM', iv: decode(iv) };
    const key = await importKey(decode(raw));
    return new TextDecoder().decode(await crypto.subtle.decrypt(algorithm, key, decode(locked)));
  } catch {
    // The grant belongs to another match, or somebody changed it.
    return null;
  }
}

/** Describes the position in numbers. Returns null when the request makes no sense. */
function describePosition(input: Input): Omit<Question, 'token'> | null {
  const { ids, info, c: story } = input;
  const isListOf = (list: unknown, low: number, high: number): list is number[] =>
    Array.isArray(list) &&
    list.length > 0 &&
    list.length <= 30 &&
    list.every((value) => isIntegerBetween(value, low, high));
  if (!isListOf(ids, 0, 70) || !isListOf(info, -1, 100)) {
    return null;
  }

  const [buyer, turn] = info;
  const deal = isIntegerBetween(story, 0, deals.length - 1) ? deals[story] : undefined;
  return {
    choices: {
      id: ids,
      rx: turn ? [0, 1, 2] : [-1],
      rate: [80, 85, 90, 95, 100],
      term: [0, 1],
    },
    input: JSON.stringify({
      info,
      ids,
      categoryNames: buyer ? BUYER_CARDS : SELLER_CARDS,
      scenario: deal?.slice(0, 9) ?? [],
    }),
  };
}

async function answer(request: Request, input: Input): Promise<Response> {
  const { a: action, match } = input;
  if (!isUuid(match)) {
    return json({}, 400);
  }
  if (action === 'close') {
    return json({}, 200, cookieHeader(match, '', 0));
  }
  if (action === 'open') {
    return openMatch(match, input['token']);
  }

  const token = action === 'move' ? await unlockToken(request, match, input['grant']) : null;
  if (!token) {
    return json({}, 401);
  }
  const position = describePosition(input);
  if (!position) {
    return json({}, 400);
  }

  const question = { token, ...position };
  const move = token.startsWith('sk-or-')
    ? await askOpenRouter(question)
    : await askOpenAi(question);
  return json(checkMove(move, position.choices));
}

export async function modelApi(request: Request): Promise<Response> {
  const isTooLarge = Number(request.headers.get('content-length')) > MAX_BODY;
  if (!isJsonPost(request) || !isSameOrigin(request) || isTooLarge) {
    return json({}, 403);
  }

  try {
    const input: unknown = await request.json();
    return isRecord(input) ? await answer(request, input) : json({}, 400);
  } catch (error) {
    return json({}, error instanceof ModelError ? error.status : 502);
  }
}
