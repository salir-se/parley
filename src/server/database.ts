type Value = string | number | null;

/** The part of Cloudflare D1 that Parley uses. The standalone server offers the same. */
export interface Statement {
  first<Row>(): Promise<Row | null>;
  all<Row>(): Promise<{ results: Row[] }>;
  run(): Promise<{ meta: { changes: number } }>;
}

export interface Database {
  prepare(sql: string): { bind(...values: Value[]): Statement };
}

export interface RoomRow {
  code: string;
  /** Empty until the seller has joined. */
  seat0: string;
  seat1: string | null;
  board: string;
  rev: number;
  expires: number;
}
