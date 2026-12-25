# Bun configuration and adoption

Choose the target first. The commands below assume the project or package root. Resolve bundled files relative to the installed skill. Run installs, formatters and tests in the target project or a disposable copy. Keep the skill's assets pristine.

## Start a new Bun application

1. Confirm `bun --version`. Use the same exact, supported Bun patch locally and in CI. The starter pins the tested baseline 1.5.0. If adopting another patch, verify the commands and align the version manager, package manifest, types, lockfile and CI. The manifest alone cannot guarantee the running version.
2. Copy the contents of `assets/starter/` into a new empty directory, including `.editorconfig` and `.gitignore`. It includes a real retry decision and tests. Leave any existing project intact and follow the migration procedure below instead.
3. Run `bun install --frozen-lockfile` then `bun run quality`. Expect six passing tests before customization. The only direct development dependency is `@types/bun` for runtime declarations. The Bun executable provides the formatter, linter, checker and test runner.
4. Replace the sample and its tests together with the requested feature and meaningful tests. If the manifest changes, run `bun install` and review the updated lockfile before verifying a frozen install again. Align `include` with the real source, declarations, tools and test directories.
5. Where requested, copy `assets/quality.yml` into `.github/workflows/quality.yml` and merge `assets/agent-rules.md` into project guidance. Preserve existing policies. Adapt CI paths for a package below the root. Add the actual build, integration and platform checks when applicable.

## Choose a target

Use one primary `tsconfig.json` per runtime. The three supplied configurations stand alone. Check which globals each package may actually use.

| Target | Starting file | Adaptation |
| --- | --- | --- |
| Bun runtime and `bun:test` | `assets/starter/tsconfig.json` | Include `@types/bun` and list `bun` in `types`. Include other ambient types explicitly when needed. |
| React in a browser with a bundler | `assets/tsconfig.browser.json` | Use as the app's `tsconfig.json` with React, React DOM and their typings. Preserve bundler declarations such as `vite/client` if used. Verify the supported browser target with the build. |
| Cloudflare Worker | `assets/tsconfig.worker.json` | Use as the worker's `tsconfig.json`. With the project's local Wrangler, run `bun run wrangler types` and include the actual generated declaration file. Regenerate after compatibility dates, flags or bindings change. Add Node typings only for supported compatibility APIs. |
| Shared library or Node service | Project settings | Reuse strictness. Preserve the actual resolver, output and export map. Use NodeNext where Node loads emitted ESM directly. Validate declarations and real consumers separately. |

Browser and Worker templates cover `src`. Give tests, tooling and other runtimes their own configs where needed and run them all. Keep Bun globals out of browser and Worker modules. For generated code, scope formatting and linting to maintained files or add targeted `ignorePatterns` to both sections. Keep required declarations in the type graph. For a solution with project references use `bun check --no-script -b`. For independent packages enumerate their checks or run `bun check --no-script -p path/to/tsconfig.json` per project. Check that the intended files were included.

## Adopt in an existing project

- Inspect local instructions, package manager, runtime, workspaces, lockfile, CI, formatters, custom lint rules, code generators, tests and build. Respect the user's requested scope. Do not migrate tooling during an ordinary feature, review or formatting task.
- Record the existing results and run the installed binary's help before using new flags. If Bun lacks a capability, use the project's pinned equivalent for that step. Keep missing verification visible. Avoid an unrequested runtime upgrade or second lockfile.
- Run `bun fmt --no-script --doctor` and `bun lint --no-script --doctor`. Inspect `bun lint --no-script --print-config src/example.ts` using a real file from each relevant package. Check how existing ESLint, oxlint, Prettier, oxfmt and EditorConfig settings resolve. Native commands may still load those files and plugins. Compare output before removing any tool.
- Merge only relevant sections. Preserve scripts and specialized lint rules. `--no-script` selects built-ins even with same-name package scripts. Use `bun run <script>` for the repository's own tasks. Keep unsupported checks such as a browser suite, custom transform, framework verifier, declaration emitter or separate integration runner.
- Compare changed files, diagnostic categories, test discovery, assertions, coverage and build artifacts. Do a separate formatting-only change for broad normalization. Enable warning-free CI once the scope is clean. For older code, agree on a baseline and prevent new issues without concealing existing ones.
- Keep one formatter in the save path. Preserve the existing editor config if it covers other languages. If retaining ESLint and Prettier, keep formatting outside lint and disable conflicting style rules last. Avoid assuming Bun implements every third-party preset. Record any remaining differences.

