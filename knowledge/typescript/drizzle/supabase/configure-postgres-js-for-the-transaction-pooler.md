---
title: Create one postgres.js client for the transaction pooler with prepare false and max 1
summary: Build it once at module scope with prepare: false, max: 1 and ssl: "require" for serverless code on port 6543.
impact: high
applies: [typescript, drizzle@<1, supabase, postgres-js]
sources: [https://supabase.com/docs/guides/database/postgres-js, https://supabase.com/docs/guides/database/drizzle, https://supabase.com/docs/guides/database/connecting-to-postgres, https://github.com/porsager/postgres/blob/v3.4.9/README.md]
---

## Rule

Create the client once, in a `server-only` module, as `postgres(env.DATABASE_URL, { prepare: false, max: 1, ssl: "require" })` with the transaction pooler URL, and pass it to `drizzle()`. Raise `max` only when measurements show queries queuing inside one instance.

## Why

With postgres.js defaults, queries through the shared pooler (Supavisor) in transaction mode use prepared statements it does not support, and each warm serverless instance opens up to 10 connections, which multiplies across instances. postgres.js also leaves `ssl` off unless asked.

## Incorrect

```ts
const client = postgres(env.DATABASE_URL); // prepare true, max 10, ssl off
export const db = drizzle(client, { schema });
```

## Correct

```ts
import "server-only";

const client = postgres(env.DATABASE_URL, { prepare: false, max: 1, ssl: "require" });
export const db = drizzle(client, { schema });
```

## Exceptions

A long-running server connects through the direct connection or the session pooler, with a larger `max`, and may keep prepared statements; so may a client on the dedicated pooler (PgBouncer 1.21 or later). A local Supabase database may not offer TLS, so `ssl: "require"` is for the hosted pooler.
