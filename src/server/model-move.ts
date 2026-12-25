// Matches between AI models. Players bring their own OpenAI key or OpenRouter account.
import { ACCEPT, deals } from '../engine';
import type { Input } from './http';
import { isIntegerBetween, isOwnJsonPost, json, parseInput } from './http';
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

/** Returns null for a damaged body. Its text is never logged, because it can hold the player's key. */
function readInput(body: string): Input | null {
  try {
    return parseInput(body);
  } catch {
    return null;
  }
}

export async function modelApi(request: Request): Promise<Response> {
  if (!isOwnJsonPost(request)) {
    return json({}, 403);
  }
  const body = await request.text();
  if (body.length > MAX_BODY) {
    return json({}, 413);
  }

  const input = readInput(body);
  if (!input) {
    return json({}, 400);
  }
  try {
    return await answer(request, input);
  } catch (error) {
    if (error instanceof ModelError) {
      return json({}, error.status);
    }
    console.error('AI match failed', error);
    return json({}, 502);
  }
}
