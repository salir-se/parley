## TypeScript changes

- Preserve public behavior, domain vocabulary, side effects and runtime boundaries. Protect unclear behavior with a focused test before refactoring.
- Group related steps into paragraphs. Put the main operation near its contract, use guard clauses and name meaningful decisions. Extract only when the name or boundary reduces the work of understanding the change.
- Validate external values as `unknown`. Represent exclusive states with discriminated unions. Make missing values and valid falsy values distinct. Keep type-only imports explicit.
- Keep decisions pure where practical. Show dependencies, ordering, rejection handling and resource ownership. Preserve original causes. Never hide a failed check with a cast, blanket suppression, weakened assertion or narrower test selection.
- Format and lint changed files with the project's configured commands. Run `bun run quality` when configured, plus required build and integration checks. Keep fixes in scope. Report checks actually run, failures and remaining uncertainty.
