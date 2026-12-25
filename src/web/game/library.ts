// Past games. The copy on this device doubles as the queue of games the archive has not confirmed.
import { achievements, scoreDeal } from '../../engine';
import type { Outcome } from '../../engine';
import { d } from '../../i18n';
import type { Text } from '../../i18n';
import { disconnectAi } from './ai-session';
import { app, tidyAddress } from './app';
import type { Mode } from './modes';
import { postForJson, RequestError } from './requests';
import {
  linkDevice,
  owner,
  readRecording,
  readRecordings,
  rememberSynced,
  syncedVersion,
  unlinkDevice,
} from './storage';
import { createStore } from './store';
import type { Recording } from './types';
import { watchRecording } from './watching';

/** A match in the list. The server sends its entries in the same form. */
export interface GameSummary {
  id: string;
  mode: Mode;
  c: number;
  date: number;
  turns: number;
  result: Outcome['over'];
  points: number | null;
  badges?: number;
  practice?: boolean | undefined;
  challenge?: boolean | undefined;
  model?: string | undefined;
}

interface Library {
  /** What the archive holds. */
  entries: ReadonlyMap<string, GameSummary>;
  isListed: boolean;
  error: Text | null;
  saving: number;
  unconfirmed: number;
}
export const library = createStore<Library>({
  entries: new Map(),
  ...{ isListed: false, error: null, saving: 0, unconfirmed: 0 },
});

export const archiveOffline = d({
  en: 'Could not reach the archive. Your local copies are still available.',
  sv: 'Kunde inte nå arkivet. Dina lokala kopior finns kvar.',
  ru: 'Архив недоступен. Локальные копии сохранены.',
});
const noLongerLinked = d({
  en: 'This device is no longer linked. Disconnect it and use a new code.',
  sv: 'Enheten är inte längre länkad. Koppla från och använd en ny kod.',
  ru: 'Устройство больше не связано. Отключите его и введите новый код.',
});
const REVOKED = 403;
const isRevoked = (error: unknown): boolean =>
  error instanceof RequestError && error.status === REVOKED;

const askLibrary = <T>(action: string, data: object = {}): Promise<T> =>
  postForJson<T>(
    '/api/library',
    { a: action, ...data, owner },
    { timeout: 15_000, outlivesPage: true },
  );

/** The archive keeps the longest version of a match. */
const versionOf = (recording: Recording): number => recording.s.log.length * 2;
const pending = new Map<string, { version: number; saved: Promise<void> }>();
const unconfirmed = new Set<string>();
const showProgress = (): void =>
  library.set({ saving: pending.size, unconfirmed: unconfirmed.size });

async function send(recording: Recording, version: number): Promise<void> {
  const { id } = recording;
  try {
    await askLibrary('save', { record: recording });
    rememberSynced(id, Math.max(version, syncedVersion(id)));
    unconfirmed.delete(id);
  } catch {
    if (syncedVersion(id) < version) {
      unconfirmed.add(id);
    }
  }
  if (pending.get(id)?.version === version) {
    pending.delete(id);
  }
  showProgress();
}
export function archiveGame(recording: Recording): Promise<void> {
  const version = versionOf(recording);
  const waiting = pending.get(recording.id);
  if (syncedVersion(recording.id) >= version || (waiting && waiting.version >= version)) {
    return waiting?.saved ?? Promise.resolve();
  }
  const saved = send(recording, version);
  pending.set(recording.id, { version, saved });
  showProgress();
  return saved;
}

let sending: Promise<void> | null = null;
async function sendAll(): Promise<void> {
  for (const recording of readRecordings()) {
    await archiveGame(recording);
    if (!navigator.onLine) {
      return;
    }
  }
}
/** Sends every game the archive has not confirmed yet. */
export function syncGames(): Promise<void> {
  sending ??= sendAll().finally(() => {
    sending = null;
  });
  return sending;
}

async function readList(): Promise<void> {
  const entries = new Map<string, GameSummary>();
  let cursor = {};
  for (;;) {
    const page = await askLibrary<{ items: GameSummary[]; more: boolean }>('list', cursor);
    for (const entry of page.items) {
      entries.set(entry.id, entry);
    }
    const last = page.items.at(-1);
    if (!page.more || !last) {
      break;
    }
    cursor = { id: last.id, before: last.date };
  }
  library.set({ entries, isListed: true, error: null });
}
let listing: Promise<void> | null = null;
/** Two screens can ask at the same time. They share one request. */
export function refreshLibrary(): Promise<void> {
  listing ??= readList()
    .catch((error: unknown) => {
      library.set({ error: isRevoked(error) ? noLongerLinked : archiveOffline });
    })
    .finally(() => {
      listing = null;
    });
  return listing;
}

function summaryOf({ id, mode, date, practice, model, s: match }: Recording): GameSummary {
  return {
    ...{ id, mode, date, practice, model, c: match.c, turns: match.log.length },
    result: match.over,
    points: match.signed ? scoreDeal(match).points : null,
    badges: match.signed ? achievements(match) : 0,
    challenge: match.challenge,
  };
}
/** Games on this device and in the archive, newest first. The longer version of each one wins. */
export function allGames(entries: Library['entries']): GameSummary[] {
  const games = new Map(entries);
  for (const own of readRecordings().map(summaryOf)) {
    const archived = games.get(own.id);
    if (!archived || archived.turns < own.turns) {
      games.set(own.id, own);
    }
  }
  return [...games.values()].sort((a, b) => b.date - a.date);
}

async function findRecording(id: string): Promise<Recording | null> {
  const local = readRecording(id);
  try {
    const { record } = await askLibrary<{ record?: Recording }>('read', { id });
    if (record && (!local || versionOf(local) <= versionOf(record))) {
      return record;
    }
  } catch {
    // Without the archive, the copy on this device is the best there is.
  }
  return local;
}
const pastGames = d({ en: 'Past games', sv: 'Tidigare spel', ru: 'Прошлые игры' });
export async function openRecording(id: string, atEnd = false): Promise<void> {
  const dialog = { kind: 'loading', title: pastGames, error: null } as const;
  app.set({ dialog });
  const recording = await findRecording(id);
  // The player can close the dialog or open another one while the game loads.
  if (app.get().dialog !== dialog) {
    return;
  }
  if (recording) {
    watchRecording(recording, atEnd ? recording.s.log.length : 0);
  } else {
    app.set({ dialog: { ...dialog, error: archiveOffline } });
  }
}

/** Every storage key depends on the linked archive, so start over with the new one. */
function reloadWithArchive(): void {
  disconnectAi();
  tidyAddress('#history');
  location.reload();
}
export async function createLinkCode(): Promise<string> {
  const { pin } = await askLibrary<{ pin: string }>('code');
  return pin;
}
export const revokeDevices = (): Promise<unknown> => askLibrary('revoke');
export async function connectDevice(pin: string): Promise<void> {
  const { credential } = await askLibrary<{ credential: string }>('link', { pin });
  linkDevice(credential);
  reloadWithArchive();
}
export async function disconnectDevice(): Promise<void> {
  try {
    await askLibrary('unlink');
  } catch (error) {
    // The other device may already have removed this one.
    if (!isRevoked(error)) {
      throw error;
    }
  }
  unlinkDevice();
  reloadWithArchive();
}
