# Review and continuous improvement

## Protect behavior

Read the diff, callers, tests and runtime contract. Record expected outcomes, including the empty case, invalid inputs, partial failure, ordering, retries and cleanup where applicable. If requirements are unclear, label the assumption and pin down observable behavior with focused characterization tests. Use contract tests or stable snapshots only where they capture the real boundary. Keep behavior changes and mechanical refactors independently reviewable.

Treat the following as mandatory gates. Mark each pass, fail or unverified, with evidence. A failed gate blocks a positive assessment. Leave an unverified gate explicit even when the code looks excellent.

1. **Correctness.** Show that requirements, edge cases and postconditions hold.
2. **Safety.** Check input validation, types, state transitions, error paths, data integrity and observable effects.
3. **Verification.** Run the appropriate project checks and tests. Verify the intended files and suites ran. Consider builds, integration and target-specific tests where the changed boundary demands them.

## Diagnose the highest-impact problem

| Signal | Question or repair |
| --- | --- |
| Clever one-liner, precedence puzzle or mixed abstraction levels | Can a teammate summarize it after a first read and debug it under pressure? Name the decision or split phases. |
| Deep nesting or a growing sequence of flags | Can a guard, a distinct operation or a discriminated state reveal the main path? |
| Factory chains, speculative extension points or leaky helpers | Which concrete complexity disappears? Inline a wrapper if callers still need its internals. |
| Hidden state, order dependence or elaborate test fixtures | Pass the relevant values, isolate effects or encode the permitted transition in a contract. |
| Independent edits required for one business rule | Centralize the shared decision. Let independent policies diverge even if they look alike now. |
| Repeated literals or inconsistent terminology | Name units and domain constants. Keep one name for the same concept. |
| Scattered throwing, returning and ignoring errors | Identify the owner of the failure. Preserve context and verify recovery or propagation. |
| Repeated scans, parsing or unbounded work | Check real sizes, duplicate semantics and budgets. Measure before adding caches or batching. |
| Cleverness without tests | Ask what assumption would make the code wrong. Exercise that case. |

A one-sentence summary, a first read of roughly 30 seconds and a colleague with less experience are useful prompts. Adjust for domain expertise. Treat “and” in a name, long files, nesting, duplication and repeated review confusion as signals. Avoid turning them into quotas.

## Optional scorecard

Use only for an assessment or repeated comparison. Score each dimension 0–5 with an observable reason, from actively misleading or absent (0), through workable with friction (3), to clear and well supported (5). Mark unobserved dimensions unknown. Report dimensions individually for incomplete reviews. Use the same scope and anchors over time.

| Dimension | Evidence for a strong score |
| --- | --- |
| Clarity of intent | A reader can summarize the policy, constraints and outcomes. |
| Visual readability | Paragraphs and names expose the stages of work. |
| Conceptual simplicity | Each layer or generic removes a concrete burden. |
| Cohesion | The unit has a single reason to change. |
| Local reasoning | The reader follows the main case with few jumps. |
| Explicit data flow | Inputs, ordering, state and outputs are visible. |
| Domain and type modeling | Illegal combinations are hard to construct and external values are checked. |
| Predictability | Side effects, error handling and defaults match caller expectations. |
| Changeability and coupling | Small contracts keep a policy change local. |
| Idiomatic TypeScript | Conventional project patterns communicate the model. |
| Testability | Decisions are easy to exercise and real boundaries are covered. |
| Efficiency | Algorithms, dependencies and allocations fit the workload. |

After all gates pass and all dimensions are observed, an optional total out of 60 can summarize a trend. Suggested discussion bands are 54–60 excellent, 42–53 good, 30–41 improve and 0–29 reconsider the design. These are uncalibrated heuristics. Keep the weakest dimension visible. Do not use the total to block CI, rank people or compensate for a defect.

For teams retaining the original Elegant Code scale, report a separate 0–5 profile for correctness, clarity, simplicity, cohesion, coupling, predictability, efficiency, idiomatic use and testability. Its 45-point bands are 36–45, 25–35 and below 25. Preserve the same mandatory gates. Never compare the two totals directly.

## Improve incrementally

1. **Observe** recurring defects, slow changes, confusing reviews and code churn. Consider cyclomatic and cognitive complexity, nesting, function and file size, duplication, dependency count, cohesion, lint findings, coverage, mutation survival and defect recurrence. Use latency percentiles, CPU, allocations and memory for performance-sensitive work.
2. **Diagnose** the smallest shared cause. Prioritize safety and data integrity, frequent friction, critical-path clarity, fragile tests and then consistency.
3. **Refactor** one concern at a time behind tests. Favor small reversible improvements within scope. Leave stable unrelated code alone. Under time pressure minimize change risk. Consolidate conventions only when their semantics agree.
4. **Verify** with targeted tests, full required checks and a diff inspection. Benchmark representative workloads for performance claims. Verify no accidental API, timing, ordering, resource or error changes.
5. **Document** only durable rationale, update affected examples and contracts, and track remaining hot spots for a separate change.

## Report

Lead a review with the most consequential finding. Give the file and line, triggering input, observable result, smallest remedy and regression test. Label style preferences separately. If no actionable findings remain, state that and any verification gaps. For implementation work summarize changes and actual checks, without forcing a scorecard or a long checklist into the reply.
