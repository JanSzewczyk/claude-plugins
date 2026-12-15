# Database guidelines: Drizzle ORM, postgres.js and Supabase Postgres

Sources, read 2026-12-14:
- Drizzle ORM docs, https://orm.drizzle.team/docs (pages mix the 0.x API and the 1.0 beta; items below say which) · versions: drizzle-orm 0.45.4 latest, 1.0.0-beta.22 beta (npm); drizzle-kit 0.31.11 latest
- drizzle-orm source at tag 0.45.2, `src/errors.ts`, `src/pg-core/session.ts`, `src/postgres-js/session.ts`; changelog 0.44.0
- postgres.js README at tag v3.4.9, https://github.com/porsager/postgres/blob/v3.4.9/README.md
- Supabase docs: connecting-to-postgres, database/drizzle, database/postgres-js, connection-management, deployment/database-migrations, deployment/managing-environments, database/postgres/row-level-security, api/securing-your-api, database/database-advisors, database/query-optimization, database/postgres/indexes, auth/third-party/clerk · version: not stated
- PostgreSQL docs (current, 19): ddl-constraints, queries-limit, errcodes-appendix, transaction-iso, explicit-locking; PostgreSQL wiki "Don't Do This"
- CraftFlow repository (read-only, commit e3f23ac): `lib/supabase/*`, `drizzle.config.ts`, `features/*/server/db/*`, `features/*/server/services/*`, `.claude/rules/db-patterns.md`

## Connecting to Supabase

- Connection methods: direct `db.<ref>.supabase.co:5432` (IPv6 unless the IPv4 add-on); shared pooler (Supavisor) session mode `aws-<n>-<region>.pooler.supabase.com:5432` and transaction mode on the same host, port `6543` (IPv4); dedicated pooler (PgBouncer, Pro+) `db.<ref>.supabase.co:6543`. Shared-pooler user is `postgres.<ref>`.
- Use: serverless and edge functions → transaction mode; persistent backend → direct (IPv6) or session mode (IPv4); migrations, `pg_dump`, restore → direct connection.
- Transaction mode does not support prepared statements (shared pooler), session state (`SET`, session advisory locks, `LISTEN/NOTIFY`, temp tables across transactions), `WITH HOLD` cursors or query pipelining. The dedicated pooler supports prepared statements on PgBouncer ≥1.21.
- Turning prepared statements off: postgres.js and Drizzle `prepare: false`; Prisma `pgbouncer=true`.
- postgres.js pipelines queries by default; with transaction mode this "can hang queries or return mismatched rows". There is no working option to turn it off: `max_pipeline: 0` breaks `sql.begin()`.
- Serverless client: create it once at module scope, pool size 1 (`max: 1`; caps the instance, not the request), `prepare: false`, `ssl: 'require'`. postgres.js defaults to 10 connections per warm instance; raise above 1 only with evidence of queuing.
- Supabase's Drizzle setup: `postgres(DATABASE_URL, { prepare: false })` with the transaction pooler URI, `drizzle(client)`. The Data API can be turned off in API settings when only Drizzle is used.
- Pool size is per database role; stay under 40% of max connections when PostgREST is used heavily, otherwise up to 80%. `idle in transaction` sessions are closed only by `pg_terminate_backend(pid)`.

## postgres.js (v3.4.9)

- Defaults: `max` 10, `idle_timeout` 0, `max_lifetime` null, `connect_timeout` 30 s, `prepare` true, `ssl` false.
- `bigint` (returned by `count(*)`) comes back as a string, because `BigInt` does not serialise with `JSON.stringify`; `numeric`/`decimal` also come back as strings. `types: { bigint: postgres.BigInt }` returns `BigInt`.
- `sql.begin(fn)` runs a transaction; queries returned as an array from the callback are pipelined.

## Drizzle ORM

