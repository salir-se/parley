import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';

export function openDB(filename) {
  mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(filename);
  db.exec('PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;');
  db.exec('BEGIN IMMEDIATE');
  try {
    db.exec(
      'CREATE TABLE IF NOT EXISTS parley_migrations (name TEXT PRIMARY KEY, applied INTEGER NOT NULL)',
    );
    const done = db.prepare('SELECT name FROM parley_migrations WHERE name=?');
    const mark = db.prepare('INSERT INTO parley_migrations VALUES(?, ?)');
    for (const name of readdirSync('src/db')
      .filter((n) => n.endsWith('.sql'))
      .sort()) {
      if (done.get(name)) {
        continue;
      }
      db.exec(readFileSync('src/db/' + name, 'utf8'));
      mark.run(name, Date.now());
    }
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    db.close();
    throw e;
  }
  // Only the D1 surface used by the bundled Worker.
  return {
    close() {
      db.close();
    },
    prepare(sql) {
      const stmt = db.prepare(sql);
      return {
        bind(...args) {
          return {
            first: () => stmt.get(...args) ?? null,
            all: () => ({ results: stmt.all(...args) }),
            run: () => ({ meta: stmt.run(...args) }),
          };
        },
      };
    },
  };
}
