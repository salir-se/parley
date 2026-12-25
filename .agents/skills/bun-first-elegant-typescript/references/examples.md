# Good and bad TypeScript examples

Read the pair relevant to the change. Each block is independent. A change labeled **Fix** corrects behavior or strengthens a contract, so cover it with a regression test. A **Design** pair changes an API or representation and requires checking callers. A **Refactor** preserves the stated behavior. Avoid applying any pair mechanically.

- [Layout and vocabulary](#layout-and-vocabulary)
- [Functions and control flow](#functions-and-control-flow)
- [Types and boundaries](#types-and-boundaries)
- [Effects and failure](#effects-and-failure)
- [Changeability and cost](#changeability-and-cost)
- [React and tests](#react-and-tests)

## Layout and vocabulary

### 1. Group steps by meaning · Refactor

Bad

```ts
export function total(xs: readonly number[], r: number): number {
  const x = xs.reduce((a, b) => a + b, 0);
  const d = Math.round(x * r);
  const y = x - d;
  return Math.max(0, y);
}
```

Good

```ts
export function total(pricesCents: readonly number[], discountRate: number): number {
  const subtotalCents = pricesCents.reduce((sum, price) => sum + price, 0);

  const discountCents = Math.round(subtotalCents * discountRate);
  const discountedCents = subtotalCents - discountCents;

  return Math.max(0, discountedCents);
}
```

The input contract uses whole cents and a fractional rate. Rounding still happens once on the subtotal. A change to round each item would be a different pricing policy.

### 2. Make initialization and ownership visible · Design

Bad

```ts
export * from './everything.ts';
```

Good

```ts
import './register-provider.ts';

export { createClient } from './client.ts';
export type { ClientOptions } from './client.ts';
```

Use this as a deliberate package entry point. Check the original public surface, side effects and cycles before narrowing exports. Keep registration only if this entry point owns initialization.

### 3. Record the constraint a reader cannot infer · Refactor

Bad

```ts
// Subtract 30 seconds.
export const refreshAt = (expiresAtMs: number) => expiresAtMs - 30_000;
```

Good

```ts
// The issuer and the worker can disagree by up to 30 seconds.
const CLOCK_SKEW_MS = 30_000;

export function refreshAt(expiresAtMs: number): number {
  return expiresAtMs - CLOCK_SKEW_MS;
}
```

Use a documented allowance from the real service. For a temporary workaround specify the issue or condition for removing it.

## Functions and control flow

### 4. Keep authorization order obvious · Refactor

Bad

```ts
export function canPublish(active: boolean, admin: boolean, ownsDraft: () => boolean): boolean {
  if (active) {
    if (admin) {
      return true;
    } else {
      return ownsDraft();
    }
  } else {
    return false;
  }
}
```

Good

```ts
export function canPublish(active: boolean, admin: boolean, ownsDraft: () => boolean): boolean {
  if (!active) {
    return false;
  }

  return admin || ownsDraft();
}
```

Preserve the lazy lookup. Test that inactive users and active admins skip it. The positional booleans remain for compatibility. At an API redesign, consider a named object.

### 5. Show units and decisions at the call site · Design

Bad

```ts
declare function send(email: string, preview: boolean, timeout: number): Promise<void>;
await send('reader@example.com', false, 5000);
```

Good

```ts
interface DeliveryOptions {
  readonly email: string;
  readonly mode: 'preview' | 'deliver';
  readonly timeoutMs: number;
}

declare function send(options: DeliveryOptions): Promise<void>;

await send({
  email: 'reader@example.com',
  mode: 'deliver',
  timeoutMs: 5_000,
});
```

Keep the mode a union when the same operation has two policies. Use separate operations if preview and delivery have unrelated contracts.

### 6. Preserve intentional zero · Fix

Bad

```ts
export function retryLimit(limit?: number): number {
  return limit || 3;
}
```

Good

```ts
export function retryLimit(limit?: number): number {
  return limit ?? 3;
}
```

Check zero, absence and positive limits separately. See the executable starter for invalid counters and precedence between stop reasons.

### 7. Make precedence visible · Refactor

Bad

```ts
export const label = (busy: boolean, failed: boolean) => (busy ? 'Waiting' : failed ? 'Failed' : 'Ready');
```

Good

```ts
export function label(busy: boolean, failed: boolean): string {
  if (busy) {
    return 'Waiting';
  }

  return failed ? 'Failed' : 'Ready';
}
```

Busy still wins when both flags are true. If that combination is illegal, redesign the type in a separate change.

## Types and boundaries

### 8. Validate a minimal external contract · Fix

Bad

```ts
export function readId(raw: string): string {
  return (JSON.parse(raw) as { id: string }).id;
}
```

Good

```ts
export function readId(raw: string): string {
  const value: unknown = JSON.parse(raw);

  if (typeof value !== 'object' || value === null || !('id' in value)) {
    throw new TypeError('Expected an object with an id');
  }

  const id = value.id;
  if (typeof id !== 'string' || id.trim().length === 0) {
    throw new TypeError('Expected a nonblank id');
  }

  return id;
}
```

Separate invalid JSON from invalid shape. Preserve the original identifier. Prefer the project's schema parser if it already describes this boundary.

### 9. Represent exclusive states · Design

Bad

```ts
export interface LoadState {
  loading: boolean;
  value?: string;
  error?: Error;
}
```

Good

```ts
export type LoadState =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly value: string }
  | { readonly status: 'failed'; readonly error: Error };

export function describe(state: LoadState): string {
  switch (state.status) {
    case 'loading':
      return 'Loading';
    case 'ready':
      return state.value;
    case 'failed':
      return 'Could not load';
  }

  const unreachable: never = state;
  return unreachable;
}
```

The example assumes no cached value during loading. Add a separate refreshing case when stale data is legitimate. Keep detailed errors away from public UI.

### 10. Check a complete lookup · Fix

Bad

```ts
export const retries = { read: 3 } as Record<'read' | 'write', number>;
```

Good

```ts
type Operation = 'read' | 'write';

export const retries = {
  read: 3,
  write: 0,
} as const satisfies Record<Operation, number>;
```

Here the service allows read retries and forbids write retries. An added operation now requires a decision.

### 11. Expose absence in the signature · Design

Bad

```ts
export function first<T>(values: T[]): T {
  return values[0]!;
}
```

Good

```ts
export function first<T>(values: readonly T[]): T | undefined {
  return values[0];
}
```

If nonempty input is a real precondition, accept a validated `readonly [T, ...T[]]` instead. A generic earns its place by preserving the element type.

## Effects and failure

### 12. Wait for writes in order · Fix

Bad

```ts
export async function saveAll(ids: string[], save: (id: string) => Promise<void>): Promise<void> {
  ids.forEach(async (id) => {
    await save(id);
  });
}
```

Good

```ts
export async function saveAll(
  ids: readonly string[],
  save: (id: string) => Promise<void>,
): Promise<void> {
  for (const id of ids) {
    await save(id);
  }
}
```

This contract requires ordered completion and stops on first failure. Prior successful writes remain. For small independent work with aggregate failure, use `await Promise.all(ids.map((id) => save(id)))`. Bound larger workloads.

### 13. Keep rejection ownership visible · Fix

Bad

```ts
export function submit(save: () => Promise<void>): void {
  void save();
}
```

Good

```ts
export async function submit(save: () => Promise<void>): Promise<void> {
  try {
    await save();
  } catch (cause) {
    throw new Error('Could not save the draft', { cause });
  }
}
```

Require the caller to handle this returned promise. For an event callback whose return is ignored, handle the rejection in the callback through a non-throwing reporter. For a Worker background task, register its lifetime with the runtime.

### 14. Separate a decision from the clock · Design

Bad

```ts
export function expired(deadlineMs: number): boolean {
  return Date.now() >= deadlineMs;
}
```

Good

```ts
export function expired(deadlineMs: number, nowMs: number): boolean {
  return nowMs >= deadlineMs;
}
```

Sample time at the required point in the caller. Test just before, exactly at and just after expiry. Avoid adding a clock service for one comparison.

## Changeability and cost

### 15. Share a policy only when it changes together · Design

Bad

```ts
const MIN_LENGTH = 8;
export const usernameMinLength = MIN_LENGTH;
export const referenceMinLength = MIN_LENGTH;
```

Good

```ts
export const usernameMinLength = 8;
export const referenceMinLength = 8;
```

These limits have separate owners. Reuse a single definition for every enforcement of the same username policy.

### 16. Preserve duplicates and ordering while improving lookup · Refactor

Bad for a large exclusion list

```ts
export function visible(ids: readonly string[], hidden: readonly string[]): string[] {
  return ids.filter((id) => !hidden.includes(id));
}
```

Good for repeated membership checks

```ts
export function visible(ids: readonly string[], hidden: readonly string[]): string[] {
  const hiddenIds = new Set(hidden);
  return ids.filter((id) => !hiddenIds.has(id));
}
```

Index the exclusions only. Filtering preserves input order and repeated visible IDs. Measure allocation and lookup cost before changing a small one-off list.

## React and tests

### 17. Preserve list identity and use real controls · Fix

Bad

```tsx
export function UserList({ users, onSelect }: UserListProps) {
  return users.map((user, index) => (
    <div key={index} onClick={() => onSelect(user.id)}>
      {user.name}
    </div>
  ));
}
```

Good

```tsx
interface UserListProps {
  readonly users: readonly { id: string; name: string }[];
  readonly onSelect: (id: string) => void;
}

export function UserList({ users, onSelect }: UserListProps) {
  if (users.length === 0) {
    return <p>No users found</p>;
  }

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>
          <button type="button" onClick={() => onSelect(user.id)}>
            {user.name}
          </button>
        </li>
      ))}
    </ul>
  );
}
```

Use an ID unique among siblings. Check keyboard behavior and reordering in the UI suite. The empty state is an intentional product choice.

### 18. Assert the observable policy · Fix

Bad

```ts
import { expect, test } from 'bun:test';

import { decideRetry } from '../src/retry.ts';

test('works', () => {
  expect(decideRetry({ transient: true, retriesUsed: 0, maxRetries: 0 })).toBeDefined();
});
```

Good

```ts
import { expect, test } from 'bun:test';

import { decideRetry } from '../src/retry.ts';

test('a zero limit disables retries on the first failure', () => {
  expect(decideRetry({ transient: true, retriesUsed: 0, maxRetries: 0 })).toEqual({
    action: 'stop',
    reason: 'exhausted',
  });
});
```

Both retry and stop are defined. Only the second test catches a fallback that turns zero into the default budget.
