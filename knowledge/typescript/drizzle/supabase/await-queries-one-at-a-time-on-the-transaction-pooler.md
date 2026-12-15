---
title: Await queries one at a time on the Supabase transaction pooler
summary: postgres.js pipelines concurrent queries, which through transaction mode can hang or mix up rows; avoid Promise.all.
impact: high
applies: [typescript, drizzle@<1, supabase, postgres-js]
sources: [https://supabase.com/docs/guides/database/postgres-js, https://supabase.com/docs/guides/database/connecting-to-postgres]
---

## Rule

When the client connects through the transaction pooler, await each query before sending the next, inside and outside transactions; do not start queries together with `Promise.all`.

## Why

Supabase warns that postgres.js pipelines queries by default and that, with transaction mode, this can hang queries or return mismatched rows; as of its docs no option turns pipelining off (`max_pipeline: 0` breaks `sql.begin()`). Keeping every query on the pooler sequential, inside `db.transaction()` too, is our convention derived from that warning: Supabase does not name `Promise.all`, and postgres.js itself allows pipelining inside a transaction.

## Incorrect

```ts
const [[listError, rows], [countError, total]] = await Promise.all([
  listProjects({ contractorId, page }),
  countProjects({ contractorId }),
]);
```

## Correct

```ts
const [listError, rows] = await listProjects({ contractorId, page });
if (listError) return [listError, null];
const [countError, total] = await countProjects({ contractorId });
if (countError) return [countError, null];
```

## Exceptions

A client on the direct connection or the session pooler may run queries concurrently.
