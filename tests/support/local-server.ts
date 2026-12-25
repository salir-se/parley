import { openDatabase } from '../../src/server/sqlite';
import type { LocalDatabase } from '../../src/server/sqlite';
import worker from '../../src/server/worker';
import { createApi } from './client';
import type { Api } from './client';

export const LOCAL_ORIGIN = 'https://localhost';

export interface LocalServer extends Api {
  database: LocalDatabase;
  send: (request: Request) => Promise<Response>;
}

/** The server code in this process, with an empty database in memory. */
export function createLocalServer(): LocalServer {
  const database = openDatabase(':memory:');
  const send = (request: Request): Promise<Response> => worker.fetch(request, { DB: database });
  return { ...createApi(send, LOCAL_ORIGIN, LOCAL_ORIGIN), database, send };
}
