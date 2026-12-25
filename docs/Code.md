# How the code is organised

Everything is strict TypeScript, checked by Bun's own tools. The screens are React components.

| Folder | What it does | May use |
| --- | --- | --- |
| `src/engine/` | The rules, stories, cards and computer player | Nothing else |
| `src/i18n/` | Texts in three languages, with [Kotori](https://github.com/tylim88/Kotori) | Nothing else |
| `src/web/texts/` | Every word players read that more than one screen needs, as pure functions | Engine, i18n |
| `src/web/game/` | What is on screen, commands, saving, online rooms, AI matches. No React | Texts, engine |
| `src/web/parts/` | Small components that several screens share | Game, texts |
| `src/web/screens/`, `src/web/dialogs/` | What players see | All of the above |
| `src/server/` | Rooms, archive, leaderboard and AI requests | Engine |
| `src/pages/` | Pages for search engines and people without JavaScript | Engine |

Code follows the skills in `.agents/skills/`: `elegant-code` everywhere, and `thin-react-architecture` for the screens. The workflow in `.claude/workflows/elegant-code.js` applies the first one to the whole project and reviews the result.

## The screens

- `src/web/game/app.ts` owns everything on screen, in one value. Components read it and never change it themselves.
- Commands such as `playChosenCard()` or `openRoom()` change it. A button calls one command.
- State that only one component needs, such as a typed code, stays in that component.
- Effects connect to something outside React: timers, the online room, the size of the window. They never start work that a click should start.
- `persistence.ts` saves the match whenever it changes, so no command has to remember to.
- `data-act` marks what a control does. The browser tests and the demo recorder find controls by it, so keep the names.

## Texts

- `d({ en, sv, ru })` defines a text. A missing language or a wrong `{{variable}}` is a type error.
- Components use `t` from `useT()`. Functions that put texts together take `t` as their first argument. Only code outside React uses `r`.
- Keep a text next to the component that shows it. Shared ones live in `src/web/texts/`.
- Kotori has no plural forms or number formats. Use `Intl.PluralRules` and `Intl.NumberFormat`, because Russian has three plural forms.
- The address decides the language, then the player's saved choice.
- Kotori's version is pinned, and only `src/i18n/` imports it, so it can be replaced in one place.
- Story texts in `src/engine/story-list.ts` hold their languages in one string, English|Swedish|Russian. The "what to say" pages keep theirs in `src/pages/content.ts`.

## Rules

- `bun run verify` must pass. It runs `bun check`, `bun lint` and `bun fmt`, set up in `bunfig.toml` and `tsconfig.json`. No other tools are needed.
- No `any`, no `!`. Read list items the rules guarantee with `at()`, which fails loudly.
- `MatchState` holds both players' secrets. `MatchView` is what one player may see. Only a view may leave the server.
- Recorded matches replay from their random numbers, so never change the order of random draws in `src/engine/`.
- Mode numbers, card numbers and the short field names in a match are saved in players' browsers and in the database. They can never change.
