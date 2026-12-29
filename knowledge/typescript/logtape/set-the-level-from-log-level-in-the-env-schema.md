---
title: Set the level from a validated LOG_LEVEL that uses LogTape's names, with warning, not warn
summary: LOG_LEVEL is an enum in the env schema (debug locally, info in production); the level is called warning.
impact: medium
applies: [typescript, logtape, t3-env]
sources: [https://logtape.org/manual/levels, https://env.t3.gg/docs/core]
---

## Rule

Declare `LOG_LEVEL` in the env schema as `z.enum(["fatal", "error", "warning", "info", "debug", "trace"]).default("info")` and pass `env.LOG_LEVEL` as `lowestLevel` of the app's category. Use `debug` locally and `info` in production.

## Why

The method is `log.warn` but the level is `"warning"`: a `LOG_LEVEL=warn` kept from another logger is not a LogTape level, and an unvalidated one surfaces as a runtime error in the logging setup instead of an env error that names the variable.

## Incorrect

```ts
{ category: "app", lowestLevel: (process.env.LOG_LEVEL ?? "warn") as LogLevel, sinks: ["console"] }
```

## Correct

```ts
{ category: "app", lowestLevel: env.LOG_LEVEL, sinks: ["console"] }
```

## Exceptions

Where `configureLogging()` can run with `SKIP_ENV_VALIDATION`, the schema default does not apply: keep `env.LOG_LEVEL ?? "info"` at this one call site.
