# Thin React Architecture Skill

A reusable coding-agent skill for designing, implementing, refactoring, and reviewing React + TypeScript code with thin declarative components.

## Core idea

Optimize for **minimal unrelated knowledge required to safely change a feature**.

The skill combines:

- thin declarative React views;
- focused React-native controller Hooks;
- framework-independent business logic;
- explicit state ownership;
- strict Effect semantics;
- narrow intent-oriented contracts;
- testability at the lowest meaningful boundary;
- changeability and blast-radius analysis.

It intentionally does **not** prescribe classical MVVM, a fixed folder layout, maximum component size, or one state-management library.

## Package

```text
thin-react-architecture/
├── SKILL.md
├── README.md
├── CHANGELOG.md
├── references/
│   ├── architecture.md
│   ├── state-and-effects.md
│   ├── testing.md
│   ├── changeability.md
│   ├── refactoring.md
│   └── examples.md
└── templates/
    ├── refactoring-plan.md
    └── review-checklist.md
```

## Usage

Install/copy the complete directory into the skills location used by your coding agent.

`SKILL.md` is intentionally compact and operational. Detailed rationale and edge cases live in `references/` and should be loaded only when needed.
