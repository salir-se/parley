/** The server answered, but not with what was asked for. */
export class RequestError extends Error {
  constructor(readonly status: number) {
    super(`The server answered ${status}`);
  }
}

interface RequestOptions {
  /** In milliseconds. */
  timeout: number;
  /** Lets the request finish when the player closes the page. */
  outlivesPage?: boolean;
}
/** Browsers refuse a request that should outlive the page when it is 64 KB or more. */
const KEEPALIVE_LIMIT = 49_000;

export function postJson(
  url: string,
  data: object,
  { timeout, outlivesPage = false }: RequestOptions,
): Promise<Response> {
  const body = JSON.stringify(data);
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    signal: AbortSignal.timeout(timeout),
    keepalive: outlivesPage && body.length < KEEPALIVE_LIMIT,
  });
}

/** Trusts the shape of the answer: it comes from our own server, or from the sign-in service. */
export async function postForJson<T>(
  url: string,
  data: object,
  options: RequestOptions,
): Promise<T> {
  const response = await postJson(url, data, options);
  if (!response.ok) {
    throw new RequestError(response.status);
  }
  return (await response.json()) as T;
}
