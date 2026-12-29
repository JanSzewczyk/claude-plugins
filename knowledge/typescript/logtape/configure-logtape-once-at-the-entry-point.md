---
title: Configure LogTape once, in lib/logging.ts, called by the entry point before anything logs
summary: One configureLogging() with configureSync; modules and libraries only call getLogger and never configure sinks.
impact: high
applies: [typescript, logtape]
sources: [https://logtape.org/manual/config, https://logtape.org/manual/library]
---

## Rule

Keep the whole configuration in one `configureLogging()` function (`lib/logging.ts` or the project's platform folder) that calls `configureSync({ reset: true, ... })`, and call it first in the entry point: `main()` of a service or CLI, `register()` in a Next.js `instrumentation.ts`. Route the `["logtape", "meta"]` category to the console. No other module configures sinks or levels, and a library only calls `getLogger`.

## Why

An unconfigured LogTape is silent, so an entry point that forgets the call loses every line without an error, and a library or module that configures it replaces the application's sinks. The meta category is the only place a failing sink is reported.

## Incorrect

```ts
// lib/budgets.ts: configures on import, in every process that loads it
await configure({ sinks: { console: getConsoleSink() }, loggers: [{ category: "app", sinks: ["console"] }] });
```

## Correct

```ts
// lib/logging.ts
export function configureLogging(): void {
  configureSync({
    reset: true,
    contextLocalStorage: new AsyncLocalStorage(),
    sinks: { console: consoleSink },
    loggers: [
      { category: "app", lowestLevel: env.LOG_LEVEL, sinks: ["console"] },
      { category: ["logtape", "meta"], lowestLevel: "warning", sinks: ["console"] },
    ],
  });
}

// index.ts
configureLogging();
```

## Exceptions

A browser app that logs has its own client configuration: a console sink, no `contextLocalStorage`, and a sink that sends errors to a server only when the project has an endpoint for them.
