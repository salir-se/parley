# TypeScript for human readers

Use MUST for a requirement within the adopted profile, SHOULD for a default with reasoned exceptions and MAY for an option. Treat formatting choices as team conventions. Preserve behavior and safety across profiles. Respect generated files and external APIs.

## Visual structure

- MUST follow the active formatter. The supplied profile uses UTF-8, LF, one final newline, no trailing source whitespace, two spaces, semicolons, single quotes for TS and double quotes for JSX attributes. Accept the formatter's escaping choices. Use trailing commas where supported, spaces inside object braces, and parentheses around arrow parameters.
- SHOULD aim for 100 columns. Let the formatter wrap signatures, call sites, chains and expressions. Keep accurate names even when a URL, import, literal or regex exceeds the target. Avoid manual alignment with padding and gratuitous formatter ignores.
- MUST brace branches and loops in this profile. Use one statement per line. Keep related statements together. SHOULD use one blank line between logical phases such as validation, calculation and persistence. Remove decorative spacers. Keep the relationship between a guard and its outcome visible.
- MAY keep atomic tuples, short arrays and small records inline. Use multiline literals when fields invite comparison, and group corresponding keys in a consistent domain order. Preserve order when it affects spreads, iteration or overrides. For a dense expression, name a meaningful intermediate result before trying to force line breaks.

## Names, files and modules

- MUST give a concept a consistent domain name. Use PascalCase for types, interfaces, classes, enums, decorators and components. Use camelCase for values, properties, functions, methods and parameters. Keep required external keys at the boundary. Drop `I` prefixes and type encodings. Spell acronyms as words, e.g. `parseHttpUrl` and `userId`. Reserve UPPER_SNAKE_CASE for genuinely fixed module or static constants.
- SHOULD choose concrete nouns for data, verbs for operations, predicates such as `canPublish` for questions and units such as `timeoutMs` for quantities. Name effects honestly. Short `i`, `x`, `T`, `K` or `V` work in obvious local contexts. Rename vague `data`, `tmp`, `process`, `manager` and `handle` when the scope hides their purpose. Familiar event names such as `handleSubmit` are fine.
- MUST use ES modules for new application code unless the target requires another format. Remove unused imports after checking initialization effects. Use `import type` and `export type` for erased bindings. Explicitly import required side effects and preserve execution order.
- SHOULD group side effects, third-party packages, internal modules and relative modules where safe. Separate meaningful groups with one blank line. Avoid long parent traversals and hidden dependency cycles. Prefer named exports. Keep required framework defaults. Use deliberate public entry points with selected exports.
- SHOULD lead with imports, essential types and constants, public behavior and nearby private details. In classes, group fields, construction, public operations and private helpers where initialization order allows. Follow the reader's likely path. Keep small helpers near use, cohesive modules by domain and configuration near its consumer or behind one named source. Avoid unrelated catch-all helpers.

## Domain types

- MUST use strict checking for new projects. Receive untrusted data as `unknown` and validate shape, limits and semantics before use. Account for missing map entries, indexes, empty collections and possibly absent properties. Under exact optionals, omit an absent value or explicitly allow present `undefined` when meaningful.
- MUST avoid convenient `any`, double casts and unexplained `!` assertions. For an unavoidable interop gap isolate the declaration or assertion, document the invariant, check it at runtime where possible and test it. Prefer a schema or ordinary narrowing. Treat generated types and interfaces as static contracts only.
- SHOULD infer obvious locals. Annotate stable public boundaries and non-obvious results. Use `interface` for extensible object contracts and `type` for unions, tuples and computed types. Use `readonly` for inputs and collections without ownership of mutation. Treat it and `as const` as compile-time constraints with limits on deep immutability.
- MUST model genuinely exclusive outcomes with distinct cases when practical. Make states narrowable with a literal discriminant. Check closed unions exhaustively with a switch, a `never` check or a total lookup. Explicitly model simultaneous states if they are valid, such as refreshing cached results. Validate external discriminants before assuming exhaustive handling.
- SHOULD prefer literal unions or `as const` tables to enums unless runtime enum semantics matter. Use `satisfies` to check assignability while retaining useful inferred information. Keep type-level calculations proportionate to the public contract. Prefer ordinary modules over namespaces except for interop and declarations.
- MAY brand interchangeable primitives when confusion is a demonstrated risk. Construct them at one validated boundary. Add a generic only if it preserves a relationship between inputs and outputs, or between parts of a contract. Use descriptive parameters like `Input` and `Output` when several interact. Avoid conditional-type puzzles that only hide a simple overload or union.

