export type RetryDecision =
  | { readonly action: 'stop'; readonly reason: 'permanent' | 'exhausted' }
  | { readonly action: 'retry'; readonly delayMs: number };

export interface RetryInput {
  readonly transient: boolean;
  readonly retriesUsed: number;
  readonly maxRetries?: number;
}

const DEFAULT_MAX_RETRIES = 3;
const RETRY_DELAY_MS = 500;

/** Count retries after the initial attempt. A limit of zero disables retries. */
export function decideRetry(input: RetryInput): RetryDecision {
  const maxRetries = input.maxRetries ?? DEFAULT_MAX_RETRIES;
  validateCount(input.retriesUsed);
  validateCount(maxRetries);

  if (!input.transient) {
    return { action: 'stop', reason: 'permanent' };
  }

  if (input.retriesUsed >= maxRetries) {
    return { action: 'stop', reason: 'exhausted' };
  }

  return { action: 'retry', delayMs: RETRY_DELAY_MS };
}

function validateCount(count: number): void {
  if (!Number.isSafeInteger(count) || count < 0) {
    throw new RangeError('Retry counts must be non-negative safe integers');
  }
}
