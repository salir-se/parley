// Connects the statistics, if this site has them and the player doesn't mind.
import type { AnalyticsPlugin } from '@alyt/core';

import { languageOf, r } from '#i18n';
import { addService, countPage, expectService, giveUp } from './analytics';
import { mayCount } from './privacy';
import { START_DELAY } from './start.config';
import { watchGame } from './watch-game';

interface ServiceFile {
  connect: () => AnalyticsPlugin;
}

async function loadService(address: string): Promise<void> {
  try {
    const { connect } = (await import(address)) as ServiceFile;
    addService(connect());
  } catch {
    // Blocked or offline. Nobody should notice.
    giveUp();
  }
}

/** The build fills in the address. Without a PostHog project there is none, and nothing is sent. */
export function startAnalytics(): void {
  const address = import.meta.env.PARLEY_ANALYTICS ?? '';
  if (address === '' || !mayCount({ storage: localStorage, navigator })) {
    return;
  }
  expectService();
  countPage('game', { language: languageOf(r) });
  watchGame();
  window.addEventListener('load', () => setTimeout(() => void loadService(address), START_DELAY));
}
