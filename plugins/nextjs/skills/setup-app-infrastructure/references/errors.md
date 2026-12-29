# Errors: ServiceError, retry helper, error boundary

Rules: `typescript-rules` (error tuples, the ServiceError template, retries) and `nextjs-rules` (interrupts, error boundary) and `logtape-rules` (logging). Needs the logging module (`with-retry.ts` logs
through LogTape). Paths are relative to the source root.

## Files

| Copy | To | Holds |
| --- | --- | --- |
| `assets/service-error.ts` | `lib/service-error.ts` | `ServiceError` template, factories, `categorizeServiceError` skeleton |
| `assets/with-retry.ts` | `lib/with-retry.ts` | `withRetry` for tuple-returning calls: 3 attempts, 500 ms base, 10 s cap, jitter |

`with-retry.ts` imports `~/lib/service-error`; change that line if the file goes elsewhere.
It logs through LogTape: in a project that keeps another logger, use that logger there instead.

## `ServiceError`

| Member | Meaning |
| --- | --- |
| `code` | A `ServiceErrorCode` value (`as const` object): `validation`, `not-found`, `already-exists`, `permission-denied`, `data-corruption`, `unavailable`, `timeout`, `rate-limited`, `external-api`, `internal` |
| `message` | Text written for the user; build it only in the factories and constructor |
| `isRetryable` | `true` for `unavailable`, `timeout`, `rate-limited`, `external-api` |
| `isNotFound`, `isAlreadyExists`, `isPermissionDenied` | Derived from `code` |
| `cause`, `retryAfterMs` | Raw error, logged with the `error` property; upstream `Retry-After` in milliseconds |

Factories: `validation(message)`, `notFound(resource)`, `alreadyExists(resource)`, `permissionDenied(resource?)`,
`dataCorruption(resource)`, `internal(resource, cause?)`. Anything else:
`new ServiceError(ServiceErrorCode.EXTERNAL_API, "Payment service unavailable", true, { cause })`.

Every function that can fail returns `[ServiceError, null] | [null, T]`, written as that tuple union in its
signature. A project that wants a name for it adds one `Result<T, E>` alias to `lib/service-error.ts` (the
optional naming rule in `typescript-rules`); the template ships without one.

## Extend the template

Copy the base as it is. A layer that needs a failure the shared codes cannot name gets a subclass in its own file,
with its extra codes as an `as const` object passed as the type parameter and its own factories; it keeps every base member.

```ts
export const PaymentErrorCode = { CARD_DECLINED: "card-declined" } as const;
export type PaymentErrorCode = (typeof PaymentErrorCode)[keyof typeof PaymentErrorCode];

export class PaymentError extends ServiceError<PaymentErrorCode> {
  static cardDeclined() {
    return new PaymentError(PaymentErrorCode.CARD_DECLINED, "Your card was declined");
  }
}
// charge(): Promise<[PaymentError | ServiceError, null] | [null, Charge]>
```

Move a code into the base `ServiceErrorCode` only when callers in several layers branch on it.

## Fill `categorizeServiceError`

The skeleton maps in this order: abort/timeout, a string `code` on the error, an HTTP `status`, then
`internal`. Fill the `code` branch with the codes of the source being wrapped (database driver, SDK); the
`status` branch already covers fetch responses and REST client errors.

## Function shape

```ts
import "server-only";

import { categorizeServiceError, type ServiceError } from "~/lib/service-error";

export async function loadThing(input: ThingInput): Promise<[ServiceError, null] | [null, Thing]> {
  try {
    return [null, await callThatCanFail(input)];
  } catch (error) {
    return [categorizeServiceError(error, "Thing"), null];
  }
}
```

HTTP APIs go through one `request` helper per API (timeout, `response.ok`, parse), as the API client rule in
`typescript-rules` shows.

## Retry

```ts
import { withRetry } from "~/lib/with-retry";

const idempotencyKey = crypto.randomUUID(); // generated once, outside the retried function
const [error, order] = await withRetry(() => createOrder(input, idempotencyKey), { operation: "createOrder" });
```

Override per call: `withRetry(fn, ctx, { maxAttempts: 5, baseDelayMs: 200 })`.

## Root error boundary: `app/error.tsx`

```tsx
"use client";

import * as React from "react";

export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  React.useEffect(() => {
    // Runs in the browser, where the server logger does not exist
    console.error("Unhandled render error", { digest: error.digest, message: error.message });
  }, [error]);

  return (
    <main>
      <h1>Something went wrong</h1>
      <button type="button" onClick={retry}>
        Try again
      </button>
    </main>
  );
}
```

The prop is `retry` from Next.js 16.3, `unstable_retry` in 16.2, `reset` before; use the name the installed
version types. Style it with the project's design system. An error in the root layout itself needs
`app/global-error.tsx`, which renders its own `<html>` and `<body>`.

## Verify

Type-check. Search for `catch` blocks in service and db files that return `[error as Error, null]` or throw,
for tuple aliases declared outside `lib/service-error.ts` (`ServiceResult`, `ApiResult`), and for retry loops
written by hand; report them.
