# Testing Reference

## Primary rule

> If important behavior can be tested without React, design it so it can be tested without React.

## Lowest meaningful boundary

```text
Pure rule / calculation    → unit test
Mapper / selector          → unit test
Command / service          → application test
Controller composition     → Hook test when necessary
UI interaction             → component test
Feature workflow           → integration test
Critical user journey      → E2E
```

Do not force business behavior through component tests when a lower boundary owns it.

## Pure logic example

```ts
export function getCustomerPermissions(
  customer: Customer,
  user: User,
): CustomerPermissions {
  return {
    canDelete:
      user.role === "admin" ||
      customer.ownerId === user.id,
  };
}
```

Test directly:

```ts
expect(
  getCustomerPermissions(customer, admin).canDelete,
).toBe(true);
```

No React runtime is needed.

## Component-test contract

Component tests should usually follow:

```text
Given presentation state
When the user interacts
Then visible UI changes or an intent callback occurs
```

Example:

```tsx
render(
  <CustomerCard
    customer={customer}
    canDelete
    onDelete={onDelete}
  />,
);

await user.click(
  screen.getByRole("button", { name: "Delete" }),
);

expect(onDelete).toHaveBeenCalledOnce();
```

The permission algorithm itself belongs in a lower-level test.

## Provider-heavy tests

A reusable leaf component requiring all of these is a coupling signal:

```text
RouterProvider
QueryClientProvider
AuthProvider
StoreProvider
FeatureFlagProvider
API mocks
```

Page/container tests may legitimately need providers. Reusable presentation components preferably should not.

## Protect behavior before risky refactoring

Before a significant refactor:

- identify existing coverage;
- add a regression test for known failures when useful;
- add characterization coverage for important undocumented behavior when necessary.

Do not refactor behavior that is neither understood nor protected when risk is material.

## No arbitrary test ratios

Do not enforce fixed percentages of unit/component/E2E tests.

Choose test type from ownership and risk. A healthy architecture naturally allows much important behavior to be tested cheaply outside React.