- Relations: 0.x `relations(table, ({ one, many }) => …)` with `fields`/`references` and `drizzle(client, { schema })`; 1.0 `defineRelations(schema, (r) => …)` with `from`/`to` and `drizzle(url, { relations })`. RQB v1 support is removed from the 1.0 drivers.
- RLS: 0.x `pgTable(...).enableRLS()`; 1.0 `pgTable.withRLS(...)` (`.enableRLS()` deprecated in v1). A table with policies gets RLS enabled by drizzle-kit even without the flag; removing the last policy disables it unless the table is declared with RLS. `pgPolicy(name, { as, to, for, using, withCheck })`; Supabase roles from `drizzle-orm/supabase` (`anonRole`, `authenticatedRole`, `serviceRole`, …).
- Errors: since 0.44.0 every driver error is rethrown as `DrizzleQueryError(query, params, cause)`; the driver error (with the SQLSTATE `code`) is on `.cause`, and `.message` is `Failed query: <sql>\nparams: <params>`. Verified in the 0.45.2 source for pg-core and postgres-js.
- `sql<T>` is a compile-time type only and "does not perform any runtime mapping"; `.mapWith(Number)` or `.mapWith(column)` maps at runtime. Interpolated values are bound parameters; `sql.raw()` is unescaped.
- `count()` returns a number; `sum`, `avg`, `countDistinct` return strings via `mapWith`; the count-rows guide uses `sql\`count(*)\`.mapWith(Number)` because some drivers return bigint as a string. `db.$count(table, filter)` exists.
- Transactions: `db.transaction(async (tx) => …)` returns the callback's value; `tx.rollback()` throws to roll back; a nested `tx.transaction()` is a savepoint; Postgres config `{ isolationLevel, accessMode, deferrable }`. With postgres-js the transaction runs through `client.begin`.
- Columns: `timestamp({ withTimezone, precision, mode: 'date' | 'string' })`; `uuid().defaultRandom()` → `gen_random_uuid()`; `generatedAlwaysAsIdentity()`; `jsonb().$type<T>()` is type-only; `$defaultFn` and `$onUpdate` run in the application, not the database.
- Constraints: `.references(() => t.id, { onDelete })`; Drizzle does not document creating an index for a foreign key; indexes go in the table's third argument (`index()`, `uniqueIndex()`, `.on()`, `.where()`, `.using()`); `check(name, sql)`; `unique(name).on(...)`, `{ nulls: 'not distinct' }` needs PG 15+.
- Upsert: `onConflictDoUpdate({ target, set, where?, targetWhere, setWhere })`, `onConflictDoNothing({ target })`; `.returning()` on Postgres.
- Row locks: `.for('update' | 'no key update' | 'share' | 'key share', { noWait?, skipLocked? })` on a select (pg-core).
- Pagination: order by is "mandatory" with limit/offset; "ensure ordering by a unique column"; offset cost grows with the offset and pages shift when rows change; cursor pagination needs a unique, sequential cursor (multi-column when the sort column is not unique) and an index on the cursor columns.
- Migrations: `drizzle-kit push` is "best approach for rapid prototyping"; `generate` writes SQL + snapshot to `out` (default `./drizzle`) without touching the database, and `migrate` applies unapplied files, recording them in `drizzle.__drizzle_migrations` (configurable `migrations: { table, schema }`); `migrate(db)` can run at runtime; `generate --custom --name=<n>` makes an empty migration for data changes; `generate` prompts for renames; `push --force` auto-accepts data loss. The "migrations for teams" page is a placeholder pending a new folder structure.

## Supabase migrations

- Migrations live in version control; remote deploy runs them (`supabase db push`, or CI on merge to `develop`/`main`).
- Never change the remote database directly: dashboard edits bypass the migration history and make later pushes fail. Recovery: pull the remote change into a new migration.
- Raise `lock_timeout` inside a migration that hits lock timeouts.

## Postgres schema design

- A foreign key does not create an index on the referencing columns; indexing them is "often a good idea" because deleting or updating a referenced row scans the referencing table. Supabase lint 0001 `unindexed_foreign_keys`.
- ON DELETE: `NO ACTION` (default), `RESTRICT`, `CASCADE`, `SET NULL`, `SET DEFAULT`.
- Use `timestamptz`, not `timestamp` (exception: abstract timestamps the app only stores and reads back, with no arithmetic); don't use `timestamp(0)`.
- Don't use `varchar(n)` by default: use `text` (exception: when you really want the length error and portability); don't use `char(n)`; for fixed lengths use `text` with a `CHECK`.
- Use identity columns, not `serial`; `numeric`, not `money`; lower_snake_case names; `NOT EXISTS`, not `NOT IN`; `>= start AND < end`, not `BETWEEN`, for timestamps.

