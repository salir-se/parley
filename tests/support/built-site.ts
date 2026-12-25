import { join } from 'node:path';

import type { Environment, Worker } from '../../src/server/worker';
import { openDatabase } from '../../src/server/sqlite';
import { ROOT } from './root';

// Read when the tests run, because a fresh clone has no dist/ folder before the build.
const { default: worker } = (await import(join(ROOT, 'dist/server/index.js'))) as {
  default: Worker;
};
const database = openDatabase(':memory:');

/** Asks the finished build, which is the only place that has the pages, for one address. */
export const fetchBuilt = (
  url: string,
  headers: Record<string, string> = {},
  environment: Pick<Environment, 'ENVIRONMENT'> = {},
): Promise<Response> =>
  worker.fetch(new Request(url, { headers }), { ...environment, DB: database });
