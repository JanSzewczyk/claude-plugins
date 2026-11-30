---
title: Return expected failures as [error, data] tuples, not exceptions
summary: Why fallible functions return Result<T> on the ServiceError template, what alternatives cost, where the tuple ends.
impact: high
applies: [typescript]
decides: [errors/typescript/return-an-error-data-tuple-from-every-fallible-function, errors/typescript/extend-service-error-with-a-subclass-per-layer, errors/typescript/send-every-http-call-through-one-request-helper, errors/typescript/return-a-caught-error-without-logging-it, errors/typescript/branch-on-error-kind-flags-not-messages]
sources: [https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-6.html#control-flow-analysis-for-destructured-discriminated-unions, https://go.dev/blog/errors-are-values, https://github.com/supermacro/neverthrow, https://effect.website/docs/error-management/expected-errors/, https://v5.chriskrycho.com/notes/to-throw-or-not-to-throw-in-typescript/]
---

## Decision

Every exported function whose work can fail for a reason the caller must handle (a request, a query, a file, parsing outside input) returns `Promise<Result<T>>`, where `Result<T, E> = [E, null] | [null, T]` and `E` is the project's `ServiceError` or a subclass of it. The function that catches maps the raw error with `categorizeServiceError` or returns its layer's own factory error, and nothing throws across the boundary; callers pass errors up unchanged, and the one that decides what the user sees checks `if (error)`, which narrows `data` to `T`, branches on the error's flags and logs once. HTTP APIs are called only through one `request` helper per API. Bugs still throw, and where a result reaches its boundary (a UI handler, an HTTP response, a framework action, a page's loader that throws to the error boundary) it takes that boundary's own shape.

## Options

| Option | Cost | Fits when |
| --- | --- | --- |
| Throw exceptions | Nothing in the type says a function throws, so a forgotten `try/catch` compiles and fails at runtime; `catch (error)` is `unknown` | Bugs and invariants that no caller can handle |
| `[error, data]` tuple (chosen) | No dependency; one `if (error)` per call; a caller can still name the error and never check it | Any codebase; the default here |
| `{ success, data, error }` object | Same guarantees as the tuple with named fields, but more to type at every call site | A boundary shape, such as the shared `ActionResponse<T>` a server action returns |
| Result library (`neverthrow`, Effect) | A dependency and a chaining API to learn; typed error channels and combinators in return | Long pipelines that combine many fallible steps, where `if (error)` chains get deep |

The order `[error, data]` puts the error first, so reaching the data means naming the error.

## Layouts

```
caller (UI handler, HTTP handler, action)   checks if (error), branches on flags, logs once, answers in its own shape
  └─ service function → Promise<Result<T>>   business rules; passes errors up unchanged
       ├─ data access → Promise<Result<T>>     catch → categorizeServiceError(error, "Thing")
       └─ API client  → Promise<Result<T>>     request helper: timeout, response.ok, parse
lib/service-error.ts                          ServiceError template, Result<T, E>, categorizeServiceError
<layer>/errors.ts                             a subclass (ApiError, PaymentError) with its own codes and factories
```

## Evolution

- A layer keeps returning a failure the shared codes cannot name (a declined card, a quota): add a subclass in that layer's file with the code and a factory; move a code into the base only when callers in several layers branch on it.
- `if (error) return [error, null]` chains grow past three or four steps in one function and errors must be combined or recovered: consider `neverthrow` for that module; only its exported functions must return the tuple.
- Moving an existing throwing function: change its return type to `Result<T>`, wrap its body in one `try`, then fix the call sites the compiler now flags, one module at a time.
