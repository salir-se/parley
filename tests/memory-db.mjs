import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
export function localDB() {
  const db = new DatabaseSync(':memory:');
  for (const name of fs
    .readdirSync('src/db')
    .filter((n) => n.endsWith('.sql'))
    .sort()) {
    db.exec(fs.readFileSync('src/db/' + name, 'utf8'));
  }
  return {
    prepare(sql) {
      const stmt = db.prepare(sql);
      return {
        bind(...args) {
          return {
            all: () => ({ results: stmt.all(...args) }),
            first: () => stmt.get(...args),
            run: () => ({ meta: stmt.run(...args) }),
          };
        },
      };
    },
  };
}
