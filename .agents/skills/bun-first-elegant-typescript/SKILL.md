---
name: bun-first-elegant-typescript
description: Write, refactor, format, review and test human-readable TypeScript and TSX with Bun-first quality checks. Use for TypeScript style guides, strict types, simplifying code, assessing elegance, improving async and error handling, configuring bunfig.toml, tsconfig.json or CI, and adopting Bun's formatter, typed linter, checker and tests in new or existing projects. Includes React, browser, Cloudflare Workers and shared-library guidance.
---

# Bun-first Elegant TypeScript

Make it easy for the next developer to predict behavior, verify a decision and change one policy safely. Prioritize correctness and safety, clarity of intent, conceptual simplicity, localized change and fit-for-purpose efficiency, in that order. Treat actual performance constraints as requirements. Use project consistency to settle equally sound choices.

## Choose the task

- **Write or refactor.** Read the relevant sections of [the TypeScript standard](references/typescript.md). Consult [18 bad and good examples](references/examples.md) for a concrete alternative. Work within the requested surface.
- **Format only.** Check existing configuration and target only requested paths. Keep names, dependencies, behavior, import execution order and unrelated files intact. Surface any required semantic change separately.
- **Review or score.** Inspect the diff, contract and tests. Use [the review guide](references/review.md). Lead with actionable findings and evidence. Give a score only if requested or useful for a repeated assessment. Leave code untouched for review-only tasks.
- **Scaffold, adopt or migrate.** Follow [Bun setup and verification](references/bun.md). Choose the matching runtime. Copy the starter into an empty destination or merge selected settings into existing files. Keep verified capabilities until replacements demonstrate equivalent coverage. Do not start a migration just because the skill triggered.

## Work in this order

1. **Clarify behavior.** Read local instructions, relevant callers, tests and tooling. Identify inputs, outputs, invariants, failure modes, edge cases and postconditions. Distinguish an intentional behavior change from an equivalent refactor.
2. **Choose the simplest correct approach.** Pick the algorithm and data structure against real sizes and constraints. State which complexity any new layer, dependency or generic removes. Avoid speculative features.
3. **Design the shape.** Identify the public contract and one primary responsibility per unit. Separate pure decisions from persistence, network calls, time and other effects where it improves reasoning. Keep narrow, stable dependencies visible.
4. **Write for a reader.** Use the ten rules below. Follow the active project conventions for stylistic choices and the strict defaults for new work. Keep meaningful grouping even after formatting.
5. **Protect the behavior.** Validate inputs, assert real invariants and test important outcomes. Before a risky refactor, first capture uncertain behavior with characterization tests. Include failure and boundary cases and check that a plausible mistake would fail a test.
6. **Simplify the diff.** Remove accidental complexity. Keep behavior changes distinct from mechanical cleanup. Prefer small reversible edits. Avoid unrelated cleanup in stable areas.
7. **Verify and report.** Run the appropriate checks below and inspect the resulting diff. State what changed, actual results and anything unverified. When a check fails, diagnose and rerun. Keep failures visible if blocked.

## Apply the ten Elegant Code rules

1. **Preserve intent.** Use one domain term per concept. Make purpose, constraints, effects and failure policy legible. Comment on reasons and invariants.
2. **Minimize concepts.** Keep an extra line if it saves the reader from decoding an expression. Remove forwarding layers without a clear responsibility.
3. **Keep the common case simple.** Validate early, use guard clauses and show the normal path. Preserve short-circuiting, cleanup and execution order.
4. **Keep units cohesive.** Treat a name containing “and”, growing flag combinations or repeated rereading as prompts to check responsibility. Extract a function when it improves comprehension.
5. **Show data flow.** Pass values, return results and isolate shared mutation. Make dependencies, sequencing, ownership and asynchronous completion explicit.
6. **Share knowledge selectively.** Centralize decisions that must change together. Permit small repetitions when their policies vary independently.
7. **Match the algorithm to the workload.** Address unnecessary scans, repeated I/O and unbounded concurrency. Measure performance-sensitive changes.
8. **Encode valid states.** Validate untrusted values as `unknown`. Prefer discriminated unions, precise optionality and exhaustive handling. Keep unavoidable assertions local and justified.
9. **Support local reasoning.** Put related contracts and behavior near each other. Keep public surfaces small. Minimize navigation and hidden context.
10. **Choose familiar TypeScript.** Retain useful inference, name meaningful predicates and avoid obscure type machinery. Preserve established domain and framework conventions when safe.

## Verify with Bun

Inspect `package.json`, the lockfile, project configs, CI and `bun --version`. Prefer verified project scripts. In the bundled Bun 1.5 starter, run `bun install --frozen-lockfile` once and `bun run quality` for verification. The local `bun run quality:fix` writes across the project. Reserve it for an authorized project-wide change. For individual files pass their explicit paths to `bun lint --no-script --fix` and `bun fmt --no-script`, then review the diff.

For a Bun-native package without a wrapper, use the installed capabilities and actual project scope.

```sh
bun fmt --no-script --check
bun lint --no-script --type-aware --max-warnings 0
bun check --no-script
bun test
```

Use `-b` for a project-reference graph. Keep existing specialized runners and required builds. If Bun or a required capability is missing, use the project's equivalent checks and identify the gap. Never gain a pass by weakening checks, suppressing findings, skipping suites, narrowing scope or changing expected behavior without a requirement. Keep human review of clarity and correctness separate from mechanical verification.

## Bundled assets

Resolve these paths relative to this file. Copy only the assets appropriate to the target.

- [Bun profile](assets/starter/bunfig.toml), [strict Bun types](assets/starter/tsconfig.json), [scripts and pinned declarations](assets/starter/package.json), [lockfile](assets/starter/bun.lock), [editor settings](assets/starter/.editorconfig) and [ignore rules](assets/starter/.gitignore).
- [Runnable decision](assets/starter/src/retry.ts) and [six behavior tests](assets/starter/tests/retry.test.ts).
- Optional standalone [React browser](assets/tsconfig.browser.json) and [Cloudflare Worker](assets/tsconfig.worker.json) type configurations for their respective packages.
- Optional [GitHub Actions workflow](assets/quality.yml) and [short team and agent instructions](assets/agent-rules.md).
