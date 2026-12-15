---
title: Declare Drizzle timestamp columns with withTimezone true
summary: timestamp() with no options is timestamp without time zone; pass { withTimezone: true } for every instant.
impact: high
applies: [typescript, drizzle@<1]
implements: principles/database/store-instants-as-timestamptz
sources: [https://orm.drizzle.team/docs/column-types/pg]
---

## Rule

Declare every `timestamp()` column that records an instant with `{ withTimezone: true }`, `createdAt` and `updatedAt` included.

## Why

Drizzle's `timestamp()` with no options generates `timestamp without time zone`, so the schema reads correctly while the stored values lose their zone.

## Incorrect

```ts
createdAt: timestamp("created_at").defaultNow().notNull(),
```

## Correct

```ts
createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
```
