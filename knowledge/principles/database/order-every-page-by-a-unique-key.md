---
title: Order every paginated query by a unique key
summary: Rows with equal sort values come back in any order, so offset pages repeat some rows and skip others.
impact: high
applies: [postgres]
expects: [typescript]
sources: [https://www.postgresql.org/docs/current/queries-limit.html, https://orm.drizzle.team/docs/guides/limit-offset-pagination, https://orm.drizzle.team/docs/guides/cursor-based-pagination]
---

## Rule

End the `ORDER BY` of every query that returns one page of rows with columns that are unique together, usually the primary key after the column the user sorts by.

## Why

When two rows share the sort value (the same `updated_at`), Postgres may return them in a different order on the next query, so a row shows up on two pages or on none. A cursor page needs the same unique tail, because a cursor on a non-unique column cannot say where the page ended.
