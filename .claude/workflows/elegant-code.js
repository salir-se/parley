export const meta = {
  name: 'elegant-code',
  description: 'Apply the elegant-code skill to every code file, one owner per area, then review for changed behaviour',
  whenToUse: 'When code quality has drifted and the project should be brought back to the elegant-code skill',
  phases: [
    { title: 'Refactor', detail: 'one agent per area, each in its own worktree' },
    { title: 'Review', detail: 'reviewers try to prove that behaviour changed or code got worse' },
  ],
}

// Start it with args: { base: '<full commit hash>', areas: ['engine', 'server'] }. Without
// `areas` it takes all of them. Nothing is merged or pushed: that is for whoever started it.
const { base, areas: chosen } = args ?? {}
if (!base) {
  throw new Error('Pass the commit to start from: { base: "<full hash>" }')
}

const COMMON = `You improve the code of Parley, a sales-negotiation card game (Bun, Cloudflare Workers, D1).
You work in your OWN git worktree. If \`git rev-parse --show-toplevel\` is the main checkout (the first line of \`git worktree list\`), stop and report that.
Run \`git checkout -B elegant/<area> ${base}\`. If node_modules is missing, link the one in the main checkout, and never commit that link.

READ FIRST: .agents/skills/elegant-code/SKILL.md with its references, docs/TypeScript.md and bunfig.toml.

RULES
- Refactor only. Behaviour, texts, numbers, addresses, storage keys, HTML, appearance and stored data stay the same. Report real bugs in "bugs" instead of fixing them silently.
- Edit only the files you own. Before you rename anything, search for uses outside them.
- Prefer real improvements to churn: names that carry meaning, one job per function, guard clauses, no magic values, no dead code, comments that say why. Leave clear code alone.
- Only Bun's own tools. No new dependencies, no \`any\`, no \`!\`, no comments that switch a check off.
- Never push, deploy or run tofu, and never open .env* or .secrets.
- Temporary files go in a folder from \`mktemp -d\`, which you delete. Stop every server you start.

CHECKS: \`bun run verify\`, \`test\`, \`test:hosting\`, \`test:cloudflare\`, and \`SMOKE_WORKERS=3 bun run test:smoke\`. Run the ones that fit before you start and after you finish. Also compare the old and new code directly with a temporary script.

WHEN DONE: commit on elegant/<area>. List only checks you really ran, with their real result. Scores follow the skill's scorecard (0-45).`

const texts = { type: 'array', items: { type: 'string' } }
const RESULT = {
  type: 'object',
  required: ['branch', 'commit', 'scoreBefore', 'scoreAfter', 'changes', 'leftAlone', 'checks', 'bugs'],
  properties: {
    branch: { type: 'string' },
    commit: { type: 'string', description: 'full hash, or empty if nothing was committed' },
    scoreBefore: { type: 'number' },
    scoreAfter: { type: 'number' },
    changes: texts,
    leftAlone: texts,
    checks: texts,
    bugs: texts,
  },
}

const AREAS = [
  {
    key: 'engine',
    prompt: 'You own src/engine/. Recorded matches replay from their random numbers, so the order and number of random draws must not change. Short field names in saved matches are a stored format. src/web reads the exports as globals.',
  },
  {
    key: 'server',
    prompt: 'You own src/server/. Files in src/db/ have already run on a live database: never edit them. Status codes, bodies, headers, cookies and stored rows stay the same. What a player sends is unknown until it is checked.',
  },
  {
    key: 'tooling',
    prompt: 'You own src/pages/, scripts/, promo/film/ and infra/. Do not run deploy or tofu scripts, and do not change a video. Compare every generated page before and after.',
  },
  {
    key: 'screens',
    prompt: 'You own the screens in src/web/, but not the texts or the CSS. data-act values, CSS classes and storage keys stay the same. tests/support/plain-scripts.ts lists the inner names the tests rely on. Compare screenshots before and after.',
  },
  {
    key: 'texts',
    prompt: 'You own the game texts: words, dialogue, cardwords, rules and guide in src/web/. Compare every text for all stories, cards, sides, replies and languages before and after.',
  },
  {
    key: 'styles',
    prompt: 'You own the CSS in src/web/. Classes can be built from pieces, such as "suit" + n, so search for the parts before removing a rule. The flying card is a copy outside the hand. Compare positions and sizes on many window sizes before and after.',
  },
  {
    key: 'tests',
    prompt: 'You own tests/. Every assertion must survive. Break the code on purpose in at least five places, one at a time, and report which test noticed.',
  },
]

const REVIEW = {
  type: 'object',
  required: ['verdict', 'checks', 'findings'],
  properties: {
    verdict: { type: 'string' },
    checks: texts,
    findings: {
      type: 'array',
      items: {
        type: 'object',
        required: ['area', 'file', 'severity', 'problem', 'evidence', 'fix'],
        properties: {
          area: { type: 'string' },
          file: { type: 'string' },
          line: { type: 'number' },
          severity: { type: 'string', enum: ['behaviour-change', 'worse-code', 'missed', 'claim-not-true'] },
          problem: { type: 'string' },
          evidence: { type: 'string', description: 'how you proved it' },
          fix: { type: 'string' },
        },
      },
    },
  },
}

const areas = AREAS.filter((area) => !chosen || chosen.includes(area.key))
// A barrier on purpose: the reviewers also look for conflicts between areas.
const results = await parallel(areas.map((area) => async () => {
  const result = await agent(`${COMMON}\n\nAREA: ${area.key}. ${area.prompt}`, {
    label: area.key,
    phase: 'Refactor',
    isolation: 'worktree',
    schema: RESULT,
  })
  return { area: area.key, ...result }
}))
const committed = results.filter((result) => result?.commit)
log(`${committed.length} of ${areas.length} areas committed`)
if (committed.length === 0) {
  return { results, reviews: [] }
}

const LENSES = [
  'what players and stored data notice: random draws, falsy values, lost error handling, status codes, texts, appearance, accessibility',
  'the code and its tests: checks that got weaker (prove it by breaking the code), names or comments that are wrong, needless abstraction, conflicts between the branches',
]
const reviews = await parallel(LENSES.map((lens, n) => () => agent(
  `Try to REFUTE that this refactoring changed nothing for players and made the code better. Focus on ${lens}.
Branches from ${base}: ${committed.map((result) => `${result.branch} (${result.commit})`).join('; ')}.
Claims: ${JSON.stringify(committed)}
Read .agents/skills/elegant-code/SKILL.md and every diff. Merge the branches in your own temporary worktree, run all checks from package.json there, and remove it afterwards. Do not edit the main checkout, push, deploy, or open .env* or .secrets.
Report only what you proved, most serious first. An empty list is a fine answer if you really tried.`,
  { label: `review ${n + 1}`, phase: 'Review', schema: REVIEW },
)))
return { results, reviews }
