// How an online room is stored, and who may use it.
import type { Side } from '../engine';
import type { Database } from './database';

export interface RoomRow {
  code: string;
  /** Empty until the seller has joined. */
  seat0: string;
  seat1: string | null;
  board: string;
  rev: number;
  expires: number;
}

/** A seat, and the random key that proves whose it is. */
export interface Player {
  key: string;
  seat: Side;
}

export const findRoom = (db: Database, code: string): Promise<RoomRow | null> =>
  db
    .prepare('SELECT * FROM rooms WHERE code=? AND expires>?')
    .bind(code, Date.now())
    .first<RoomRow>();

export function findPlayer(row: RoomRow, key: unknown): Player | null {
  // An empty key would match a seat that is still free.
  if (typeof key !== 'string' || key === '') {
    return null;
  }
  if (key === row.seat0) {
    return { key, seat: 0 };
  }
  return key === row.seat1 ? { key, seat: 1 } : null;
}
