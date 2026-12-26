// PostHog, behind Alyt's plugin interface. The build makes this a file of its own, which the game
// fetches once it has settled. To use another service, replace this file only.
import type { AnalyticsPlugin } from '@alyt/core';
import { posthog } from '@alyt/plugin-posthog';
import type { CaptureResult, PostHog } from 'posthog-js';
import client from 'posthog-js/dist/module.slim';

import { cleanProperties, mayCount } from './privacy';

const withoutPrivateParts = (event: CaptureResult | null): CaptureResult | null =>
  // Asked every time, so that the box on the privacy page works at once, in every tab.
  event && mayCount({ storage: localStorage, navigator })
    ? { ...event, properties: cleanProperties(event.properties) }
    : null;

/**
 * Counts without cookies or browser storage, and only what we ask it to. The one thing it adds
 * itself is how long a page was open and how far down somebody read.
 */
export function connect(): AnalyticsPlugin {
  const apiKey = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN ?? '';
  const apiHost = import.meta.env.VITE_POSTHOG_HOST ?? '';
  client.init(apiKey, {
    api_host: apiHost,
    defaults: '2026-08-30',
    // Needs "Enable cookieless tracking" in the PostHog project, which drops the events otherwise.
    cookieless_mode: 'always',
    person_profiles: 'never',
    autocapture: false,
    rageclick: false,
    capture_pageview: false,
    capture_pageleave: true,
    capture_performance: false,
    capture_dead_clicks: false,
    capture_exceptions: false,
    capture_heatmaps: false,
    disable_session_recording: true,
    disable_surveys: true,
    disable_external_dependency_loading: true,
    advanced_disable_flags: true,
    property_denylist: ['$timezone', '$timezone_offset'],
    before_send: withoutPrivateParts,
  });
  // The slim build is the same client without extras, but its types are declared separately. The
  // plugin only calls capture(), identify() and reset().
  return posthog({ apiKey, apiHost, client: client as unknown as PostHog });
}
