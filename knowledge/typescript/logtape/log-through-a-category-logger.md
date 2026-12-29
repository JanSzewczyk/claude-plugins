---
title: Log through one getLogger([app, module, layer]) logger per file, never through console
summary: Each file creates const log = getLogger(["app", "budgets", "db"]); the category names the code, no console.*.
impact: high
applies: [typescript, logtape]
sources: [https://logtape.org/manual/categories, https://logtape.org/manual/library]
---

## Rule

At the top of each file that logs, create `const log = getLogger([root, module, layer])` from `@logtape/logtape` and log only through it. The root is `"app"`, the service's name when several services share a log store, or the package name in a library; then come the module and, where there is one, its layer (`["app", "budgets", "db"]`). Code never calls `console.*` to log.

## Why

A line written through `console` has no category, so it cannot be filtered or traced back to its code, and it bypasses the configured level, redaction and request id.

## Incorrect

```ts
export async function getBudget(id: string) {
  console.log("loading budget", id);
}
```

## Correct

```ts
import { getLogger } from "@logtape/logtape";

const log = getLogger(["app", "budgets", "db"]);

export async function getBudget(id: string) {
  log.debug("Budget loaded", { budgetId: id });
}
```

## Exceptions

Text a CLI prints for its user is output, not a log: write it with `console`. Browser code that configures no logger (an error boundary) may call `console.error`.
