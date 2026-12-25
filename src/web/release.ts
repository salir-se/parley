/** What the check needs from the browser. */
export interface ReleasePage {
  document: Document;
  location: Pick<Location, 'href' | 'replace'>;
  history: Pick<History, 'replaceState'>;
  getComputedStyle: (element: Element) => Pick<CSSStyleDeclaration, 'getPropertyValue'>;
  setTimeout: (callback: () => void, delay: number) => unknown;
}

const STYLES = ['panda', 'style', 'mandate', 'guide'];
const TRIES = 'parley-refresh';
const MOST_TRIES = 3;
const WAIT = 1500;

/**
 * Just after a release, servers can briefly mix two versions of the page, its styles and this
 * script. Then the page reloads, up to three times and waiting longer each time. Returns whether
 * the game can start. `build` is not a release when the build has not filled it in.
 */
export function isWholeRelease(build: string, page: ReleasePage): boolean {
  if (!build.startsWith('v')) {
    return true;
  }
  const { documentElement: root } = page.document;
  const styles = page.getComputedStyle(root);
  const isWhole =
    root.dataset['build'] === build &&
    STYLES.every((name) => styles.getPropertyValue(`--${name}-build`).trim() === build);
  const url = new URL(page.location.href);
  const tries = Number(url.searchParams.get(TRIES) ?? 0);
  if (!isWhole && tries < MOST_TRIES) {
    url.searchParams.set(TRIES, String(tries + 1));
    page.setTimeout(() => page.location.replace(url.href), tries * WAIT);
    return false;
  }
  if (url.searchParams.has(TRIES)) {
    url.searchParams.delete(TRIES);
    page.history.replaceState(null, '', url.pathname + url.search + url.hash);
  }
  return true;
}
