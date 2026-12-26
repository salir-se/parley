// Links in the docs must lead somewhere, including to a heading on the page.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'bun:test';

import { ROOT } from './support/root';

const DOCS = [
  'README.md',
  '.github/CONTRIBUTING.md',
  'docs/Self-hosting.md',
  'docs/Deploy.md',
  'docs/Code.md',
  'docs/Analytics.md',
  'docs/Dashboard.md',
  'promo/README.md',
];

/** The anchor GitHub gives a heading. */
const anchorOf = (heading: string): string =>
  heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N} _-]/gu, '')
    .replaceAll(' ', '-');

function hasHeading(file: string, anchor: string): boolean {
  const headings = readFileSync(file, 'utf8').matchAll(/^#+ (.+)$/gm);
  return [...headings].some(([, heading = '']) => anchorOf(heading) === anchor);
}

test.each(DOCS)('%s has no broken links', (doc) => {
  const file = join(ROOT, doc);
  const links = readFileSync(file, 'utf8').matchAll(/(?:\]\(|src=")([^)"\s]+)/g);
  for (const [, link = ''] of links) {
    if (/^https?:/.test(link)) {
      continue;
    }
    const [path = '', anchor = ''] = link.split('#');
    const target = path === '' ? file : join(dirname(file), path);
    assert.ok(existsSync(target), 'missing file: ' + link);
    if (anchor !== '') {
      assert.ok(hasHeading(target, anchor), 'missing heading: ' + link);
    }
  }
});
