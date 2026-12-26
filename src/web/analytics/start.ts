// Statistics for the game itself. The other pages have page.ts.
import { languageOf, r } from '#i18n';
import { countVisit } from './connect-service';
import { START_DELAY } from './start.config';
import { watchGame } from './watch-game';

export function startAnalytics(): void {
  if (countVisit({ page: 'game', language: languageOf(r), delay: START_DELAY })) {
    watchGame();
  }
}
