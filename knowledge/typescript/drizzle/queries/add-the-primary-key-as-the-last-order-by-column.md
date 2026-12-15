---
title: Add the primary key as the last orderBy column of a paginated Drizzle query
summary: orderBy(desc(updatedAt)) alone lets rows with equal timestamps move between pages; end it with the id.
impact: high
applies: [typescript, drizzle@<1]
implements: principles/database/order-every-page-by-a-unique-key
sources: [https://orm.drizzle.team/docs/guides/limit-offset-pagination, https://www.postgresql.org/docs/current/queries-limit.html]
---

## Rule

End the `.orderBy()` of every paginated query (`.limit()` with `.offset()`, or a list read page by page) with the table's primary key, in the same direction as the column before it.

## Why

Rows that share `updatedAt` come back in a different order from one page query to the next, so the list shows a project twice or never.

## Incorrect

```ts
db.select().from(projects).where(eq(projects.contractorId, contractorId))
  .orderBy(desc(projects.updatedAt))
  .limit(pageSize).offset(page * pageSize);
```

## Correct

```ts
db.select().from(projects).where(eq(projects.contractorId, contractorId))
  .orderBy(desc(projects.updatedAt), desc(projects.id))
  .limit(pageSize).offset(page * pageSize);
```
