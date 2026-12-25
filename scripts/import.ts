// Copies scores and saved games from a trusted SQLite backup into a new database.
//   bun scripts/import.ts /private/source.sqlite /private/new-parley.sqlite
// The source needs all three v10 migrations, including results.public_replay.
import { Database as Sqlite } from 'bun:sqlite';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { openDatabase } from '../src/server/sqlite';

/** Open rooms and linked devices stay behind on purpose. */
const TABLES = ['results', 'replay_library'];

function copyTable(source: Sqlite, target: Sqlite, table: string): number {
  const columns = target
    .query<{ name: string }, []>(`PRAGMA table_info(${table})`)
    .all()
    .map(({ name }) => name);
  const places = columns.map(() => '?').join(',');
  const insert = target.query(`INSERT INTO ${table} (${columns.join(',')}) VALUES (${places})`);

  const rows = source.query(`SELECT ${columns.join(',')} FROM ${table}`).values();
  for (const row of rows) {
    insert.run(...(row as (string | number | null)[]));
  }
  return rows.length;
}

const [from = '', to = ''] = process.argv.slice(2);
if (!from || !to || !existsSync(from) || existsSync(to)) {
  throw new Error('Use an existing SQLite source and a NEW destination filename.');
}

process.umask(0o077);
// Opening it once creates the file with an empty, current set of tables.
openDatabase(resolve(to)).close();
const source = new Sqlite(from, { readonly: true });
const target = new Sqlite(to);
const copyAll = target.transaction(() =>
  TABLES.map((table) => [table, copyTable(source, target, table)] as const),
);
console.log('Imported', Object.fromEntries(copyAll.immediate()));
target.close();
source.close();
