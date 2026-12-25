# Refactoring Reference

Use this sequence for a large/fat React component. Skip steps that are not relevant.

## 1. Establish observable behavior

Identify:

- user-visible behavior;
- loading/empty/error states;
- authorization;
- validation;
- retry/cancellation;
- public contracts;
- persistence/navigation;
- external side effects.

## 2. Protect risky behavior

Identify or add focused regression/characterization tests where the behavior is important and refactor risk is material.

## 3. Remove dead complexity

Remove dead branches, obsolete state, unused props/handlers, and stale APIs before inventing abstractions.

## 4. Fix state ownership

Remove mirrored/duplicated/derived state. Move authoritative state to the nearest owner that coordinates reads and writes.

## 5. Make invalid states explicit

Use discriminated unions/reducers when independent booleans encode one workflow.

## 6. Fix Effects

- remove state-mirroring Effects;
- move user-triggered work into actions;
- separate unrelated external synchronization;
- add cleanup/cancellation/stale-result handling where required.

## 7. Extract pure behavior

Move framework-independent:

- permissions;
- validation;
- calculations;
- policies;
- transformations;
- sorting/scoring;

into plain TypeScript.

## 8. Normalize data boundaries

Validate untrusted data and prevent transport/vendor structures from spreading when mapping creates a useful ownership boundary.

## 9. Narrow contracts

Replace implementation-oriented props/Hook APIs with semantic intent-oriented contracts.

## 10. Extract application workflows

Create focused commands/services for multi-step application operations when they need a clear owner.

## 11. Create focused controller Hooks

Keep React-specific orchestration here. Do not move pure logic into the controller.

## 12. Extract meaningful UI concepts

Now split UI by responsibility, state locality, domain concept, and independent change reason.

Avoid arbitrary wrappers created only to reduce file length.

## 13. Re-evaluate shared state

Check whether Context/store/URL/query-cache/local-state boundaries still have correct ownership. Do not introduce a new state library simply as part of the refactor.

## 14. Verify representative changes

Confirm the new structure reduces incidental knowledge and coordination touch points.

## Incremental safety

Prefer transformations where each meaningful step remains:

```text
compilable
testable
reviewable
reversible
```

Separate structural changes from behavior changes where practical.
