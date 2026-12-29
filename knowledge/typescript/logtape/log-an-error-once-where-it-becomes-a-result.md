---
title: Log a returned error once with its errorCode, isRetryable and the operation ids
summary: The handler's log of a returned ServiceError carries error, errorCode, isRetryable and ids, at the right level.
impact: medium
applies: [typescript, logtape]
implements: principles/logging/log-an-error-once-where-it-is-handled
sources: [https://logtape.org/manual/struct]
---

## Rule

The function that handles a returned `ServiceError` (a route handler, a server action, a job) logs it once, with `errorCode`, `isRetryable` and the operation's ids as properties. An expected refusal (`isNotFound`, `isAlreadyExists`, `isPermissionDenied`, `validation`) is logged with `log.warn` without the error; the rest with `log.error` and `error`.

## Why

A handler log that carries only a message cannot be grouped by error code or traced to the record, and without `error` the stack and cause are lost, so a spike of failures shows up as one line of text nobody can act on.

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
  const fields = { budgetId: input.id, errorCode: error.code, isRetryable: error.isRetryable };
  if (error.isNotFound) log.warn("Budget to update not found", fields);
  else log.error("Update budget failed", { ...fields, error });
  return { success: false, error: "Could not save the budget" };
}
```

## Exceptions

The function that catches a thrown exception wraps it as the `cause` of the `ServiceError` it returns, so the handler's `error` carries it.
