# State and Effects Reference

## State classification

Before adding state, classify it:

```text
local UI state
form/draft state
URL state
shared client state
cached server state
external-store state
derived state
```

Then identify the owner.

## One source of truth

Avoid multiple representations of the same fact.

Bad:

```ts
selectedCustomer
selectedCustomerId
selectedRowIndex
hasSelection
```

Often a single authoritative identity is enough:

```ts
const [selectedCustomerId, setSelectedCustomerId] =
  useState<CustomerId | null>(null);
```

Derive the selected object from authoritative data.

## Derived state

Bad:

```tsx
const [fullName, setFullName] = useState("");

useEffect(() => {
  setFullName(`${firstName} ${lastName}`);
}, [firstName, lastName]);
```

Prefer:

```ts
const fullName = `${firstName} ${lastName}`;
```

## Props copied into state

Copy props into state only when the component intentionally owns:

- an initial snapshot; or
- an editable draft with explicit synchronization/conflict semantics.

Otherwise, maintain one owner.

## Explicit workflow states

Multiple booleans are a signal when contradictory combinations are possible.

Prefer:

```ts
type EditorState =
  | { type: "viewing"; customer: Customer }
  | { type: "editing"; draft: CustomerDraft }
  | { type: "saving"; draft: CustomerDraft }
  | { type: "confirming-delete"; customer: Customer }
  | { type: "error"; error: Error };
```

Use reducers when transitions between related fields are important and semantic. Do not use a reducer merely because several `useState` calls exist.

Use a state-machine library only when guards, cancellation, concurrency, spawned workflows, or transition complexity justify it.

## Effects synchronize external systems

An Effect should answer:

> Which external system is React synchronizing with?

Examples:

- subscription;
- browser API;
- timer;
- WebSocket;
- third-party imperative widget;
- external store;
- telemetry lifecycle.

## Do not use Effects for derived state

Bad:

```tsx
useEffect(() => {
  setVisibleCustomers(filterCustomers(customers, filter));
}, [customers, filter]);
```

Prefer direct derivation.

## Do not use Effects as event workflows

Bad:

```tsx
const handleSave = () => setShouldSave(true);

useEffect(() => {
  if (shouldSave) saveCustomer();
}, [shouldSave]);
```

Prefer:

```tsx
const handleSave = () => actions.saveCustomer();
```

## One Effect, one synchronization responsibility

Separate independent external lifecycles unless they genuinely form one synchronization process.

## Honest dependencies

Do not omit dependencies, hide reactive values in refs, or suppress lint only to force an Effect to run less often.

If correct dependencies cause incorrect behavior, redesign the synchronization.

## Async race handling

When asynchronous work can overlap, use the project-appropriate mechanism:

- `AbortSignal`;
- cancellation;
- request identity;
- stale-result guard;
- query/mutation library semantics.

An older request must not silently overwrite newer authoritative state.
