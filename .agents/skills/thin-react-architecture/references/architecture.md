# Architecture Reference

Use this reference when deciding boundaries, props, controllers, commands, mappers, or dependency direction.

## Thin means low behavioral complexity

Do not equate thin with short. Judge a component by how many responsibilities and external concepts it owns.

A view can contain substantial declarative JSX while remaining thin. A short component is fat if it owns business decisions, workflows, persistence, transport details, and synchronization.

## Local reasoning tests

### Parent test

A parent should be able to use a child from its name and public contract without reading child internals.

The parent should not need knowledge of the child's DOM structure, internal state, cache API, vendor API, or HTTP parameters.

### Child test

A child should be understandable from its props and documented/scoped dependencies without reading unrelated parent or sibling implementation.

### Pure-logic test

If logic can run without React, it should normally be implemented and tested without React.

## Responsibility boundaries

### View

Owns:

- rendering;
- simple UI branching;
- composition;
- ephemeral local UI state;
- intent emission.

### Controller Hook

Owns React-specific orchestration:

- query/mutation hooks;
- router integration;
- React lifecycle integration;
- composition of pure policies/mappers/commands.

It should not become the new home for domain algorithms.

### Pure application/domain logic

Owns:

- permissions;
- eligibility;
- scoring;
- calculations;
- validation policy;
- domain transitions when framework-independent.

### Mapper / selector / presentation model

Owns non-trivial transformations required to present application/domain data to a view.

### Command / application service

Owns multi-step user/application operations such as:

```text
validate
→ mutate
→ update related application state
→ emit application event
→ handle outcome
```

Do not create a command merely to wrap one trivial function call.

### Infrastructure

Owns transport and external I/O such as HTTP, storage, vendor SDKs, and other systems.

## Narrow contracts

Prefer:

```tsx
<DeleteButton
  disabled={!canDelete}
  onDelete={deleteCustomer}
/>
```

instead of making a leaf control calculate permissions from broad objects.

Prop count is only a signal. Ten cohesive explicit props can be clearer than one opaque configuration object.

## Intent-oriented APIs

Prefer:

```ts
saveCustomer(draft)
archiveCustomer()
onCustomerSelected(id)
```

Avoid exposing implementation mechanics such as:

```ts
setLoading()
setError()
setShouldArchive()
queryClient
requestParams
```

## Variants and impossible states

A growing boolean matrix is a review signal:

```tsx
<Card compact editable selectable borderless readOnly={false} />
```

Use explicit variants, discriminated unions, or composition when modes are genuinely distinct.

## Dependency direction

A useful default:

```text
Page / feature orchestration
        ↓
Domain component
        ↓
Reusable UI
        ↓
Primitive
```

Lower reusable layers should not import page-specific state or route orchestration.

## Third-party boundaries

Add an owned adapter/facade when it materially reduces:

- vendor-type leakage;
- migration/replaceability cost;
- difficult testing;
- lifecycle/cancellation complexity;
- duplicated failure handling.

Do not wrap stable platform/library calls automatically.

Ask:

> If this dependency disappeared tomorrow, which files would have to change?

A useful boundary makes that answer narrow and predictable.
