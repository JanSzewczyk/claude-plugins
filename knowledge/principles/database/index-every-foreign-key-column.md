---
title: Index the referencing columns of every foreign key
summary: Postgres does not index a foreign key, so joins by it and deletes of the parent row scan the child table.
impact: high
applies: [postgres]
expects: [typescript]
sources: [https://www.postgresql.org/docs/current/ddl-constraints.html, https://supabase.com/docs/guides/database/database-advisors]
---

## Rule

Create an index on the referencing column, or columns, of every foreign key, in the same migration that adds the key.

## Why

A list filtered by its parent (`where contractor_id = $1`) and every delete or key update of a parent row scan the whole child table, so pages that were fast in development slow down as the table grows. Postgres indexes the referenced key but never the referencing side; Supabase's advisor reports it as lint 0001 `unindexed_foreign_keys`.

## Exceptions

A composite index whose first column is the foreign key already covers it.
