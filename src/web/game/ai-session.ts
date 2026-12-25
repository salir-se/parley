// The connection between this match and a language model.
import { app, noAi } from './app';
import { postForJson } from './requests';

export const askServer = <T>(action: string, match: string, data: object = {}): Promise<T> =>
  postForJson<T>('/api/ai', { a: action, match, ...data }, { timeout: 30_000 });

export function disconnectAi(): void {
  const { ai, game } = app.get();
  if (ai.grant) {
    askServer('close', game.id).catch(() => {
      // The key is in a cookie that expires by itself.
    });
  }
  app.set({ ai: noAi });
}
export function pauseAi(): void {
  disconnectAi();
  app.set({ isPaused: true });
}
