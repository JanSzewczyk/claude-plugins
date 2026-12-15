---
title: Change a shared database only through migrations committed to the repository
summary: A schema changed by hand or synced from code leaves no history, so environments drift and later migrations fail.
impact: high
applies: [postgres]
expects: [typescript]
sources: [https://supabase.com/docs/guides/deployment/database-migrations, https://supabase.com/docs/guides/deployment/managing-environments]
---

## Rule

Make every schema change to a database that more than one person or environment uses (a shared development database, staging, production) as a migration file committed with the code, and apply it with the migration tool from CI or the deploy.

## Why

A table changed in the dashboard or synced straight from the schema leaves no record, so staging and production drift apart, the next migration fails against a schema it did not expect, and nobody can review or repeat the change. Supabase requires migration files for every remote change; applying them only from CI or the deploy is our convention, and Drizzle itself also allows `push` in production.

## Exceptions

A local database you can drop and recreate may be synced directly while prototyping.
