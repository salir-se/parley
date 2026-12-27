<div align="center">

<img src="src/web/assets/icon.png" width="72" alt="Parley logo: a gold star">

# Parley

**A free card game for practising sales negotiation, one quick talk at a time.**

Every card is something you could say to a customer. Play the seller or the buyer, against the computer or a friend, in English, Swedish or Russian.

[![Tests](https://github.com/salir-se/parley/actions/workflows/deploy-staging.yml/badge.svg?branch=main)](https://github.com/salir-se/parley/actions/workflows/deploy-staging.yml)
[![Bun 1.5](https://img.shields.io/badge/Bun-1.5-edc681)](package.json)
[![Languages: EN, SV, RU](https://img.shields.io/badge/languages-EN_·_SV_·_RU-2a7472)](#documentation)
[![License: MIT](https://img.shields.io/badge/license-MIT-edc681)](LICENSE)

### [▶ Play it now](https://parley.salir.one)

[Quick start](#quick-start) · [How to play](docs/Parley-Rules-EN.md) · [Host it](docs/Self-hosting.md) · [How it works](#how-it-works) · [Contribute](.github/CONTRIBUTING.md)

<img src="docs/media/demo.webp" width="860" alt="A match from start to finish: read the story, pick a card, hear the buyer's answer, plan ahead in What if?, and sign the deal">

</div>

## Why Parley?

Good sales talks come down to habits: ask before you talk price, show proof, stay calm, know when to walk away. Most people learn them from a book or a course, or by losing real deals.

Parley turns them into a game you can play in a coffee break. You pick a line, the other side answers, and you see at once what it did to trust and risk. Nobody lectures you. The good habits are simply the ones that win.

## What you get

- **20 real situations in 84 stories.** The customer wants a discount, goes quiet, was overcharged or has a cheaper offer.
- **100 different cards.** Each has its own line, effect and picture. 12 luck cards can go either way.
- **A planner called What if?** Guess your next move, then see how the talk is likely to go, up to five turns ahead.
- **Four ways to play.** Against the computer, online with a friend, two people on one screen, or watch two AIs.
- **Replays and a leaderboard.** Watch any match again and share your score.
- **Nothing to install or sign up for.** It runs in the browser, on phones too.

## Quick start

**Just want to play?** Open [parley.salir.one](https://parley.salir.one) and press **Play now**. This is the test site, so scores and saved games there may be reset.

**Run it yourself.** You need [Bun](https://bun.sh) 1.5 or later.

```sh
git clone https://github.com/salir-se/parley.git
cd parley
bun install
bun run start
```

You should see:

```text
Parley ready at http://localhost:3000
```

Open that address and press **Play now**. There are no keys and no settings.

Games are saved in `data/parley.sqlite`. Stop the server with Ctrl+C, and delete the `data` folder to start fresh.

<details>
<summary>Run it with Docker instead</summary>

```sh
docker compose -f infra/docker/compose.yaml up -d --build
```

Then open <http://localhost:3000>. To stop it and keep your games, run the same command with `down`. `down -v` also deletes them.

</details>

## Your first match

1. **Read the story.** It says who you are, what you're selling and what the other side worries about.
2. **Ask first.** Play a card from **Ask** to find a clue about the buyer.
3. **Show proof, then talk price.** Four lights tell you what's missing: Proof, Price, Trust and Calm.
4. **Sign.** When all four are lit, ask for a yes.

Want more?

- **Watch our films:** [The Question I Never Asked](https://parley.salir.one/en/film), three minutes about a lost deal, and three short ones.
- **Play a friend:** choose **More ways to play**, start an online duel and send the link.
- **Practise one situation:** pick one of the [64 tricky sales talks](https://parley.salir.one/en/learn), read the short answer, then play it.

## Is it for you?

**A good fit if** you sell, buy, freelance or run a small business and want to practise in a few spare minutes, or you want a warm-up for a sales workshop.

**Look elsewhere if** you need certified training, progress reports for a team, or free-form conversation. You choose from cards; you don't type your own lines. Winning odds in the game aren't real sales statistics.

## How it works

```mermaid
flowchart LR
  P["Player's browser<br>game rules and screens"] -->|"saved games, online moves, scores"| W["Parley server<br>checks every online move"]
  W --> D[("SQLite or<br>Cloudflare D1")]
  W -.->|"optional AI, player's own key"| A["OpenAI or OpenRouter"]
```

- **One set of rules.** The browser and the server run the same engine, so an online move can't break the rules, and you never receive your opponent's hidden cards.
- **One small server.** The same code runs on Bun with SQLite, or on Cloudflare Workers with D1. The server itself uses no packages.
- **The computer opponent is local.** It needs no AI service.

| Folder or file | What's in it |
| --- | --- |
| `src/engine/` | The rules, stories, cards and computer player, in TypeScript |
| `src/web/` | The screens in React, their texts, and pictures in `assets/` |
| `src/i18n/` | English, Swedish and Russian |
| `src/server/` | Online rooms, saved games, leaderboard, optional AI, standalone server |
| `src/pages/` | The "what to say" pages and link previews |
| `src/db/` | Database setup, in order |
| `scripts/` | Build, development server, deploy, import and picture tools |
| `tests/` | All tests |
| `infra/` | Docker, and Cloudflare access tokens |

## Privacy and security

The [privacy page](https://parley.salir.one/en/privacy) has the full story. In short:

- There are no accounts or ads. On our own site, PostHog counts how the game is played, without cookies or anything that says who you are. Your own copy counts nothing unless you give it a PostHog project ([how](docs/Analytics.md)). A random ID in your browser links you to your saved games.
- The server stores matches, plus any scores and nicknames you choose to share. An online room closes after 24 hours. Saved games and scores have no automatic end date.
- The film page loads YouTube only after someone presses play.
- Free AI and GPT matches are optional. The game state goes to OpenRouter or OpenAI through the Parley server, using your own account. The server doesn't store your key.
- Found a security problem? Please [follow these steps](.github/CONTRIBUTING.md#security-problems) and leave the details out of public issues.

## Good to know

- A native speaker hasn't checked the newest Swedish and Russian texts yet.
- Free AI and GPT matches have been tested with stand-ins, not with a real account.
- Scores from matches against the computer are for practice. A player could fake them.

## Documentation

| I want to… | Read |
| --- | --- |
| Learn the rules | [English](docs/Parley-Rules-EN.md) · [Svenska](docs/Parley-Regler-SV.md) · [Русский](docs/Parley-Rules-RU.md) |
| Know what to say to a customer | [64 tricky sales talks](https://parley.salir.one/en/learn) |
| Host my own copy | [Self-hosting](docs/Self-hosting.md) |
| Deploy to salir's Cloudflare | [Deploying](docs/Deploy.md) |
| Change the game | [Contributing](.github/CONTRIBUTING.md) |
| Share a film | [Film page](https://parley.salir.one/en/film) |
| Make our films again | [Films](films/README.md) |

## Getting help and taking part

Questions, bugs and ideas are welcome in [GitHub Issues](https://github.com/salir-se/parley/issues). Better Swedish and Russian wording is especially useful. See [CONTRIBUTING.md](.github/CONTRIBUTING.md) to get started.

Parley is developed by [salir.one](https://salir.one) (Your AI sales automation).

## License

[MIT](LICENSE): use, change and share it freely, as long as you keep the license text. The fonts have their own open licenses: [DM Sans](src/web/assets/DM-Sans-OFL.txt) and [Fraunces](src/web/assets/Fraunces-OFL.txt).

---

**Closed a deal?** [Play another](https://parley.salir.one), send a friend the link, or tell us which sales talk we should add next.
