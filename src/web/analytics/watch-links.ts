// Counts which links people follow, on every page.
import { track } from './analytics';

/** Where a link goes, without anything private after the "?" or "#". */
export function destinationOf({ origin, host, pathname, protocol }: URL): string {
  if (!protocol.startsWith('http')) {
    return protocol;
  }
  return origin === location.origin ? pathname : host + pathname;
}

export function watchLinks(): void {
  // On the way down, because the film's cover is gone once its own listener has run.
  document.addEventListener(
    'click',
    ({ target }) => {
      const link = target instanceof Element ? target.closest<HTMLAnchorElement>('a[href]') : null;
      if (!link) {
        return;
      }
      if (link.id === 'film') {
        track('film_played', {});
      } else {
        track('link_clicked', { to: destinationOf(new URL(link.href)) });
      }
    },
    true,
  );
}
