// Locks a player's key for one match. The lock goes into a short-lived cookie that scripts
// can't read, and the locked key stays in the browser tab. The server keeps neither.
const COOKIE_SECONDS = 3600;
const CIPHER = 'AES-GCM';

const encode = (bytes: Uint8Array): string => btoa(String.fromCharCode(...bytes));
const decode = (text: string): Uint8Array<ArrayBuffer> =>
  Uint8Array.from(atob(text), (character) => character.charCodeAt(0));

const importLock = (lock: Uint8Array<ArrayBuffer>): Promise<CryptoKey> =>
  crypto.subtle.importKey('raw', lock, CIPHER, false, ['encrypt', 'decrypt']);

const cookieName = (match: string): string => 'parley_' + match;
const cookieHeader = (match: string, value: string, seconds: number): Record<string, string> => ({
  'Set-Cookie': `${cookieName(match)}=${value}; Path=/api/ai; Secure; HttpOnly; SameSite=Strict; Max-Age=${seconds}`,
});

/** Makes the browser drop the lock. Without it, nobody can open the locked key. */
export const forgetLock = (match: string): Record<string, string> => cookieHeader(match, '', 0);

/** Returns the locked key for the browser tab, and the header that stores its lock. */
export async function lockKey(
  match: string,
  token: string,
): Promise<{ grant: string[]; headers: Record<string, string> }> {
  const lock = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const locked = await crypto.subtle.encrypt(
    { name: CIPHER, iv },
    await importLock(lock),
    new TextEncoder().encode(token),
  );
  return {
    grant: [encode(iv), encode(new Uint8Array(locked))],
    headers: cookieHeader(match, encode(lock), COOKIE_SECONDS),
  };
}

function readLock(request: Request, match: string): string | undefined {
  const prefix = cookieName(match) + '=';
  return (request.headers.get('cookie') ?? '')
    .split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(prefix))
    ?.slice(prefix.length);
}

export async function unlockKey(
  request: Request,
  match: string,
  grant: unknown,
): Promise<string | null> {
  const lock = readLock(request, match);
  const [iv, locked] = Array.isArray(grant) ? (grant as unknown[]) : [];
  if (!lock || typeof iv !== 'string' || typeof locked !== 'string') {
    return null;
  }

  try {
    const algorithm = { name: CIPHER, iv: decode(iv) };
    const key = await importLock(decode(lock));
    return new TextDecoder().decode(await crypto.subtle.decrypt(algorithm, key, decode(locked)));
  } catch {
    // The grant belongs to another match, or somebody changed it.
    return null;
  }
}
