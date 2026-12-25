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

/** Panda reads its theme without tsconfig.json, and writes styled-system itself. */
const WITHOUT_ALIASES = /^src\/(?:web\/theme|styled-system)\//;
const modules = [...new Bun.Glob('{src,tests,scripts}/**/*.{ts,tsx}').scanSync()];

test('imports from other folders use an alias: "~", "@" or "#"', () => {
  const climbing = modules
    .filter((path) => !WITHOUT_ALIASES.test(path))
    .filter((path) => /(?:from |import |import\()'\.\.\//.test(readFileSync(path, 'utf8')));
  assert.deepEqual(climbing, []);
});

test.each(components)('%s declares its types before it uses them', (path) => {
  const code = readFileSync(path, 'utf8');
  for (const { 0: declaration, 1: name, index } of code.matchAll(
    /^(?:export )?(?:interface|type) (\w+)/gm,
  )) {
    const firstUse = code.search(new RegExp(`\\b${name}\\b`));
    assert(firstUse >= index && firstUse < index + declaration.length, `${name} comes too late`);
  }
});
