---
name: thin-react-architecture
description: Design, implement, refactor, or review React + TypeScript code using thin declarative views, focused React-native controller hooks, framework-independent business logic, explicit state ownership, narrow intent-oriented contracts, and low change blast radius. Use when building React features, reducing fat/God components, reviewing useState/useEffect-heavy code, separating business logic from React, improving testability, defining component or hook APIs, or refactoring difficult-to-change React code. Preserve observable behavior and prefer incremental verified changes.
---

# Thin React Architecture

## Goal

Keep React code easy to understand, test, and change.

Optimize for:

> Minimal unrelated knowledge required to safely change a feature.

Do not optimize for component line count. A large declarative component can be thin; a small component containing business rules, workflows, infrastructure access, and hidden synchronization is not.

## Architecture

Use this responsibility model when useful:

```text
React View
    ↓
Controller Hook
    ↓
Queries / Commands / Selectors
    ↓
Pure Application / Domain Logic
    ↓
Infrastructure
```

Not every feature needs every layer. Do not create abstractions without a concrete responsibility.

## Core rules

1. **React renders.** Components primarily render state, compose UI, keep simple local UI state, and emit user intent.
2. **Pure logic stays outside React.** Permissions, validation, calculations, policies, non-trivial transformations, and domain decisions SHOULD be plain TypeScript when React is unnecessary.
3. **Controllers orchestrate.** Controller Hooks MAY combine queries, mutations, router state, React lifecycle, and application capabilities. They MUST NOT become God Hooks.
4. **State has one owner and one source of truth.** Avoid mirrored, duplicated, and unnecessarily stored derived state. Model invalid or mutually exclusive states explicitly when needed.
5. **Effects synchronize external systems.** Do not use Effects for derived state, flag-driven workflows, business rules, or work that should start directly from a user action.
6. **Contracts express intent.** Prefer semantic props, callbacks, commands, and Hook APIs over internal setters, transport details, cache objects, or vendor mechanics.
7. **Infrastructure stays behind meaningful boundaries.** Prevent unnecessary HTTP, storage, DTO, analytics-vendor, router, and third-party implementation details from leaking into reusable UI.
8. **Split by responsibility, not size.** Extract when ownership, local reasoning, testability, state locality, contract clarity, replaceability, or change isolation improves.
9. **Test at the lowest meaningful boundary.** Important behavior that does not require React SHOULD be testable without rendering React.
10. **Remove complexity; do not relocate it.** Do not replace a God Component with a God Hook, Context, Store, Service, configuration object, or utility dump.

## Working modes

Infer the mode from the request:

- **Audit** — identify architectural/testability problems; do not change code.
- **Plan** — produce a concrete incremental target structure and migration sequence.
- **Implement** — inspect first, then make small verified changes.
- **Review** — evaluate a patch/PR for correctness, thinness, ownership, contracts, and blast radius.

When modes are combined, use: **Audit → Plan → Implement → Review/Verify**.

## Required workflow for significant work

### 1. Inspect

Inspect the relevant code before deciding boundaries:

- target component;
- important parent/callers and children;
- custom Hooks/controllers;
- state/Context/store;
- queries/mutations/services;
- tests;
- relevant TypeScript/lint/build conventions.

For a small isolated change, do not expand scope unnecessarily.

### 2. Classify responsibilities

Classify significant code as:

```text
rendering
local UI state
application/shared state
derived state
business/domain rules
queries/reads
commands/actions
external synchronization
infrastructure
```

Determine the correct owner before moving code.

### 3. Fix ownership before decomposition

Prefer this order:

1. remove dead or duplicated state;
2. clarify source of truth;
3. remove derived-state Effects and Effect-driven workflows;
4. extract pure business/presentation logic;
5. create focused commands/services for multi-step application actions;
6. create focused controller Hooks for React-specific orchestration;
7. then split meaningful UI components.

Do not start by arbitrarily fragmenting JSX.

### 4. Protect behavior

Unless behavior change is requested, preserve observable behavior including relevant:

- public component/Hook contracts;
- URLs and navigation;
- persistence;
- authorization;
- error/failure behavior;
- accessibility;
- analytics/feature flags.

For risky refactors, add or identify regression/characterization coverage first.

### 5. Verify incrementally

After meaningful changes, run the narrowest useful checks available:

```text
type-check
affected tests
lint
build
```

Run the repository-required verification before completion. Never claim a command passed unless it actually ran successfully.

### 6. Review changeability

For non-trivial work, test one or more representative future changes, for example:

- change a permission rule;
- add a field with validation;
- add a new UI mode;
- change an API response shape without changing UI;
- replace a volatile dependency.

Ask:

> Which owners, files, contracts, and unrelated concepts must be understood or changed?

Prefer a predictable cohesive touch set over the absolute minimum file count.

## Placement guide

```text
Rendering / simple UI branching       → React View
Ephemeral visual interaction          → local React state
React-specific orchestration          → Controller Hook
Business/application decision         → pure TypeScript
Non-trivial presentation mapping      → mapper / selector
User-triggered application workflow   → command / application service
External synchronization              → Effect / purpose-built Hook
Transport/vendor I/O                  → infrastructure boundary
```

## Key anti-patterns

Treat these as strong review signals:

- API/storage/vendor calls inside reusable presentation components;
- permission or pricing algorithms inside JSX;
- long multi-step event handlers;
- `useEffect` used to trigger work after setting a flag;
- `useEffect` used to mirror or derive state;
- broad objects passed through boundaries when only a small contract is required;
- Hooks exposing many internal setters;
- many booleans representing mutually exclusive workflow states;
- transport/vendor types used as UI contracts without a reason;
- leaf component tests requiring the whole application provider stack;
- new abstractions that merely rename or relocate existing complexity.

## Completion check

Before finishing, verify the relevant items:

```text
[ ] Components primarily render state and emit intent.
[ ] Pure business/presentation logic is outside React when React is unnecessary.
[ ] Important pure behavior can be tested without React.
[ ] State has a clear owner and one source of truth.
[ ] Derived or mirrored state is avoided.
[ ] Effects correspond to real external synchronization.
[ ] User-triggered workflows are not implemented through Effects.
[ ] Props/Hook APIs express intent rather than implementation wiring.
[ ] Infrastructure/vendor details do not leak unnecessarily into UI.
[ ] Controllers remain focused rather than becoming God Hooks.
[ ] Components are split by responsibility, not arbitrary size.
[ ] New abstractions reduce coupling or knowledge surface.
[ ] Complexity was removed rather than relocated.
[ ] Relevant verification passed and only executed checks are reported.
```

## Load references only when needed

- Read `references/architecture.md` for responsibility and dependency-boundary decisions.
- Read `references/state-and-effects.md` for state ownership, reducers/state machines, Effects, async cancellation, and stale-result handling.
- Read `references/testing.md` for testing boundaries and testability design.
- Read `references/changeability.md` for public contracts, local reasoning, dependency exposure, and blast-radius analysis.
- Read `references/refactoring.md` for large/fat-component refactors and safe transformation sequencing.
- Read `references/examples.md` when concrete before/after patterns are useful.
- Use `templates/refactoring-plan.md` for a requested implementation plan.
- Use `templates/review-checklist.md` for audit/review work.

## Final heuristic

> React renders. Controllers orchestrate React-specific concerns. Commands perform application actions. Queries obtain data. Pure functions make decisions and transformations. Infrastructure performs I/O. State has one owner. Effects synchronize external systems. Public contracts expose intent. Test behavior at the lowest meaningful boundary.
