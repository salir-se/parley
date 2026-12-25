import { expect, test } from 'bun:test';

import { decideRetry } from '../src/retry.ts';

test('a zero limit disables retries on the first failure', () => {
  expect(decideRetry({ transient: true, retriesUsed: 0, maxRetries: 0 })).toEqual({
    action: 'stop',
    reason: 'exhausted',
  });
});

test('the default budget allows a third retry', () => {
  expect(decideRetry({ transient: true, retriesUsed: 2 })).toEqual({
    action: 'retry',
    delayMs: 500,
  });
});

test('stop as soon as the default budget is used', () => {
  expect(decideRetry({ transient: true, retriesUsed: 3 })).toEqual({
    action: 'stop',
    reason: 'exhausted',
  });
});

test('a permanent failure takes precedence over exhaustion', () => {
  expect(decideRetry({ transient: false, retriesUsed: 1, maxRetries: 1 })).toEqual({
    action: 'stop',
    reason: 'permanent',
  });
});

test('a custom budget can exceed the default', () => {
  expect(decideRetry({ transient: true, retriesUsed: 3, maxRetries: 4 }).action).toBe('retry');
});

test('reject invalid counters even for a permanent failure', () => {
  for (const count of [-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    expect(() => decideRetry({ transient: false, retriesUsed: count })).toThrow(RangeError);
    expect(() => decideRetry({ transient: true, retriesUsed: 0, maxRetries: count })).toThrow(
      RangeError,
    );
  }
});
