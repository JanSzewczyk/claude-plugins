---
title: Point drizzle-kit at a direct or session connection, not the transaction pooler
summary: drizzle.config.ts reads its own direct URL; the transaction pooler on port 6543 is for the app's short queries.
impact: high
applies: [typescript, drizzle@<1, supabase]
sources: [https://supabase.com/docs/guides/database/connecting-to-postgres, https://orm.drizzle.team/docs/drizzle-config-file]
---

## Rule

Give `drizzle.config.ts` its own URL for the direct connection (`db.<ref>.supabase.co:5432`) or, where IPv6 is not available, the session pooler (port 5432), and keep the transaction pooler URL (port 6543) for the app.

## Why

Reusing the app's `DATABASE_URL` runs migrations through the transaction pooler, which hands each transaction a different server connection, and the shared pooler does not support prepared statements in that mode. Supabase's connection guide sends migrations, `pg_dump` and restores, which run as single sessions, to the direct connection instead; the Drizzle page only documents `dbCredentials`.

## Incorrect

```ts
dbCredentials: { url: env.DATABASE_URL }, // transaction pooler :6543, the app's URL
```

## Correct

```ts
dbCredentials: { url: env.DATABASE_DIRECT_URL }, // db.<ref>.supabase.co:5432 or the session pooler :5432
```
