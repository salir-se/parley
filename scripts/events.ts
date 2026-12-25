// Writes the types of our statistics from src/web/analytics/events.yaml: bun run events
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { generateTypes } from '@alyt/codegen';
import type { Schema } from '@alyt/codegen';

const FOLDER = join(import.meta.dir, '../src/web/analytics');
export const EVENTS_FILE = join(FOLDER, 'events.ts');

export function eventTypes(): string {
  // Alyt's own command can't read YAML's "<<", which keeps the facts of a match in one place.
  const { events } = Bun.YAML.parse(readFileSync(join(FOLDER, 'events.yaml'), 'utf8')) as Schema;
  return generateTypes({ events });
}

if (import.meta.main) {
  writeFileSync(EVENTS_FILE, eventTypes());
}