## Indexes and query performance

- Default index is B-tree; `create index concurrently` avoids blocking writes (not inside a transaction).
- Partial indexes are used only when the query's `WHERE` matches the index predicate; composite indexes are supported.
- Use `EXPLAIN`; drop an index that does not lower the plan's cost; indexes slow writes. Supabase lints 0005 `unused_index`, 0009 `duplicate_index`; Index Advisor in the dashboard.

## Transactions and concurrency

- Default isolation is Read Committed; each statement sees a snapshot from its start; a concurrent updater re-checks the `WHERE` on the new row version.
- Repeatable Read and Serializable can fail with SQLSTATE 40001; applications must retry the whole transaction. A unique violation can still occur after an explicit existence check.
- Row locks: `FOR UPDATE` blocks other updates, deletes and `FOR …` locks on the row until the transaction ends; `FOR NO KEY UPDATE`, `FOR SHARE`, `FOR KEY SHARE` are weaker.

## Error codes (SQLSTATE)

- 23505 unique_violation, 23503 foreign_key_violation, 23502 not_null_violation, 23514 check_violation, 23P01 exclusion_violation, 22001 string_data_right_truncation, 40001 serialization_failure, 40P01 deadlock_detected, 55P03 lock_not_available, 57014 query_canceled, 53300 too_many_connections, 08000/08001/08006 connection errors, 42P01 undefined_table.

## Row Level Security and the Data API

- The Data API exposes the `public` schema; new tables in `public` get all privileges for `anon`, `authenticated`, `service_role`. "Enable RLS on every table in an exposed schema"; lint 0013 `rls_disabled_in_public` (ERROR): anyone with the project URL can read, edit and delete the table.
- RLS on with no policies: nothing is accessible through the API with the publishable key. `service_role` and `postgres` have `bypassrls`.
- Alternatives: remove the schema from exposed schemas, revoke grants from `anon`/`authenticated`, or turn the Data API off ("none of the auto-generated REST endpoints respond").
- Policies: one per operation, always `to authenticated` (no `to` means `public`, including anon); `using` for reads, `with check` for writes; wrap `auth.uid()`/`auth.jwt()` as `(select auth.uid())` (lint 0003); index the columns policies filter on; security-definer helpers only in a non-exposed schema with `set search_path = ''`.
- Clerk as third-party auth: Clerk session token with a `role: authenticated` claim, passed as `accessToken` to supabase-js; policies read Clerk claims. The page covers the Data API, Storage and Realtime, not direct Postgres connections.

## CraftFlow conventions (observed)

- One `db` from `drizzle(postgres(DATABASE_URL, { prepare: false }), { schema })` in a `server-only` module; `DATABASE_URL` is the transaction pooler (6543); `drizzle.config.ts` uses the same URL.
- Schemas per feature in `features/<f>/server/db/schema.ts`, re-exported from `lib/supabase/schema.ts`; row types via `$inferSelect`, relation types via `BuildQueryResult`; jsonb typed with `$type<T>()`.
- DB functions take one object argument with `dbClient = db`, run one statement, return `[error, data]`, catch and map with `categorizeSupabaseError`; services open `withTransaction`, throw step errors to roll back, re-fetch after commit.
- Ownership: service reads the row, compares `contractorId`, then writes by `id`. Plan limits: count, then insert.
- Lists: rows and `count()` in `Promise.all`, offset pagination ordered by `updatedAt`/`createdAt` desc; `ilike` search; per-row counts via grouped subqueries typed `sql<number>`.
- Error mapping reads `code` on the caught error: 23505 → already_exists, 23503 → validation, 42P01 → not_found, 08xxx → connection (retryable), else unknown with the error's message.
- Migrations: `/drizzle` is gitignored; scripts `db:generate`, `db:migrate`, `db:push`. No RLS, no indexes besides PK/unique, `timestamp` without time zone except in `onboarding_state`, `varchar(255)` for most strings, `updatedAt` set by hand in each update.
- Storage uses a separate supabase-js client with the service role key (server-only).

