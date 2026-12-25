# Contributing to Parley

Thanks for helping. Bug reports, better wording and new ideas are all useful.

Parley uses the [MIT license](../LICENSE), and your contribution will too. Before a large change, please open an issue so we can agree on it first.

## Report a bug

[Open an issue](https://github.com/salir-se/parley/issues) with what you did, what happened and what you expected. Add your browser, language and a screenshot if you can.

## Security problems

Please don't describe a security problem in a public issue. Open an issue that only says you'd like to report one, and a maintainer will arrange a private way to talk.

## Change the code

You need [Bun](https://bun.sh) 1.5 or later.

```sh
bun run dev      # http://127.0.0.1:3000, forgets everything when it stops
bun run start    # http://localhost:3000, keeps games in data/
```

With `dev`, changes in `src/web/` appear when you reload the page. For any other change, restart it.

Parley is [moving to TypeScript](../docs/TypeScript.md) step by step. Before you send a `.ts` change, run `bun run verify`: it type checks, lints and checks the formatting with Bun's own tools. `bun fmt` and `bun lint --fix` repair most problems.

## Run the tests

| Command | What it protects |
| --- | --- |
| `bun run test` | Rules, cards, scoring, texts, search pages, links in the docs |
| `bun run test:hosting` | The server, online rooms and saved games after a restart |
| `bun run test:cloudflare` | The same on Cloudflare's local runtime. The only command that also needs Node.js, 22 or later |
| `bun run test:smoke` | Real matches in a browser, checked turn by turn |

`bun test ./tests/cards.test.ts` runs one part of the first suite. Run `bun run build` before it.

The browser test needs two extra steps the first time:

```sh
bun install
bunx playwright-core install chromium
```

None of the tests use a paid AI service.

## Write for the game

- Players are busy adults who want fun, not a lesson. An 11-year-old should be able to follow every sentence.
- Every text exists in English, Swedish and Russian. Translate the meaning, not the words.
- Cards are lines people would really say.
- The game should reward good habits, such as asking before talking price.

## Send your change

1. Create a branch and keep the change small.
2. Run the tests.
3. Open a pull request that says what changes for the player.

To record the README demo again, see `scripts/art/record-demo.mjs`.
