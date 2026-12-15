---
title: Generate and commit drizzle-kit migrations and never push to a shared database
summary: Commit the folder drizzle-kit generate writes and apply it with migrate; push is for a local database only.
impact: high
applies: [typescript, drizzle@<1]
implements: principles/database/change-a-shared-database-only-through-committed-migrations
sources: [https://orm.drizzle.team/docs/drizzle-kit-generate, https://orm.drizzle.team/docs/drizzle-kit-migrate, https://orm.drizzle.team/docs/drizzle-kit-push]
---

## Rule

Create every schema change with `drizzle-kit generate`, commit the generated `out` folder (SQL files and snapshots), and apply it with `drizzle-kit migrate` from CI or the deploy. Run `drizzle-kit push` only against a local database you can recreate.

## Why

With the migrations folder in `.gitignore` and `push` run against staging, the repository holds no record of the schema, so each developer generates different files and production cannot be rebuilt or reviewed. Drizzle documents `push` as the approach for rapid prototyping.

## Incorrect

```text
.gitignore:   /drizzle
package.json: "db:push": "drizzle-kit push"     ← run against staging
```

## Correct

```text
drizzle/<generated migration and snapshot>       ← committed with the schema change
package.json: "db:generate": "drizzle-kit generate", "db:migrate": "drizzle-kit migrate"
deploy step:  npm run db:migrate
```
