---
title: Map a raw sql count with .mapWith(Number), because sql<number> converts nothing
summary: With postgres.js defaults count(*) returns a string; sql<number> changes only the type, .mapWith(Number) the value.
impact: high
applies: [typescript, drizzle@<1]
sources: [https://orm.drizzle.team/docs/sql, https://orm.drizzle.team/docs/guides/count-rows, https://github.com/porsager/postgres/blob/v3.4.9/README.md]
---

## Rule

Count with Drizzle's `count()` helper, which converts its result at runtime. When a count or another `bigint` has to be written with `sql`, end it with `.mapWith(Number)` instead of typing it `sql<number>`.

## Why

`sql<number>` is a compile-time type only, so a `count(*)` that postgres.js returns as the string `"3"` (its default for `bigint`) is typed `number`, and `total + 1` gives `"31"` without a type error.

## Incorrect

```ts
templateCount: sql<number>`coalesce(count(${templates.id}), 0)`,
```

## Correct

```ts
templateCount: sql`coalesce(count(${templates.id}), 0)`.mapWith(Number),
```

## Exceptions

A `sum` or `avg` of a `numeric` column stays a string, or goes to a decimal type, never through `Number`, which loses precision.
