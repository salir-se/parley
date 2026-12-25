import { Database as Sqlite } from 'bun:sqlite';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import type { Database } from './database';

const MIGRATIONS = join(import.meta.dir, '../db');

export interface LocalDatabase extends Database {
  close(): void;
}

/** Runs every migration that this database has not seen, in order, or none at all. */
function migrate(sqlite: Sqlite): void {
  const applyAll = sqlite.transaction(() => {
    sqlite.run(
      'CREATE TABLE IF NOT EXISTS parley_migrations (name TEXT PRIMARY KEY, applied INTEGER NOT NULL)',
    );
    const wasApplied = sqlite.query('SELECT name FROM parley_migrations WHERE name=?');
    const names = readdirSync(MIGRATIONS).filter((name) => name.endsWith('.sql'));

    for (const name of names.sort()) {
      if (wasApplied.get(name)) {
        continue;
      }
      sqlite.run(readFileSync(join(MIGRATIONS, name), 'utf8'));
      sqlite.run('INSERT INTO parley_migrations VALUES(?, ?)', [name, Date.now()]);
    }
  });

  applyAll.immediate();
}

/** Opens a SQLite file that behaves like Cloudflare D1, as far as Parley needs it. */
export function openDatabase(filename: string): LocalDatabase {
  if (filename !== ':memory:') {
    mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
  }
  const sqlite = new Sqlite(filename, { create: true });
  sqlite.run('PRAGMA busy_timeout=5000');
  sqlite.run('PRAGMA journal_mode=WAL');
  sqlite.run('PRAGMA foreign_keys=ON');
  migrate(sqlite);

  return {
    close: () => {
      sqlite.close();
    },
    prepare: (sql) => {
      const statement = sqlite.query(sql);
      return {
        bind: (...values) => ({
          first: <Row>() => Promise.resolve(statement.get(...values) as Row | null),
          all: <Row>() => Promise.resolve({ results: statement.all(...values) as Row[] }),
          run: () => Promise.resolve({ meta: { changes: statement.run(...values).changes } }),
        }),
      };
    },
  };
}
