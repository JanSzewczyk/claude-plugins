---
title: Check a count limit in a transaction that first locks the parent row
summary: Lock the owner row with .for("update"), then count and insert in the same transaction; count-then-insert overshoots.
impact: high
applies: [typescript, drizzle@<1]
implements: principles/database/make-a-check-then-write-rule-hold-inside-the-database
sources: [https://github.com/drizzle-team/drizzle-orm/blob/0.45.2/drizzle-orm/src/pg-core/query-builders/select.ts, https://orm.drizzle.team/docs/transactions, https://www.postgresql.org/docs/current/explicit-locking.html]
---

## Rule

Enforce a per-owner limit in one transaction that first selects the owner row with `.for("update")`, then counts and inserts. Every write that adds to the same owner takes the same lock first.

## Why

Two requests that each count 9 of 10 templates at the same time both insert, leaving 11; with the parent row locked, the second request waits until the first commits and then counts 10.

## Incorrect

```ts
const [, total] = await countTemplates({ contractorId });
if (total >= limit) return [ServiceError.validation("Template limit reached"), null];
return insertTemplate({ contractorId, data });
```

## Correct

```ts
try {
  const template = await db.transaction(async (tx) => {
    const [lockError] = await lockContractor({ contractorId, tx }); // select … .for("update")
    if (lockError) throw lockError;
    const [countError, total] = await countTemplates({ contractorId, tx });
    if (countError) throw countError;
    if (total >= limit) throw ServiceError.validation("Template limit reached");
    const [insertError, created] = await insertTemplate({ contractorId, data, tx });
    if (insertError) throw insertError;
    return created;
  });
  return [null, template];
} catch (error) {
  return [categorizeServiceError(error, "Template"), null];
}
```

## Exceptions

A limit kept in one counter column needs no lock: one conditional update (`set used = used + 1 where used < max`) enforces it.
