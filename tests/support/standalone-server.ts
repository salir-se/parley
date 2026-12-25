// Starts the real server on a free port. Suites run at the same time, so nothing here is shared.
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { ROOT } from './root';

/** A new folder that no other suite uses. Delete it afterwards. */
export const createTemporaryFolder = (suite: string): string =>
  mkdtempSync(join(tmpdir(), `parley-${suite}-`));

/** A port that nobody uses right now. */
export async function findFreePort(): Promise<number> {
  const probe = Bun.serve({ hostname: '127.0.0.1', port: 0, fetch: () => new Response() });
  const { port } = probe;
  await probe.stop(true);
  if (port === undefined) {
    throw new Error('The system gave no free port');
  }
  return port;
}

export interface StandaloneServer {
  stop(): Promise<void>;
}

export async function startServer(options: {
  port: number;
  database: string;
  /** The public address of the site. Leave it empty to serve only this machine. */
  publicOrigin?: string;
}): Promise<StandaloneServer> {
  const server = Bun.spawn([process.execPath, 'src/server/start.ts'], {
    cwd: ROOT,
    env: {
      ...process.env,
      PORT: String(options.port),
      HOST: '127.0.0.1',
      PUBLIC_ORIGIN: options.publicOrigin ?? '',
      PARLEY_DB: options.database,
    },
    stdio: ['ignore', 'pipe', 'inherit'],
  });

  // It prints one line when it is ready. A server that fails closes its output without one.
  const reader = server.stdout.getReader();
  const { done } = await reader.read();
  reader.releaseLock();
  if (done) {
    throw new Error(`The server stopped with code ${await server.exited}`);
  }

  return {
    stop: async () => {
      server.kill('SIGTERM');
      await server.exited;
    },
  };
}
