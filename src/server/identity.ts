// Browser identity is a private, random capability. Only short-lived, single-use codes can
// create a second device. Neither credentials nor codes go in a URL.
import type { Database } from './database';

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const LINKED = 'linked:';
// No letters or digits that are easy to mix up.
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const isUuid = (value: unknown): value is string =>
  typeof value === 'string' && UUID.test(value);

export const linkedCredential = (device: string): string => LINKED + device;

export const deviceOf = (credential: string): string => credential.slice(LINKED.length);

/** Finds whose games a credential opens: its own, or those of the device it was linked to. */
export async function findOwner(db: Database, credential: unknown): Promise<string | null> {
  if (isUuid(credential)) {
    return credential;
  }
  if (typeof credential !== 'string' || !credential.startsWith(LINKED)) {
    return null;
  }

  const device = deviceOf(credential);
  if (!isUuid(device)) {
    return null;
  }
  const row = await db
    .prepare('SELECT owner FROM replay_devices WHERE device=?')
    .bind(device)
    .first<{ owner: string }>();
  return row?.owner ?? null;
}

/** A code people can type. The alphabet has 32 signs, so every random byte is equally fair. */
export function randomCode(length: number): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (byte) => CODE_ALPHABET.charAt(byte % CODE_ALPHABET.length)).join('');
}

export const isCode = (value: unknown, length: number): value is string =>
  typeof value === 'string' && value.length === length && /^[A-Z2-9]+$/.test(value);
