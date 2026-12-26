# For coding agents

- How the code is organised: [docs/Code.md](docs/Code.md). Use Bun for everything, and run `bun run verify` and `bun run test` after a change.
- Statistics follow [docs/Analytics.md](docs/Analytics.md), also where PostHog's own guides say otherwise: no cookies, no identified players, no screen recordings, and only the events in `events.yaml`.
- The PostHog dashboard is code: change `infra/posthog/dashboard.yaml`, never the dashboard itself. See [docs/Dashboard.md](docs/Dashboard.md).

<!-- posthog:setup:start -->
## PostHog

This folder sends data to PostHog project 418172 on https://eu.posthog.com, set in `posthog.json`. Start PostHog tasks with these commands:

- Adding tracking for a new feature: `hog skills read instrument-product-analytics`
- Feature flags and experiments: `hog skills read instrument-feature-flags`, `hog skills read instrument-experiments`
- Debugging errors (error tracking): `hog skills read instrument-error-tracking`
- Logs, metrics, and tracing (APM): `hog skills read instrument-logs`, `hog skills search metrics`, `hog skills read instrument-tracing`
- Querying data from other tools (data warehouse): `hog skills read instrument-data-warehouse`
- Tracking how agents use an MCP server (MCP analytics): `hog skills read instrument-mcp-analytics`
- Checking metrics or answering product questions: `hog query run "<HogQL>"` (see `hog skills search query data` for how to write HogQL)
- Sending PostHog's browser requests through the app's own domain (reverse proxy): `hog skills read instrument-reverse-proxy`
- Anything else: `hog skills search <keywords>`
<!-- posthog:setup:end -->