## Functions and decisions

- SHOULD write a function as one thought at a consistent level. Keep inputs cohesive and dependencies narrow. Use a named options object for ambiguous booleans, similar primitives or several optional arguments. Preserve existing public calling conventions unless changing the API is in scope. Prefer a small explicit contract over flag-driven behavior.
- SHOULD put invalid conditions and exceptional cases near the top. Keep the normal path easy to scan. Reconsider nesting beyond two or three levels. Extract only when a name removes a burden, a boundary contains an effect or a rule genuinely belongs together. Avoid arbitrary line quotas and layers that forward unchanged inputs.
- MUST use strict equality in the starter. Distinguish zero, empty strings and false from absence. Use `??` when only nullish values should fall back. Use `?.` only when a missing path is legitimate. Avoid truthiness checks that erase meaning. Preserve short-circuit evaluation when naming subexpressions.
- SHOULD prefer positive predicates, meaningful parentheses and one obvious ternary. Replace nested choices with guards, a switch or a total mapping. Avoid comma operators, mutation in conditions and tricks that depend on obscure precedence. Prefer `const`, `let` for reassignment and template literals for interpolation. Use destructuring when the source stays clear.
- SHOULD choose `map` and `filter` for direct transformations and `reduce` for a clear accumulation. Use `for...of` for breaks, sequential effects or stateful traversal. Check order, duplicates, memory limits and operation counts before replacing a simple loop with an index. Prefer algorithmic improvements to clever micro-optimizations. Measure representative workloads for performance claims.

## Effects, promises and failures

- MUST make public async contracts visible as `Promise<...>`. Await or return work whose completion matters. For independent work with an all-or-fail result, consider `Promise.all` within resource limits. Rejection does not cancel other operations. Use `allSettled` for partial success only when every result is inspected. Keep dependent writes sequential and account for retries and idempotency.
- MUST avoid ignored async callbacks. Detached work needs a rejection strategy and a runtime lifetime owner. A bare `void` discards a result and leaves rejection handling unresolved. Use the platform's task mechanism where appropriate and make the failure policy explicit.
- MUST choose recovery, fallback, bounded retry or propagation deliberately. Keep `try` narrow and use `return await` inside it when catching an async rejection locally. Treat catches as `unknown`. Throw Error objects, preserve the original cause, avoid sensitive context and log at the responsible boundary. Re-throw unknown failures. Document intentional best-effort handling. Release resources even on early return and failure.
- SHOULD isolate the pure decision from network, persistence, clock, randomness and framework code. Pass values or small stable capabilities. Prefer explicit transactions or a single operation to hidden call sequencing. Minimize shared mutable state. Avoid dependency injection infrastructure when passing one function suffices.

## Comments and React

- MUST keep comments true. Explain domain constraints, trade-offs, algorithms, workarounds and invariants. Delete narration and stale notes. SHOULD use JSDoc for contracts involving units, lifecycle, side effects, caller obligations and failure modes. Avoid repeating TS types. Give TODOs a removal condition, owner or issue.
- For React, MUST use `.tsx` with JSX and PascalCase components. Name custom Hooks `useSomething`. Follow React's hook ordering rules. Put ordinary Hooks before conditional returns, keep renders pure and put effects in events or appropriate lifecycle code. Use stable domain keys for changing lists.
- SHOULD keep prop types near their component, infer obvious Hook types and provide generics where the initial value is too narrow. Compute complex conditions before JSX. Prefer boolean shorthand for true props and a simple conditional or named subview over nested ternaries. Use semantic controls and preserve accessible names and keyboard behavior.

## Further reading

Consult the [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/2/narrowing.html), [compiler options](https://www.typescriptlang.org/tsconfig/), [Google TypeScript style](https://google.github.io/styleguide/tsguide.html), [Prettier option semantics](https://prettier.io/docs/options), [EditorConfig](https://editorconfig.org/) and [React rules](https://react.dev/reference/rules). Treat the selected layout and ordering as defaults chosen for this skill.
