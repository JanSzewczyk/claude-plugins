---
title: Log a returned error with withError, its errorCode, isRetryable and the operation ids
summary: The handler's log of a returned ServiceError carries withError, errorCode, isRetryable and ids, at the right level.
impact: medium
applies: [typescript, loglayer]
implements: principles/logging/log-an-error-once-where-it-is-handled
sources: [https://loglayer.dev/logging-api/error-handling]
---

## Rule

The server action or route handler that handles a returned `ServiceError` logs it once with LogLayer: `.withError(error)`, and `errorCode`, `isRetryable` and the operation's ids in `.withMetadata()`. An expected refusal (`isNotFound`, `isAlreadyExists`, `isPermissionDenied`, `validation`) is logged at warn without `withError`; the rest at error.

## Why

A handler log that carries only a message cannot be grouped by error code or traced to the record, and without `withError` the stack and cause are lost, so a spike of failures shows up as one line of text nobody can act on.

## Incorrect

```ts
const [error] = await updateBudget(input);
if (error) {
  log.error("Update budget failed"); // no error, no code, no ids
  return { success: false, error: "Could not save the budget" };
}
```

## Correct

```ts
const [error] = await updateBudget(input);
if (error) {
  const entry = log.withMetadata({ budgetId: input.id, errorCode: error.code, isRetryable: error.isRetryable });
  if (error.isNotFound) entry.warn("Budget to update not found");
  else entry.withError(error).error("Update budget failed");
  return { success: false, error: "Could not save the budget" };
}
```

## Exceptions

The function that catches a thrown exception wraps it as the `cause` of the `ServiceError` it returns, so the handler's `withError` carries it.
