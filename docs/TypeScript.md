# Moving Parley to TypeScript

The code moves one layer at a time, and the game stays playable after each step.

| Step | Part | Status |
| --- | --- | --- |
| 1 | Folders: nothing but configuration in the project root | Done |
| 2 | Rules engine, `src/engine/` | Done |
| 3 | Server, pages and scripts | Done |
| 4 | Game texts: `words`, `dialogue`, `cardwords`, `rules`, `guide` | Next |
| 5 | Screens: `src/web/ui.js`, as React components | To do |
| 6 | Tests | Done. `tests/support/plain-scripts.ts` still runs the screens as text until step 5 |

React code follows the skill in `.agents/skills/thin-react-architecture/`. All code follows `.agents/skills/elegant-code/`. The workflow in `.claude/workflows/elegant-code.js` applies that skill to the whole project, one agent per area, and then reviews the result.

## Texts

The screens use [Kotori](https://github.com/tylim88/Kotori) for English, Swedish and Russian.

- English is the primary language. A missing translation or a wrong `{{variable}}` is a type error.
- Keep a text next to the component that shows it. Shared words, such as card names, live in `src/i18n/`.
- Components use `t` from `useT()`. Use `r` only outside React.
- Kotori has no plural forms or number formats. Use `Intl.PluralRules` and `Intl.NumberFormat`, because Russian has three plural forms.
- Kotori does not remember the language. The address decides it, then the player's saved choice.
- The version is pinned, and only `src/i18n/` imports the package, so it can be replaced in one place.
- The "what to say" pages are built without React and keep their texts in `src/pages/content.ts`.

## Rules for converted code

- `bun run verify` must pass. It runs Bun's own `bun check`, `bun lint` and `bun fmt`, set up in `bunfig.toml` and `tsconfig.json`. No other tools are needed.
- No `any`, no `!`. Read list items the rules guarantee with `at()`, which fails loudly.
- `MatchState` holds both players' secrets. `MatchView` is what one player may see. Only a view may leave the server.
- Recorded matches replay from their random numbers, so never change the order of random draws in `src/engine/`.

`src/engine/browser-globals.ts` hands the rules to the parts that are still plain scripts. Delete it after step 5.
