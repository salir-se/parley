# To do

In the order they were added.

## 1. Move the CSS to Panda CSS

Replace the plain CSS files (`style.css`, `mandate.css` and `guide.css` in `src/web/`) with [Panda CSS](https://github.com/chakra-ui/panda).

- [x] Install Panda's [agent skills](https://panda-css.com/docs/get-started/agent-skills) in this repository, and follow them for tokens, recipes and components.
- [x] Set it up [for Bun](https://panda-css.com/docs/get-started/bun): the `@pandacss/bun` plugin goes into the `Bun.build` call in `scripts/build.ts`.
- [x] Turn the colours, fonts and sizes in `:root` into tokens.
- [x] Keep styles in `Name.styles.ts` and texts, data and constants in `Name.config.ts`, next to the component. `tests/structure.test.ts` checks it.
- [ ] Move the screens one at a time, and delete the old rules as you go. Done: How to play, What if?, the leaderboard and past games. Left: `style.css` and `mandate.css`.
- [ ] Keep the look the same. Compare screenshots on desktop, tablet and phone, in all three languages.

Good to know:

- Styles are inlined into the page and carry a release mark (`--style-build` and so on). `scripts/build.ts` and `src/web/release.ts` depend on that.
- `src/pages/page.css` styles the "what to say" pages, which are built without React. Decide whether it moves too.
- The browser tests find elements by class names such as `.treeStage` and `.controlRail`. Give those a `data-` attribute first.

## 2. Let players enter their own name

A player can choose the name shown in the game, instead of always being Alex or Maya.

- [ ] Ask for it without getting in the way: it's optional, and **Play now** still starts at once.
- [ ] Remember it in the browser and let the player change it.
- [ ] Show it wherever the player's side is named: the story, the board, the chat, the replay and the result.
- [ ] Update the privacy page and the README in the same change. They say we never ask for a name.

To decide first:

- Is it the same name as the nickname on the leaderboard?
- Does a friend see it in an online game? Then it goes through the server, and needs the same checks as a nickname.
- Many texts have Alex or Maya written into them, and Russian changes the ending of a name ("Алексу", "Майе"). Those lines need wording that works with any name.
