---
title: Return an [error, data] tuple from every function whose work can fail
summary: A function that does I/O, calls an API or parses input returns Result<T> and never throws across its boundary.
impact: high
applies: [typescript]
sources: [https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-6.html#control-flow-analysis-for-destructured-discriminated-unions, https://go.dev/blog/errors-are-values]
---

## Rule

Type every exported function whose work can fail for a reason the caller must handle (a request, a query, a file, parsing outside input) as `Promise<Result<T>>`, with `type Result<T, E extends ServiceError<string> = ServiceError> = [E, null] | [null, T]` declared once in the project. Wrap every call that can throw in one `try`, returning `[null, data]` on success and the caught error mapped onto the project's error type on failure; a function that only calls Result-returning functions passes their error on unchanged. Never let an exception cross the function's boundary.

## Why

A function that throws lets every caller forget the `try/catch`, and TypeScript cannot say which functions throw, so a failed request surfaces as an unhandled error instead of a message the caller chose; the tuple puts the error in the caller's hands at every call site, and the `if (error)` check narrows `data` to `T`.

## Incorrect

```ts
export async function loadThing(input: ThingInput): Promise<Thing> {
  return callThatCanFail(input); // throws: nothing tells the caller to handle it
}
```

## Correct

```ts
export async function loadThing(input: ThingInput): Promise<Result<Thing>> {
  try {
    return [null, await callThatCanFail(input)];
  } catch (error) {
    return [categorizeServiceError(error, "Thing"), null];
  }
}

const [error, thing] = await loadThing(input);
if (error) return handle(error);
use(thing); // Thing
```

## Exceptions

A programming error (a broken invariant, an impossible branch) still throws. Where a result reaches its boundary, it takes that boundary's shape instead: a UI event handler shows a message, an HTTP handler answers with a status, a page's loader throws to the error boundary. A module built on a Result library (`neverthrow`) converts to the tuple at its exported functions only.
