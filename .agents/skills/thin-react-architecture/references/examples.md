# Examples

## Thin page + controller

```tsx
export function CustomerPage() {
  const vm = useCustomerPageController();

  if (vm.state.type === "loading") {
    return <CustomerPageSkeleton />;
  }

  if (vm.state.type === "error") {
    return <ErrorPage error={vm.state.error} />;
  }

  return (
    <CustomerPageView
      customer={vm.state.customer}
      permissions={vm.state.permissions}
      actions={vm.actions}
    />
  );
}
```

```ts
export function useCustomerPageController() {
  const customerQuery = useCustomerQuery();
  const deleteCommand = useDeleteCustomerCommand();

  const customer = customerQuery.data;

  if (customerQuery.isLoading) {
    return {
      state: { type: "loading" as const },
      actions: EMPTY_ACTIONS,
    };
  }

  if (customerQuery.error) {
    return {
      state: {
        type: "error" as const,
        error: customerQuery.error,
      },
      actions: EMPTY_ACTIONS,
    };
  }

  return {
    state: {
      type: "ready" as const,
      customer: toCustomerPageModel(customer!),
      permissions: getCustomerPermissions(customer!),
    },
    actions: {
      delete: deleteCommand.execute,
      refresh: customerQuery.refetch,
    },
  };
}
```

## Pure permission rule

Bad:

```tsx
function CustomerActions({ customer, user }: Props) {
  const canDelete =
    user.role === "admin" ||
    (customer.ownerId === user.id && customer.status !== "locked");

  return canDelete ? <DeleteButton /> : null;
}
```

Better:

```ts
export function getCustomerPermissions(
  customer: Customer,
  user: User,
): CustomerPermissions {
  return {
    canDelete:
      user.role === "admin" ||
      (customer.ownerId === user.id && customer.status !== "locked"),
  };
}
```

```tsx
<CustomerActions
  canDelete={permissions.canDelete}
  onDelete={actions.delete}
/>
```

## Event workflow

Bad:

```tsx
const handleDelete = async () => {
  setDeleting(true);
  try {
    await api.deleteCustomer(id);
    analytics.track("customer_deleted", { id });
    await queryClient.invalidateQueries({ queryKey: ["customers"] });
    toast.success("Deleted");
    navigate("/customers");
  } finally {
    setDeleting(false);
  }
};
```

Better view:

```tsx
onDelete={actions.deleteCustomer}
```

The multi-step workflow belongs in an application command/controller boundary according to repository conventions.

## Derived state

Bad:

```tsx
const [rows, setRows] = useState<Row[]>([]);

useEffect(() => {
  setRows(toRows(customers));
}, [customers]);
```

Better:

```tsx
const rows = toRows(customers);
```

## Effect-driven action

Bad:

```tsx
const onSave = () => setSaveRequested(true);

useEffect(() => {
  if (saveRequested) save();
}, [saveRequested]);
```

Better:

```tsx
const onSave = actions.save;
```

## Narrow UI contract

Bad:

```tsx
<DeleteButton
  customer={customer}
  currentUser={user}
  organization={organization}
  subscription={subscription}
/>
```

Better:

```tsx
<DeleteButton
  disabled={!permissions.canDelete}
  onDelete={actions.delete}
/>
```
