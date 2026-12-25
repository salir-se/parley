// Components only show things. Their texts, data and styles live in files of their own.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'bun:test';

const components = [...new Bun.Glob('src/web/**/*.tsx').scanSync()].sort();

test.each(components)('%s holds no texts, data or styles', (path) => {
  const code = readFileSync(path, 'utf8');
  assert.doesNotMatch(code, /(?<![\w.])d\(\{/, 'texts belong in the .config.ts file');
  assert.doesNotMatch(code, /(?<![\w.])(?:css|cva|sva)(?:\.raw)?\(/, 'styles belong in .styles.ts');
  assert.doesNotMatch(
    code,
    /^(?:export )?const [A-Z_]{3,} = (?:[\d{']|\[[\d{'])/m,
    'constants belong in .config.ts',
  );
});
