# Parley

A two-sided negotiation card game in English, Swedish and Russian. This package contains the published v10 game, an added standalone server, deployment examples and shareable trailers.

**Source snapshot** — v10, commit `5e1aa07a64e07d69a5d88ada8057550a0397ce1c`. The original game files and tests are included. The export extends package.json and .gitignore for self-hosting. It has no production data, API keys, Git history or service credentials. The existing site is unchanged.

**Salir hosting** — staging is parley.salir.one and production is parley.salir.se, both on Cloudflare. See [docs/Deploy.md](docs/Deploy.md).

## Run locally

Use Bun 1.5 and run these commands from the extracted Parley folder. The game has no external runtime dependencies.

```sh
bun run start
```

Open [http://localhost:3000](http://localhost:3000). This builds the Worker, applies pending schema migrations and runs the persistent HTTP server. The first launch creates `data/parley.sqlite`. Use the exact origin shown in the terminal for browser requests. Keep the database on durable storage.

For the original temporary development environment, run `bun run dev` and open [http://127.0.0.1:3000](http://127.0.0.1:3000). That server uses in-memory SQLite and resets after each restart.

## Host it yourself

Choose one deployment path. Serve the app at the root of one origin. The frontend calls /api/room, /api/library, /api/results and /api/ai on the same origin. A static web server alone cannot run these features.

### Single server using Bun and SQLite

Build once, then run the service as an unprivileged user under your process manager. Give that user write access to the database directory.

```sh
bun run build
PUBLIC_ORIGIN=https://play.example.org PARLEY_DB=/srv/parley/data/parley.sqlite bun hosting/start.mjs
```

Replace the example domain. Terminate HTTPS at your proxy and forward the full site, including /api/, to 127.0.0.1:3000. Preserve the browser Origin and cookies. For example, a Caddy site block can be as short as

```caddyfile
play.example.org {
    reverse_proxy 127.0.0.1:3000
}
```

| Variable | Default | Meaning |
| --- | --- | --- |
| HOST | 127.0.0.1 | Listener address. The container uses 0.0.0.0 internally. |
| PORT | 3000 | Service port |
| PUBLIC_ORIGIN | http://localhost:3000 | Exact browser scheme, host and optional port, without a path. Adjust it if you change ports. |
| PARLEY_DB | data/parley.sqlite | Local SQLite path, resolved from the project root |

Run one instance with a local database volume. Keep the database, backups and logs away from the public web root. Stop the service and copy the database directory for a consistent offline backup, or use a SQLite backup tool. Back up before upgrades. Check /healthz on the Bun adapter and run an online duel in two separate browser profiles after rollout.

### Docker Compose

```sh
docker compose up -d --build
```

For an HTTPS proxy, use `PUBLIC_ORIGIN=https://play.example.org docker compose up -d --build`. The host port listens only on loopback. The named volume parley-data stores /data/parley.sqlite. Preserve that volume when replacing containers. The build excludes the promo directory. The Docker and Cloudflare configurations are templates. Only the standalone path was run in the export environment.

### Cloudflare Workers and D1

The original service is a Worker with one D1 binding named `DB`. A prebuilt entry point is in `dist/server/index.js`. It includes the web assets. Use your own Cloudflare account, a configured Wrangler CLI and a fresh D1 database. The tracked wrangler.toml targets the Salir account, so replace it with a copy of wrangler.example.toml. Create the database, put its ID in wrangler.toml and adjust the Worker name if needed.

```sh
bun run build
wrangler d1 create parley
# Set database_id in wrangler.toml before the remaining commands.
wrangler d1 migrations apply parley --remote
wrangler deploy
```

Use the **drizzle** SQL files in order, exactly once. The existing .openai/hosting.json is retained as build input for the original site. Its project ID does not grant access. Wrangler deployment uses your own configuration. Do not mix the standalone migration ledger with D1 migration tracking.

## Moving data

The live v10 database has six application tables. The ZIP includes their schema. A fresh installation starts with no players, games or scores. Obtain an authorized database backup separately if you need historical data. Keep it private. Do not commit the backup to the repository or distribute it with this package.

For a trusted v10 SQLite snapshot containing all migrations, the optional import below creates a **new** file. If you have SQL, restore it into a separate SQLite file first and check the schema. Run the import before booting the destination service.

```sh
bun hosting/import.mjs /private/source.sqlite /private/new-parley.sqlite
```

The importer copies results and replay_library, including opted-in public replays, with original ownership IDs. It omits rooms, replay_seats, replay_codes and replay_devices. Let active matches finish first. Confirm the reported row counts, then set PARLEY_DB to the new path. A failed import may leave an empty destination database. Choose a new filename before retrying.

**Changing domains also changes browser storage.** Player history uses a random browser owner ID or a linked-device credential. Restoring database rows alone will not give a new browser access to those private games. Plan an authenticated account migration separately or start fresh. Keep the old site available during transition. Do not put player IDs, API keys or pairing codes in public links.

## AI, privacy and operations

Human vs AI and the observer demo work with the local rules engine. The optional model mode in ai.js uses the player's own OpenAI API key for GPT-5.4 mini. No server-wide key is bundled. HTTPS, same-origin cookies and outbound access to api.openai.com are required for hosted model play. The key passes through your server. Avoid request-body and cookie logging. Apply appropriate access and rate controls before inviting the public. The application does not carry over any platform-level access restrictions.

## Verify the package

```sh
bun run test
bun run test:hosting
```

The original suite covers the game, UI rendering, scoring, multiplayer, replay privacy and simulated model calls. The hosting smoke test creates a room, joins a guest, plays a card, restarts the server and checks the room and recording. It uses a temporary database. No paid model calls are needed.

## Project map

| Path | Contents |
| --- | --- |
| web/ | Client, game rules, scenarios, dialogue, fonts, licenses and original illustrations |
| server.js, archive.js, results.js, ai.js | Worker routing, multiplayer, saved games, leaderboard and optional AI |
| drizzle/ | Three ordered SQL migrations |
| build.mjs, dist/ | Build script and ready-to-run Worker bundle |
| dev.mjs, db.mjs | Original in-memory development server and test database |
| hosting/ | Added Bun adapter, persistent SQLite setup, restart test and optional record importer |
| docs/ | Standalone player rules in three languages. The in-game guide reflects the current UI. |
| promo/ | Invitation copy, three MP4s and editable trailer source. See promo/README.md for changing the QR destination. |
