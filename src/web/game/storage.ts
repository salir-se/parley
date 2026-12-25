// Everything this browser remembers. Storage can be full or blocked, and the game works without it.
import type { MatchView } from '../../engine';
import type { Game, Recording } from './types';

function readJson(store: Storage, key: string): unknown {
  try {
    return JSON.parse(store.getItem(key) ?? 'null');
  } catch {
    // Storage is blocked or holds something else. Carry on as if nothing was saved.
    return null;
  }
}
/** Returns false when the value could not be saved. */
function write(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/** Set when this browser reads the archive of another device. */
export const deviceToken = localStorage.getItem('parley-device');
const deviceScope = deviceToken ? `linked-${deviceToken.slice(7, 22)}-` : '';
const SESSION = `${deviceScope}parley-game`;
const RECORDING = `${deviceScope}parley-match-`;
const SYNCED = `synced:${RECORDING}`;

function readOwner(): string {
  if (deviceToken) {
    return deviceToken;
  }
  const saved = readJson(localStorage, 'parley-owner');
  const owner = typeof saved === 'string' ? saved : crypto.randomUUID();
  write('parley-owner', JSON.stringify(owner));
  return owner;
}
/** The random ID that links this browser to its games on the server. */
export const owner = readOwner();

const isCurrentMatch = (match: Partial<MatchView> | undefined): boolean => match?.edition === 3;

/** A tab can still hold a match of the first version of Parley, which is gone. */
export function readSession(): Game | null {
  const game = readJson(sessionStorage, SESSION) as Game | null;
  return game && isCurrentMatch(game.s) ? game : null;
}
export function saveSession(game: Game): boolean {
  try {
    sessionStorage.setItem(SESSION, JSON.stringify(game));
    return write('parley-last', String(game.s.c));
  } catch {
    return false;
  }
}

export const saveRecording = (recording: Recording): boolean =>
  write(RECORDING + recording.id, JSON.stringify(recording));
export const readRecording = (id: string): Recording | null =>
  readJson(localStorage, RECORDING + id) as Recording | null;
export const readRecordings = (): Recording[] =>
  Object.keys(localStorage)
    .filter((key) => key.startsWith(RECORDING))
    .map((key) => readJson(localStorage, key) as Recording | null)
    .filter(
      (recording) =>
        recording !== null && isCurrentMatch(recording.s) && recording.s.log.length > 0,
    )
    .filter((recording) => recording !== null);

/** The version of a match that the archive has confirmed, or -1. */
export function syncedVersion(id: string): number {
  const version = readJson(localStorage, SYNCED + id);
  return typeof version === 'number' ? version : -1;
}
export const rememberSynced = (id: string, version: number): boolean =>
  write(SYNCED + id, String(version));

export const linkDevice = (credential: string): boolean => write('parley-device', credential);
/** Forgets the linked archive. The games of this browser itself stay. */
export function unlinkDevice(): void {
  localStorage.removeItem('parley-device');
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(RECORDING) || key.startsWith(SYNCED)) {
      localStorage.removeItem(key);
    }
  }
  sessionStorage.removeItem(SESSION);
}

/** The story played last, or -1. */
export const lastStory = (): number => Number(localStorage.getItem('parley-last') ?? -1);

export function closedStories(): number[] {
  const saved = readJson(localStorage, 'parley-closed');
  return Array.isArray(saved) ? saved.filter((story) => typeof story === 'number') : [];
}
export const saveClosedStories = (stories: number[]): boolean =>
  write('parley-closed', JSON.stringify(stories));

export function readAlias(): string {
  const saved = readJson(localStorage, 'parley-name');
  return typeof saved === 'string' ? saved : `Player ${owner.slice(-4)}`;
}
export const saveAlias = (alias: string): boolean => write('parley-name', JSON.stringify(alias));

export const hasPlanned = (): boolean => localStorage.getItem('parley-planned') !== null;
export const rememberPlanning = (): boolean => write('parley-planned', '1');

/** Saved as the number of the language. */
export const savedLanguage = (): number | null => {
  const saved = localStorage.getItem('parley-language');
  return saved === null ? null : Number(saved);
};
export const saveLanguage = (index: number): boolean => write('parley-language', String(index));

/** What the tab must remember while the player signs in at OpenRouter. */
export interface SignIn {
  verifier: string;
  state: string;
  resume: boolean;
  limit: number;
  c: number;
}
const SIGN_IN = 'parley-signin';
export const saveSignIn = (signIn: SignIn): void =>
  sessionStorage.setItem(SIGN_IN, JSON.stringify(signIn));
/** Returns the sign-in this tab started. It can be used only once. */
export function takeSignIn(): SignIn | null {
  const signIn = readJson(sessionStorage, SIGN_IN) as SignIn | null;
  sessionStorage.removeItem(SIGN_IN);
  return signIn;
}
