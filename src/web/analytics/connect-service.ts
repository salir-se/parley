// Connects the statistics, if this site has them and the visitor doesn't mind.
import type { AnalyticsPlugin } from '@alyt/core';

import type { Language } from '#i18n';
import { addService, countPage, expectService, giveUp } from './analytics';
import { mayCount } from './privacy';
import { watchLinks } from './watch-links';

interface ServiceFile {
  connect: () => AnalyticsPlugin;
}
interface Visit {
  page: string;
  language: Language;
  /** Milliseconds to wait after the page has loaded. */
  delay: number;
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

/**
 * Counts this visit and the links that are followed. Returns whether anything is counted.
 * The build fills in the address. Without a PostHog project there is none, and nothing is sent.
 */
export function countVisit({ page, language, delay }: Visit): boolean {
  const address = import.meta.env.PARLEY_ANALYTICS ?? '';
  if (address === '' || !mayCount({ storage: localStorage, navigator })) {
    return false;
  }
  expectService();
  countPage(page, { language });
  watchLinks();
  window.addEventListener('load', () => setTimeout(() => void loadService(address), delay));
  return true;
}
