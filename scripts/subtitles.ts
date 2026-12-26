// Writes the films' Swedish and Russian subtitles, ready to add on YouTube.
//   bun scripts/subtitles.ts <folder>
// English needs none: their words are part of the picture.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { LANGUAGES } from '~/src/pages/content';
import type { Language } from '~/src/pages/content';
import { films } from '~/src/pages/films';

const TRANSLATIONS: readonly Language[] = [1, 2];

const twoDigits = (value: number): string => String(value).padStart(2, '0');

/** 85.47 becomes 00:01:25,470. */
function timestamp(seconds: number): string {
  const total = Math.round(seconds * 1000);
  const minutes = Math.floor(total / 60_000);
  const rest = Math.floor(total / 1000) % 60;
  return `00:${twoDigits(minutes)}:${twoDigits(rest)},${String(total % 1000).padStart(3, '0')}`;
}

const [folder] = process.argv.slice(2);
if (folder === undefined) {
  throw new Error('Usage: bun scripts/subtitles.ts <folder>');
}
mkdirSync(folder, { recursive: true });
for (const { key, lines } of films) {
  for (const language of TRANSLATIONS) {
    const cues = lines.map(
      ({ from, to, text }, index) =>
        `${index + 1}\n${timestamp(from)} --> ${timestamp(to)}\n${text[language]}\n`,
    );
    const path = join(folder, `${key}.${LANGUAGES[language]}.srt`);
    writeFileSync(path, cues.join('\n'));
    console.log(path);
  }
}
