---
title: Return an error from a tuple-returning function without logging it
summary: A function returning an [error, data] tuple never logs its error, caught or passed on; its caller logs.
impact: medium
applies: [typescript]
implements: principles/logging/log-an-error-once-where-it-is-handled
---

## Rule

A function that returns an `[error, data]` tuple never logs the error it returns, neither one it caught nor one it passes on.

## Why

Logging in the function and again in its caller writes every failure twice, or three times through a service, doubling error counts and alerts.

## Incorrect

```ts
} catch (error) {
  logger.error("Failed to load thing", error); // logged here…
  return [categorizeServiceError(error, "Thing"), null]; // …and again by the caller
}
```

## Correct

```ts
} catch (error) {
  return [categorizeServiceError(error, "Thing"), null];
}
```
