---
title: Enable row level security on every table in a schema the Data API exposes
summary: Without RLS anyone with the project URL and the publishable key can read, change and delete the table.
impact: critical
applies: [postgres, supabase]
expects: [typescript]
sources: [https://supabase.com/docs/guides/database/postgres/row-level-security, https://supabase.com/docs/guides/api/securing-your-api, https://supabase.com/docs/guides/database/database-advisors]
---

## Rule

Turn on row level security for every table in `public` and in any other schema the Supabase Data API exposes, including tables only the server reads. Add policies only for access the Data API must allow: a table with RLS and no policies is closed to the API, while the server's `postgres` connection, and `service_role` requests that carry no user token, bypass RLS.

## Why

Supabase grants `anon` and `authenticated` full privileges on new tables in `public` by default, so a table without RLS can be read, edited and deleted through the Data API by anyone with the project URL and the publishable key; the advisor reports it as the error-level lint 0013 `rls_disabled_in_public`.

## Exceptions

A table in a schema removed from the exposed schemas, a table whose grants to `anon` and `authenticated` are revoked, or a project with the Data API turned off does not need it.
