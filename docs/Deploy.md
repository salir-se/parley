# Deploying Parley

| Environment | Address | Worker | D1 database | Trigger |
| --- | --- | --- | --- | --- |
| Staging | https://parley.salir.one | parley-staging | parley-staging | Push to `main` |
| Production | https://parley.salir.se | parley | parley | Tag such as `v10.0.0` (tags containing `-` do not deploy) |

Both live in the Salir Cloudflare account. Configuration is in `wrangler.toml`. Each deploy applies pending
migrations, uploads the Worker and checks the live site. Migrations run before the new code, so keep them
backward compatible.

## Local tools and secrets

Setup follows the salir repo: mise pins the tools and loads sops-encrypted secrets with the age key in `.secrets/`.

```sh
install -D -m 600 ~/github/salir/.secrets/mise-age.txt .secrets/mise-age.txt   # new machine only
mise trust && mise install
bun install
mise run start    # http://localhost:3000
mise run test     # three quick suites
mise run smoke    # plays 35 matches in Chromium, checking every turn
mise -E staging exec -- sops edit .env.salir-one.json   # change the staging token
```

Staging is the default environment. `.env.salir-one.json` (staging) and `.env.salir-se.json` (production) each
hold `CLOUDFLARE_API_TOKEN`. Unlike in salir, they are not committed, because this repository is public.

The smoke test needs a browser once: `bunx playwright-core install chromium`. Set `CHROMIUM_PATH` to use another
Chromium, `SMOKE_SHOTS=<folder>` to save screenshots, or `SMOKE_URL=https://parley.salir.one/ SMOKE_WORKERS=2` to
test staging.

## First-time setup

1. Create Parley's own tokens, one per environment, with OpenTofu. It borrows salir's master token and state
   storage from `~/github/salir` (set `SALIR_DIR` if it is elsewhere).

   ```sh
   mise run tofu init
   mise run tofu plan    # expect 2 to add
   mise run tofu apply
   mise run tofu save    # writes both tokens to the encrypted files
   ```

   Each token can edit Workers and D1 across the account, because Cloudflare cannot narrow those further. Zone
   access is limited to that environment's domain. They expire on 2027-12-24.
2. Create the databases and copy each ID into `wrangler.toml`.

   ```sh
   mise -E staging exec -- wrangler d1 create parley-staging
   mise -E production exec -- wrangler d1 create parley
   ```

3. Save the tokens in the encrypted files and run `mise run deploy:staging`. The first deploy attaches the domain and its
   certificate. Play an online duel in two browser profiles before running `mise run deploy:production`.
4. For automatic deploys, create the GitHub environments `staging` and `production`. Give each its own
   `CLOUDFLARE_API_TOKEN` secret, and require a reviewer on production. Then set the repository variable
   `PARLEY_DEPLOY_ENABLED` to `true`.

## Behaviour to know about

- `/api/*` allows 300 requests a minute per IP address. `HIDE_FROM_SEARCH` in `wrangler.toml` decides whether search engines may read a site.
- Moving from the chatgpt.site address starts players fresh: their history is tied to browser storage there.
- Pages are compressed at build time and stored as static files in `dist/cloudflare/`, so the Worker only passes them on. The site's address is written into them, so `scripts/deploy.ts` sets `PARLEY_ORIGIN` before it builds. Running `wrangler deploy` by hand would build for no address, and fail.
- To undo a release, run `mise -E production exec -- wrangler rollback --env production`. This does not undo migrations.

## Search, AI assistants and link previews

- `/en`, `/sv` and `/ru` are the game. A bare `/` picks the saved or browser language. `/en/learn` and its pages answer real sales questions.
- `/en/film` shows our films from YouTube. They are listed in `src/pages/films.ts`, with the talk pages that show them too. `bun scripts/subtitles.ts <folder>` writes the Swedish and Russian subtitle files for YouTube. A new film needs a cover, `src/web/assets/film-<key>.webp`: run `scripts/art/avif.sh` after adding it. The films themselves are made from [`films/`](../films/README.md).
- Edit the text in `src/pages/content.ts`. The build writes the pages, `sitemap.xml`, `robots.txt` and `llms.txt`.
- `CHROMIUM_PATH=… bun scripts/art/share.ts` redraws the preview pictures. They stay JPEG, because some chat apps can't show newer formats.
- After adding or changing a WebP picture, run `scripts/art/avif.sh` to make its smaller AVIF twin.
- Staging is open to search engines and AI assistants, because it is the only public site so far. When production goes live, set `HIDE_FROM_SEARCH = "yes"` for staging.
- After the first production release, add `parley.salir.se` to Google Search Console and Bing Webmaster Tools and submit `/sitemap.xml`.
- Check Cloudflare's managed robots.txt setting for the zone: it can add rules for AI crawlers in front of ours.
