// Matches between AI models. Players bring their own OpenAI key or OpenRouter account.
import { ACCEPT, deals } from '../engine';
import type { Input } from './http';
import { isIntegerBetween, isOwnJsonPost, isRecord, json } from './http';
import { isUuid } from './identity';
import { askModel, ModelError } from './model-services';
import type { Question } from './model-services';
import { forgetLock, lockKey, unlockKey } from './player-key';
import { isStory } from './sent-match';

const MAX_BODY = 8192;
const MAX_LIST = 30;
const SELLER_CARDS = ['discover', 'prove ROI', 'supply evidence', 'offer', 'seek signature'];
const BUYER_CARDS = ['disclose needs', 'test ROI', 'request evidence', 'counter', 'seek signature'];

const isListOf = (list: unknown, low: number, high: number): list is number[] =>
  Array.isArray(list) &&
  list.length > 0 &&
  list.length <= MAX_LIST &&
  list.every((value) => isIntegerBetween(value, low, high));

/** Describes the position in numbers. Returns null when the request makes no sense. */
function describePosition(input: Input): Omit<Question, 'token'> | null {
  const { ids, info, c: story } = input;
  if (!isListOf(ids, 0, ACCEPT) || !isListOf(info, -1, 100)) {
    return null;
  }

  const [buyer, turn] = info;
  const deal = isStory(story) ? deals[story] : undefined;
  return {
    choices: {
      id: ids,
      // The first move of a match has nothing to react to.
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

async function openMatch(match: string, token: unknown): Promise<Response> {
  if (typeof token !== 'string' || !/^sk-[A-Za-z0-9_-]{12,500}$/.test(token)) {
    return json({}, 401);
  }
  const { grant, headers } = await lockKey(match, token);
  return json({ grant }, 200, headers);
}

async function answer(request: Request, input: Input): Promise<Response> {
  const { a: action, match } = input;
  if (!isUuid(match)) {
    return json({}, 400);
  }
  if (action === 'close') {
    return json({}, 200, forgetLock(match));
  }
  if (action === 'open') {
    return openMatch(match, input['token']);
  }

  const token = action === 'move' ? await unlockKey(request, match, input['grant']) : null;
  if (!token) {
    return json({}, 401);
  }
  const position = describePosition(input);
  if (!position) {
    return json({}, 400);
  }

  return json(await askModel({ token, ...position }));
}

export async function modelApi(request: Request): Promise<Response> {
  const isTooLarge = Number(request.headers.get('content-length')) > MAX_BODY;
  if (!isOwnJsonPost(request) || isTooLarge) {
    return json({}, 403);
  }

  try {
    const input: unknown = await request.json();
    return isRecord(input) ? await answer(request, input) : json({}, 400);
  } catch (error) {
    return json({}, error instanceof ModelError ? error.status : 502);
  }
}
