---
title: Choose the log level by what the event means; log an expected not-found at warning
summary: error for a failure to investigate, warning for an expected outcome such as not-found, info for normal events.
impact: medium
applies: [typescript, logtape]
sources: [https://logtape.org/manual/levels]
---

## Rule

Use `log.fatal` when the process cannot continue, `log.error` for a failed operation someone must investigate, `log.warn` for an expected or recoverable outcome (a lookup that finds nothing, a refused request, a retry), `log.info` for normal business events, and `log.debug`/`log.trace` for detail only development needs.

## Why

Expected outcomes logged at `error` bury real failures in noise and fire alerts nobody acts on.

## Incorrect

```ts
if (error?.isNotFound) {
  log.error("User not found", { userId: id });
}
```

## Correct

```ts
if (error?.isNotFound) {
  log.warn("User not found", { userId: id });
}
```
