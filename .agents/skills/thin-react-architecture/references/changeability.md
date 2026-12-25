# Changeability and Blast Radius Reference

## Goal

Optimize for predictable local change rather than minimum file count.

A safe change should require understanding only the concepts that genuinely participate in that behavior.

## Four surfaces

### Knowledge surface

Concepts a developer must understand to make one change, such as:

- parent orchestration;
- child internals;
- stores/Context;
- Effects;
- DTO/cache semantics;
- permissions;
- router behavior;
- analytics/flags;
- vendor APIs.

Large unrelated knowledge surface indicates hidden coupling.

### Change surface

Files/contracts/systems that must change.

Classify touch points as:

- **necessary** — genuine owners;
- **coordination** — changed only to keep duplicated/wired state synchronized;
- **incidental** — unrelated files touched because of leakage or broad abstractions.

The target is that every touched file has a clear reason to participate.

### Contract surface

Review:

- component props/callbacks;
- Hook inputs/results;
- Context/store contracts;
- commands/events;
- DTO/view-model boundaries;
- loading/error/authorization contracts.

Narrowness means semantic focus, not the fewest possible properties.

### Dependency exposure

Measure how far vendor, framework, transport, or store-specific concepts spread.

Examples of leakage:

- query-library result types used as component props;
- analytics-vendor calls in leaf components;
- backend DTOs used as view contracts;
- router-specific types embedded in reusable domain UI.

## Representative-change audit

Choose realistic changes, preferably from the current request/backlog:

```text
Add a field with validation.
Change a permission rule.
Add a mutually exclusive mode.
Change API response shape without changing UI.
Replace a third-party dependency.
Change retry/failure behavior.
```

For each ask:

1. Where does the request enter?
2. Where is the decision made?
3. Where does authoritative state live?
4. Where is the result rendered?
5. Which external contracts participate?
6. Which files currently change?
7. Which of those are incidental?
8. What would the target touch set be?

Do not claim maintainability improvement only from intuition or a lower line count.

## Abstraction test

For every new abstraction ask:

> Is this abstraction cheaper to understand than the coupling it removes?

If not, do not create it.
