---
title: Map SQLSTATE codes to ServiceError kinds and flag only transient ones retryable
summary: 23505 alreadyExists, 23503/23514/22001 validation, 40001, 40P01 and class 08 retryable, every other code internal.
impact: high
applies: [typescript, drizzle@<1]
sources: [https://www.postgresql.org/docs/current/errcodes-appendix.html, https://www.postgresql.org/docs/current/explicit-locking.html, https://www.postgresql.org/docs/current/transaction-iso.html]
---

## Rule

In the database branch of `categorizeServiceError`, read the code with `sqlState()` from `typescript/drizzle/errors/read-the-sqlstate-from-the-drizzle-error-cause`, then map 23505 to `alreadyExists`, 23503, 23514 and 22001 to `validation` with a message for each, and 40001, 40P01, class 08 and 53300 to a retryable error; map every other code, 42P01 and 23502 included, to `internal`. The flag only marks the failure as transient: which calls `withRetry` wraps stays with `typescript/errors/retry-only-service-errors-flagged-retryable`.

## Why

A deadlock or serialization failure mapped to `internal` is never retried although re-running the rolled-back transaction succeeds, and a missing table (42P01) mapped to `notFound` shows "not found" for a migration that was never applied. The Postgres docs require retrying the whole transaction after 40001; flagging 40P01, class 08 and 53300 as well is our convention. A 40001 or 40P01 rolled everything back, so re-running a create is safe, while a class 08 error during commit may have committed, so a write is re-run after it only with an idempotency key.

## Incorrect

```ts
if (code === "23505") return ServiceError.alreadyExists(resource);
if (code === "42P01") return ServiceError.notFound(resource); // a missing migration shown as a missing row
return ServiceError.internal(resource, error);                // deadlocks are never retried
```

## Correct

```ts
const code = sqlState(error);
if (code === "23505") return ServiceError.alreadyExists(resource);
if (code === "23503") return ServiceError.validation(`${resource} is linked to a record that is missing or still in use`);
if (code === "23514" || code === "22001") return ServiceError.validation(`Check the ${resource} fields`);
if (code === "40001" || code === "40P01")
  return new ServiceError(ServiceErrorCode.INTERNAL, `${resource} changed at the same time, try again`, true, { cause: error });
if (code?.startsWith("08") || code === "53300")
  return new ServiceError(ServiceErrorCode.UNAVAILABLE, `${resource} service unavailable`, true, { cause: error });
// every other code falls through to ServiceError.internal(resource, error)
```
