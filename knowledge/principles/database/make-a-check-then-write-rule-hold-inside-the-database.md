---
title: Make a check-then-write rule hold inside the database, not in an earlier read
summary: Two requests both pass a read-then-write check; a constraint, a conditional write or a parent row lock closes it.
impact: high
applies: [postgres]
expects: [typescript]
sources: [https://www.postgresql.org/docs/current/transaction-iso.html, https://www.postgresql.org/docs/current/explicit-locking.html]
---

## Rule

Enforce a rule that a write must respect (an owner, a limit, uniqueness) where the database sees the rule and the write together: a constraint, a condition in the write's own `WHERE`, or a lock on the parent row taken before the read. A check made in an earlier statement may stay for a clearer message, never as the guard.

## Why

Under Read Committed each statement sees its own snapshot, so two concurrent requests both read "under the limit" and both insert, and a test that sends one request at a time never shows it. For the same reason two concurrent inserts can both pass an existence check, and only a unique constraint rejects the second.
