# Moving Parley to TypeScript

The code moves one layer at a time, and the game stays playable after each step.

| Step | Part | Status |
| --- | --- | --- |
| 1 | Folders: nothing but configuration in the project root | Done |
| 2 | Rules engine, `src/engine/` | Done |
| 3 | Server, pages and scripts | Done |
| 4 | Game texts: `words`, `dialogue`, `cardwords`, `rules`, `guide` | Next |
| 5 | Screens: `src/web/ui.js`, as React components | To do |
| 6 | Tests | To do |

React code follows the skill in `.agents/skills/thin-react-architecture/`.

## Rules for converted code

- `bun run verify` must pass. It runs Bun's own `bun check`, `bun lint` and `bun fmt`, set up in `bunfig.toml` and `tsconfig.json`. No other tools are needed.
- No `any`, no `!`. Read list items the rules guarantee with `at()`, which fails loudly.
- `MatchState` holds both players' secrets. `MatchView` is what one player may see. Only a view may leave the server.
- Recorded matches replay from their random numbers, so never change the order of random draws in `src/engine/`.

`src/engine/browser-globals.ts` hands the rules to the parts that are still plain scripts. Delete it after step 5.
