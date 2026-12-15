---
title: Read the SQLSTATE from the DrizzleQueryError's cause, not from the error itself
summary: Drizzle 0.44+ wraps every driver error; the code sits on error.cause and the message holds the SQL and params.
impact: critical
applies: [typescript, drizzle@<1]
sources: [https://github.com/drizzle-team/drizzle-orm/blob/0.45.2/drizzle-orm/src/errors.ts, https://github.com/drizzle-team/drizzle-orm/releases/tag/0.44.0]
---

## Rule

Unwrap a caught error with `error instanceof DrizzleQueryError ? error.cause : error` before reading its `code`, and build test fixtures as `new DrizzleQueryError(query, params, driverError)`, not as bare `{ code }` objects.

## Why

Since Drizzle 0.44 every failed query throws a `DrizzleQueryError` that has no `code`, so a mapper reading `error.code` turns every unique or foreign-key violation into an internal error while tests built from `{ code: "23505" }` keep passing. The wrapper's `message` is `Failed query: <sql>` followed by the parameters, so copying it into a ServiceError or a log message leaks the query and its values.

## Incorrect

```ts
const { code } = error as { code?: string }; // undefined for every DrizzleQueryError
if (code === "23505") return ServiceError.alreadyExists(resource);
```

## Correct

```ts
import { DrizzleQueryError } from "drizzle-orm";

function sqlState(error: unknown): string | undefined {
  const source = error instanceof DrizzleQueryError ? error.cause : error;
  const code = (source as { code?: unknown } | undefined)?.code;
  return typeof code === "string" ? code : undefined;
}

// test fixture
const duplicate = new DrizzleQueryError("insert into …", [], Object.assign(new Error("duplicate key"), { code: "23505" }));
```
