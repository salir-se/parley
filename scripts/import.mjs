// Copies only the durable game tables from a trusted local SQLite backup.
// The source must have all three v10 migrations, including results.public_replay.
import { DatabaseSync } from 'node:sqlite';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { openDB } from '../src/server/sqlite.mjs';
import { fileURLToPath } from 'node:url';
const [from, to] = process.argv.slice(2).map((p) => resolve(p));
if (!from || !to || !existsSync(from) || existsSync(to)) {
  throw Error('Use an existing SQLite source and a NEW destination filename.');
}
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
process.umask(0o077);
const src = new DatabaseSync(from, { readOnly: true });
const tables = ['results', 'replay_library'];
try {
  const db = openDB(to);
  try {
    db.prepare('BEGIN IMMEDIATE').bind().run();
    const counts = {};
    for (const name of tables) {
      const fields = db
        .prepare('PRAGMA table_info(' + name + ')')
        .bind()
        .all()
        .results.map((c) => c.name);
      const columns = fields.join(',');
      const insert = db.prepare(
        'INSERT INTO ' +
          name +
          ' (' +
          columns +
          ') VALUES (' +
          fields.map(() => '?').join(',') +
          ')',
      );
      counts[name] = 0;
      for (const row of src.prepare('SELECT ' + columns + ' FROM ' + name).iterate()) {
        insert.bind(...fields.map((k) => row[k])).run();
        counts[name]++;
      }
    }
    db.prepare('COMMIT').bind().run();
    console.log('Imported', counts);
  } catch (e) {
    db.prepare('ROLLBACK').bind().run();
    throw e;
  } finally {
    db.close();
  }
} finally {
  src.close();
}
