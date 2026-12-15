---
title: Declare Drizzle string columns with text() and put a real limit in check()
summary: varchar({ length: 255 }) by habit fails valid input; use text() and add check() only for a limit the domain has.
impact: medium
applies: [typescript, drizzle@<1]
implements: principles/database/store-strings-as-text-and-state-a-real-limit-as-a-check
sources: [https://wiki.postgresql.org/wiki/Don%27t_Do_This, https://www.postgresql.org/docs/current/datatype-character.html, https://orm.drizzle.team/docs/column-types/pg, https://orm.drizzle.team/docs/indexes-constraints]
---

## Rule

Declare string columns with `text()`. When the domain has a real maximum, add `` check("<table>_<column>_length", sql`char_length(${t.<column>}) <= n`) `` to the table's third argument.

## Why

`varchar({ length: 255 })` rejects a 256-character value with error 22001 at insert time, though nothing in the domain said 255.

## Incorrect

```ts
export const templates = pgTable("templates", {
  name: varchar("name", { length: 255 }).notNull(),
});
```

## Correct

```ts
export const templates = pgTable(
  "templates",
  { name: text("name").notNull() },
  (t) => [check("templates_name_length", sql`char_length(${t.name}) <= 120`)],
);
```

## Exceptions

`varchar({ length: n })` is fine when you deliberately want the column type itself to reject longer input, or need the schema to port to another database.
