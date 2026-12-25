// Counting what happens in the game, through Alyt. The game only calls track(): which service
// receives it is up to provider.ts.
import { createAnalytics } from '@alyt/core';
import type { AnalyticsPlugin } from '@alyt/core';

import type { Language } from '#i18n';
import type { AnalyticsEventMap, AnalyticsEventName } from './events';

const alyt = createAnalytics();
/** Calls made before the service has loaded. null means that nothing is counted. */
let waiting: (() => void)[] | null = null;
let isReady = false;

function send(call: () => void): void {
  if (isReady) {
    call();
  } else {
    waiting?.push(call);
  }
}

export function track<Name extends AnalyticsEventName>(
  name: Name,
  facts: AnalyticsEventMap[Name],
): void {
  send(() => alyt.track(name, { ...facts }));
}
export function countPage(name: string, facts: { language: Language }): void {
  send(() => alyt.page(name, { ...facts }));
}

/** From now on calls are kept, until the service is there to receive them. */
export function expectService(): void {
  waiting ??= [];
}
export function addService(plugin: AnalyticsPlugin): void {
  alyt.addPlugin(plugin);
  isReady = true;
  for (const call of waiting ?? []) {
    call();
  }
  waiting = null;
}
/** The service could not load, or an ad blocker stopped it. The game goes on without. */
export function giveUp(): void {
  waiting = null;
}
