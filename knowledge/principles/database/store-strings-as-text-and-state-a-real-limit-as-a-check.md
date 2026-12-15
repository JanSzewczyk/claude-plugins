---
title: Store strings as text and state a real length limit as a CHECK constraint
summary: varchar(255) is an arbitrary limit that rejects valid long values; text plus a CHECK states a limit you mean.
impact: medium
applies: [postgres]
expects: [typescript]
sources: [https://wiki.postgresql.org/wiki/Don%27t_Do_This, https://www.postgresql.org/docs/current/datatype-character.html]
---

## Rule

Declare string columns as `text`. When the domain has a real maximum length, add it as a named `CHECK (char_length(column) <= n)`.

## Why

A `varchar(255)` copied by habit rejects a legitimate 256-character value with error 22001 in production, while `text` is stored the same way and costs nothing extra. A named `CHECK` appears only where the domain has a limit, so every limit in the schema is a stated decision rather than a habit.

## Exceptions

`varchar(n)` is fine when you deliberately want the column type itself to reject longer input, or need the schema to port to another database.
