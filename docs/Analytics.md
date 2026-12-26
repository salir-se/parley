# Statistics

Parley counts how the game is played with [PostHog](https://posthog.com), through [Alyt](https://github.com/mathematic-inc/alyt). Nothing is counted unless a site has a PostHog project.

| File in `src/web/analytics/` | Job |
| --- | --- |
| `events.yaml` | The list of events and what each one says |
| `events.ts` | Their types, written by `bun run events`. Never edit it by hand |
| `watch-game.ts` | Turns changes of the game into events: matches, turns and screens |
| `watch-links.ts` | Counts followed links and film starts, on every page |
| `start.ts`, `page.ts` | Start the counting in the game, and on the pages around it |
| `analytics.ts` | `track()`, through Alyt. Keeps events until the service has loaded |
| `provider.ts` | The only file that knows PostHog. Replace it to use another service |
| `privacy.ts` | Who isn't counted, and what is removed from addresses |

## The dashboard

[The dashboard](Dashboard.md) shows what we look at, and why. It is kept as code in `infra/posthog/dashboard.yaml`: `bun run dashboard apply` puts it in PostHog. If you rename an event or one of its facts, a test tells you which chart needs it.

## Rules

- No cookies, browser storage or identified people. Never send a name, nickname, Parley ID, room code or key: the Parley ID opens a player's saved games.
- No screen recordings, heatmaps or automatic capture of clicks: they could pick up nicknames and room codes.
- PostHog adds one thing itself: how long a page was open and how far it was scrolled (`$pageleave`). Any other event has to be in `events.yaml`. If it says something new about players, change `src/pages/privacy.ts` too.
- Players with "Do Not Track", Global Privacy Control or the box on the privacy page are not counted.
- `analytics.js` is a file of its own that loads a few seconds after the game, so it never delays the start. Somebody who leaves the game sooner is not counted.

## Which project gets the events

`scripts/deploy.ts` has the public key and address for each site. Only staging has one. For another build, set both:

```sh
VITE_POSTHOG_PROJECT_TOKEN=phc_… VITE_POSTHOG_HOST=https://eu.i.posthog.com bun run build
```

In PostHog, turn on **Settings → Project → Web analytics → Enable cookieless tracking**. PostHog throws the events away otherwise.

## Alyt versions

`@alyt/core` stays at 0.1.3 and `@alyt/plugin-posthog` at 0.1.2. The next releases, 0.1.4 and 0.1.3, were published without their compiled files and can't be imported. Check for a `build/` folder before upgrading.