## Verify and repair

| Intent | Run in the starter | Interpretation |
| --- | --- | --- |
| All checks | `bun run quality` | Stops at the first failure. Fix, rerun and report skipped stages if blocked. |
| Formatting verification | `bun fmt --no-script --check` | No source writes. Exit 1 signals formatting differences, 2 a tool or parse failure. |
| Typed lint | `bun lint --no-script --max-warnings 0` | `typeAware = true` enables typed lint rules. Warnings fail here too. |
| Project types | `bun check --no-script` | Reads the project graph, emits no declarations. |
| Tests | `bun test` | Run the starter suite. Await asynchronous assertions, including `.rejects` and `.resolves`. |
| Local autofix | `bun run quality:fix` | Writes across the project. Lint runs first. An unresolved error stops the formatter. Review the diff, fix remaining issues, rerun verification. |

For a small change, pass explicit paths to `bun lint --no-script --fix` and `bun fmt --no-script`. Prefer a non-writing staged check for hooks, e.g. `bun fmt --no-script --staged --check` and `bun lint --no-script --staged`. Avoid automatically restaging partial edits. Never run suggestion or dangerous fixes unattended. In CI use the frozen install and read-only source checks. Include the project's build where it produces output.

`--type-aware` enables lint rules that use types. `--type-check` reports compiler diagnostics for the lint run. The dedicated project check makes coverage explicit even when lint inputs differ. `bun test --check` only follows the selected tests and their dependencies. Running TypeScript directly also does not verify the entire project. Where editor diagnostics differ, compare `bun -p process.versions.typescript` with the editor's selected TypeScript.

## Enforcement choices

- Let `[fmt]` own layout. Use `curly` for braces, `eqeqeq` for strict equality, `no-var` and `prefer-const` for declarations. Avoid competing rules for whitespace.
- Keep `verbatimModuleSyntax` for type-only boundaries in this profile. Leave `consistent-type-imports` off to avoid overlapping diagnostics. A team needing autofixes can evaluate the lint rule with its compiler settings. Preserve intentional initialization explicitly.
- Keep typed lint enabled. Reject explicit `any`, ignored rejections, promises in unsuitable callbacks, non-error throws and incomplete switches. The starter tightens `no-floating-promises` with `ignoreVoid = false`. Check the actual owner of a detached task even after lint passes.
- Consider `@typescript-eslint/no-unnecessary-condition` and `@typescript-eslint/prefer-nullish-coalescing` only after auditing legacy inputs and intentional falsy defaults. Try them outside the zero-warning gate first. Decide separately on strict boolean rules. Use `bun lint --no-script --explain RULE` to inspect behavior.
- Keep indexed and optional access checks, override checks, return completeness, switch fallthrough protection, consistent path casing and unknown catch variables. `skipLibCheck` skips checking declaration internals. Revisit it for libraries and when diagnosing type conflicts. Preserve stricter project settings.

## Primary references

Check the installed version against [Bun 1.5](https://bun.com/blog/bun-v1.5), [formatter](https://bun.com/docs/format), [lint](https://bun.com/docs/lint), [type checker](https://bun.com/docs/runtime/check), [TypeScript settings](https://bun.com/docs/typescript), [tests](https://bun.com/docs/test), [configuration](https://bun.com/docs/runtime/bunfig) and [installs](https://bun.com/docs/pm/cli/install). See [type import overlap](https://typescript-eslint.io/rules/consistent-type-imports/), [floating promises](https://typescript-eslint.io/rules/no-floating-promises/), [React TypeScript](https://react.dev/learn/typescript) and [Worker declarations](https://developers.cloudflare.com/workers/languages/typescript/).
