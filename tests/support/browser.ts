// The parts of a browser that the game reads when it starts, for tests that draw screens without
// one. Import this before anything from src/web. Clicks and layout are checked by the smoke test.
class MemoryStorage {
  private readonly items = new Map<string, string>();
  getItem = (key: string): string | null => this.items.get(key) ?? null;
  setItem = (key: string, value: string): void => void this.items.set(key, value);
  removeItem = (key: string): void => void this.items.delete(key);
}

Object.assign(globalThis, {
  localStorage: new MemoryStorage(),
  sessionStorage: new MemoryStorage(),
  location: new URL('https://play.example.org/en'),
  history: { replaceState: () => undefined },
  window: { scrollTo: () => undefined },
});
