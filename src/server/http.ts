/** What a player sent, before anything about it is known to be true. */
export type Input = Record<string, unknown>;

export const isRecord = (value: unknown): value is Input =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const isIntegerBetween = (value: unknown, low: number, high: number): value is number =>
  Number.isInteger(value) && Number(value) >= low && Number(value) <= high;

export const isOneOf = <T>(value: unknown, choices: readonly T[]): value is T =>
  choices.some((choice) => choice === value);

export function json(
  payload: unknown,
  status = 200,
  headers: Record<string, string> = {},
): Response {
  return Response.json(payload, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

export const isJsonPost = (request: Request): boolean =>
  request.method === 'POST' &&
  (request.headers.get('content-type') ?? '').startsWith('application/json');

/** Browsers always name the page a POST comes from, so another site can't use a player's session. */
export const isSameOrigin = (request: Request): boolean =>
  request.headers.get('origin') === new URL(request.url).origin;

/** A JSON request from Parley's own pages. */
export const isOwnJsonPost = (request: Request): boolean =>
  isJsonPost(request) && isSameOrigin(request);

/** Reads a JSON object from text. Throws when it is anything else. */
export function parseInput(text: string): Input {
  const value: unknown = JSON.parse(text);
  if (!isRecord(value)) {
    throw new TypeError('Expected a JSON object');
  }
  return value;
}
