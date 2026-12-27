# How the code is organised

Everything is strict TypeScript, checked by Bun's own tools. The screens are React components.

| Folder | What it does | May use |
| --- | --- | --- |
| `src/engine/` | The rules, stories, cards and computer player | Nothing else |
| `src/i18n/` | Texts in three languages, with [Kotori](https://github.com/tylim88/Kotori) | Nothing else |
| `src/web/texts/` | Every word players read that more than one screen needs, as pure functions | Engine, i18n |
| `src/web/game/` | What is on screen, commands, saving, online rooms, AI matches. No React | Texts, engine |
| `src/web/analytics/` | What we count, and the one file that knows PostHog | Game, texts |
| `src/web/parts/` | Small components that several screens share | Game, texts |
| `src/web/screens/`, `src/web/dialogs/` | What players see | All of the above |
| `src/server/` | Rooms, archive, leaderboard and AI requests | Engine |
| `src/pages/` | Pages for search engines and people without JavaScript | Engine |
| `films/` | The words, voices, pictures and scripts [our films](../films/README.md) are made from | Nothing else |

Code follows the skills in `.agents/skills/`: `bun-first-elegant-typescript` everywhere, and `thin-react-architecture` for the screens. The workflow in `.claude/workflows/elegant-code.js` applies the first one to the whole project and reviews the result.

## The screens

- `src/web/game/app.ts` owns everything on screen, in one value. Components read it and never change it themselves.
- Commands such as `playChosenCard()` or `openRoom()` change it. A button calls one command.
- State that only one component needs, such as a typed code, stays in that component.
- Effects connect to something outside React: timers, the online room, the size of the window. They never start work that a click should start.
- `persistence.ts` saves the match whenever it changes, so no command has to remember to.
- A `.tsx` file only shows things. What it needs sits next to it: texts, data and constants in `Name.config.ts`, styles in `Name.styles.ts`. `tests/structure.test.ts` checks this.
- The type of a component's props stays in its file, right above it. Types that several files need go into a `types.ts`.
- A loop shows one element or one component. If the item has parts of its own, it gets a name. Use a stable key when items can come and go, and an index only for lists that never change.
- `data-act` marks what a control does, and `data-part` names a part the tests look inside. The browser tests and the demo recorder find controls by it, so keep the names.

## Styles

- Styles are written with [Panda CSS](https://panda-css.com) and follow its skills in `.agents/skills/`. Panda reads them at build time, so a value it can't see in the code produces no CSS.
- A component's styles are in `Name.styles.ts` next to it. Looks that many screens share are recipes in `src/web/theme/recipes/`, imported from `#recipes`. A screen's own styles always win over a recipe.
- The rest of `src/web/theme/` holds colours and fonts (`tokens.ts`), screen widths and states (`conditions.ts`), movement (`keyframes.ts`), and plain elements and the footer (`global.ts`). After changing any of it, run `bunx panda codegen`.
- `src/styled-system/` is generated. Never edit it, and don't commit it.
- `src/pages/page.css` styles the "what to say" pages, which are built without React or Panda.

## Imports

| Alias | Means |
| --- | --- |
| `#engine`, `#engine/…`, `#i18n`, `#css`, `#recipes` | The modules used almost everywhere. `#css` is Panda's `css`, `cva` and `cx` |
| `@/…` | `src/web/…` |
| `~/…` | The project folder |

Use `./` for files in the same folder. `../` is not used, and a test checks that.

## Texts

- `d({ en, sv, ru })` defines a text. A missing language or a wrong `{{variable}}` is a type error.
- Components use `t` from `useT()`. Functions that put texts together take `t` as their first argument. Only code outside React uses `r`.
- Keep a text in the `.config.ts` file of the component that shows it. Shared ones live in `src/web/texts/`.
- Kotori has no plural forms or number formats. Use `Intl.PluralRules` and `Intl.NumberFormat`, because Russian has three plural forms.
- The address decides the language, then the player's saved choice.
- Each page carries the texts of its own language only: `scripts/one-language.ts` leaves the others out. Changing the language opens the other page, and the match goes on there.
- Kotori's version is pinned, and only `src/i18n/` imports it, so it can be replaced in one place.
- Story texts in `src/engine/story-list.ts` hold their languages in one string, English|Swedish|Russian. The "what to say" pages keep theirs in `src/pages/content.ts`.

## Rules

- `bun run verify` must pass. It runs `bun check`, `bun lint` and `bun fmt`, set up in `bunfig.toml` and `tsconfig.json`. No other tools are needed.
- No `any`, no `!`. Read list items the rules guarantee with `at()`, which fails loudly.
- `MatchState` holds both players' secrets. `MatchView` is what one player may see. Only a view may leave the server.
- Recorded matches replay from their random numbers, so never change the order of random draws in `src/engine/`.
- Mode numbers, card numbers and the short field names in a match are saved in players' browsers and in the database. They can never change.
