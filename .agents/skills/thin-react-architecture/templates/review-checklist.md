# Thin React Review Checklist

Use only relevant sections. A checked item means verified.

## View and responsibilities

- [ ] Component primarily renders state and emits intent.
- [ ] Top-level page reads as screen structure/orchestration.
- [ ] Extracted components represent meaningful concepts, not arbitrary fragments.
- [ ] No God Component was replaced with a God Hook/Context/Store/Service.

## State

- [ ] Every stored value has a clear owner and source of truth.
- [ ] Derived/mirrored/duplicated state is avoided.
- [ ] Related workflow states cannot contradict each other.
- [ ] State is located at the nearest meaningful owner.

## Effects

- [ ] Every Effect synchronizes an identifiable external system.
- [ ] User actions do not trigger work through flag-watching Effects.
- [ ] Effect dependencies are honest.
- [ ] Cleanup/cancellation/stale-result handling exists where needed.

## Contracts and dependencies

- [ ] Props/callbacks/Hooks expose intent rather than implementation setters.
- [ ] Consumers receive only the data/capabilities they need.
- [ ] Transport/vendor/store/router types do not leak without a reason.
- [ ] New adapters exist only where they reduce real coupling or replacement/test cost.

## Testability

- [ ] Pure business/presentation logic can be tested without React.
- [ ] UI tests focus on rendering and interaction contracts.
- [ ] Reusable leaf components do not require unnecessary provider stacks.
- [ ] Risky behavior has suitable regression/characterization coverage.

## Changeability

- [ ] Representative changes have predictable cohesive owners.
- [ ] Incidental touch points were reduced.
- [ ] New abstractions are easier to understand than the coupling they remove.
- [ ] Complexity was removed, not relocated.

## Verification

- [ ] Type-check passed.
- [ ] Relevant tests passed.
- [ ] Relevant lint passed.
- [ ] Build passed when required.
- [ ] Only commands actually executed are reported as successful.
