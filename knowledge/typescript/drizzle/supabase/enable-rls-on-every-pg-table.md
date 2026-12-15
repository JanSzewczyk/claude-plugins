---
title: Chain .enableRLS() on every pgTable in a schema the Data API exposes
summary: Drizzle 0.x creates a table without RLS unless asked; .enableRLS() makes drizzle-kit enable it in the migration.
impact: critical
applies: [typescript, drizzle@<1, supabase]
implements: principles/database/supabase/enable-rls-on-every-table-in-an-exposed-schema
sources: [https://orm.drizzle.team/docs/rls, https://supabase.com/docs/guides/database/postgres/row-level-security, https://supabase.com/docs/guides/database/drizzle]
---

## Rule

Chain `.enableRLS()` on every `pgTable` in `public` or any other schema the Data API exposes, tables without policies included, so the generated migration enables row level security. The server keeps working, because the `postgres` role it connects as has `bypassrls`.

## Why

A Drizzle table with neither `.enableRLS()` nor a policy is created without RLS, so the app works while the Data API serves the whole table to anyone with the publishable key.

## Incorrect

```ts
export const projects = pgTable("projects", {
  id: uuid().primaryKey().defaultRandom(),
});
```

## Correct

```ts
export const projects = pgTable("projects", {
  id: uuid().primaryKey().defaultRandom(),
}).enableRLS();
```

## Exceptions

A project that uses only Drizzle can instead turn the Data API off in the API settings, which closes every table at once; a table in a schema the API does not expose, or whose grants to `anon` and `authenticated` are revoked, does not need it either.
