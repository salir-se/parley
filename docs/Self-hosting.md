# Hosting Parley yourself

Choose one way: a single Bun server, Docker or Cloudflare. Parley needs its own domain or subdomain, because it uses the root path. A static web server isn't enough, since online games, replays and scores need `/api/`.

## Bun and SQLite

```sh
bun run build
PUBLIC_ORIGIN=https://play.example.org PARLEY_DB=/srv/parley/data/parley.sqlite bun src/server/start.mjs
```

Run it as an unprivileged user that can write to the database folder. Put a proxy with HTTPS in front and forward the whole site to `127.0.0.1:3000`. With Caddy:

```caddyfile
play.example.org {
    reverse_proxy 127.0.0.1:3000
}
```

| Variable | Default | Meaning |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | Address to listen on. The container uses `0.0.0.0`. |
| `PORT` | `3000` | Port |
| `PUBLIC_ORIGIN` | `http://localhost:3000` | The exact address players use, without a path |
| `PARLEY_DB` | `data/parley.sqlite` | Database file, relative to the project folder |

`/healthz` answers `ok` when the server and database work.

## Docker

```sh
PUBLIC_ORIGIN=https://play.example.org docker compose -f infra/docker/compose.yaml up -d --build
```

The port is open on this computer only, so you still need a proxy. Games are kept in the `parley-data` volume.

## Cloudflare Workers and D1

`wrangler.toml` belongs to the salir account. Replace it with a copy of `infra/cloudflare/wrangler.example.toml`, then:

```sh
bun run build
wrangler d1 create parley
# Put the database ID in wrangler.toml before you continue.
wrangler d1 migrations apply parley --remote
wrangler deploy
```

The build reads `.openai/hosting.json`, which is left over from the first site. The project ID in it gives no access.

## Before you invite people

- **Limit requests.** The Bun server has no rate limit of its own, so add one for `/api/` in your proxy. The salir setup on Cloudflare allows 300 requests a minute per IP address.
- **Keep keys out of logs.** In GPT matches, the player's OpenAI key passes through your server. Don't log request bodies or cookies. This mode needs HTTPS and access to `api.openai.com`; Free AI needs `openrouter.ai`.
- **Run one instance** per database file.
- **Back up** before upgrades. Stop the server and copy the database folder, or use a SQLite backup tool.
- **Test it.** Play an online duel in two separate browser profiles.

## Moving games from another copy

The importer copies scores and saved games from a trusted SQLite file into a **new** one. Open rooms and linked devices are not copied, so let active matches finish first.

```sh
bun scripts/import.mjs /private/source.sqlite /private/new-parley.sqlite
```

Check the row counts it prints, then point `PARLEY_DB` at the new file. If an import fails, choose a new filename before you try again.

Players are recognised by an ID stored in their browser for one address. On a new domain they start fresh, even if you moved the database. Never commit a database backup.
