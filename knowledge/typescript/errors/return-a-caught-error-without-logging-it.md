---
title: Return an error from a Result function without logging it
summary: A function that returns a Result never logs the error in it, caught or passed on; logging is its caller's job.
impact: medium
applies: [typescript]
implements: principles/logging/log-an-error-once-where-it-is-handled
---

## Rule

A function that returns a `Result` never logs the error it returns, neither one it caught nor one it passes on.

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
