# typescript

TypeScript and JavaScript tooling — the `typescript-rules`, `logtape-rules`, `env-rules` and `drizzle-rules` knowledge skills, env and logging setup, Vitest unit tests, `mimicry-js` test data builders and their rules, coverage-gap ranking and dead-code sweeps with Knip. The language layer that the `react` and `nextjs` plugins build on; the agents that load these skills live in [**frontend-team**](../frontend-team/).

## Contents

### Skills

| Skill                | Invoke with       | Description                                                                                                                                                     |
| -------------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **unit-testing**     | `/unit-testing`   | Vitest unit tests for TypeScript — mocking, async testing, parameterized tests, server action testing, coverage                                                 |
| **builder-factory**  | `/builder-factory` | Test data builders with `mimicry-js` and Faker for any TypeScript interface or type — traits, overrides, field mappings |
| **coverage-gaps**    | `/coverage-gaps`  | Finds and ranks the coverage gaps that matter — weights uncovered branches, critical paths, and git churn over line percentages                                 |
| **dead-code**        | `/dead-code`      | Find unused files, exports, types, and dependencies via Knip's reachability graph; rank by confidence, propose safe removal                                     |
| **setup-env-and-logging** | `/setup-env-and-logging` | Validated env (T3 Env) and structured logging (LogTape: JSON lines, redaction, request id) for a service, CLI or worker; `migrate` moves a project from LogLayer, Pino or console |
| **devlogs** | `/devlogs` | Audits a LogTape dev-session log (`tmp/app.log`) for errors, missing context, sensitive-data leaks and logging-rule violations |
| **typescript-rules** | — (preloaded)     | Generated background knowledge: TypeScript style and typing rules (`function` declarations, `Array<T>`, const objects, `unknown` instead of `any`, `~/` alias, JSDoc) and error handling (`[error, data]` Result tuples, the ServiceError template, API client functions, retries, timeouts), preloaded by the frontend-team agents |
| **drizzle-rules**    | — (on demand)     | Generated background knowledge: database rules for Drizzle ORM 0.x on Postgres and Supabase (foreign key indexes, `timestamptz`, `text`, committed migrations, unique page order, owner and limit checks in the write, SQLSTATE from `DrizzleQueryError.cause`, the postgres.js client on the transaction pooler, RLS), loaded by the frontend-team agents when the project depends on `drizzle-orm` |
| **logtape-rules** | — (on demand) | Generated background knowledge: LogTape category loggers, constant messages with properties, errors with their stack, levels, redaction, request id through implicit context, one configuration, logs in tests; servers first, also libraries and browsers |
| **env-rules** | — (on demand) | Generated background knowledge: one validated T3 Env module, conversions, defaults, `.env.example`, skipped validation, env in tests |
| **builder-rules-ts** | — (on demand)     | Generated background knowledge: test data builder rules for TypeScript and `mimicry-js`, loaded by the frontend-team agents when a test needs data |

`typescript-rules`, `logtape-rules`, `env-rules`, `drizzle-rules`, `builder-rules-ts`, the `references/rules.md` files and the `BEGIN:knowledge` blocks in
`unit-testing`, `builder-factory` and `devlogs` are generated from `knowledge/` at the repo root. Edit the notes there and run the
`knowledge-dev` build; never edit the generated files.

## Installation

```bash
/plugin install typescript@szum-tech
```

This also installs the **testing** core. For agents install [**frontend-team**](../frontend-team/), which pulls this plugin in.

## Usage

**Tests and code** — `frontend-team:frontend-tester` writes unit tests with `unit-testing`; `frontend-team:frontend-developer` writes code under `typescript-rules`.

**Update a dependency** — `/update-deps react-hook-form` in [**code-quality**](../code-quality/).

**Skills** — invoke directly:

> `/setup-env-and-logging` — add validated env and LogTape logging
> `/builder-factory` — create a typed builder for a type
> `/coverage-gaps` — rank what is untested and worth testing first
> `/dead-code` — find unused files, exports and dependencies

## Tech Stack Compatibility

| Technology | Minimum Version |
| ---------- | --------------- |
| TypeScript | 5.7+            |

## Troubleshooting

| Problem                                                         | Solution                                                                                                                                                  |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| dead-code flags Next.js `page.tsx`/`layout.tsx` etc. as unused  | Configure Knip's Next.js plugin (or a `knip.json` with the right `entry` globs) so framework files are excluded before ranking                             |
| Knip errors out on the project                                  | Usually a missing/misconfigured `entry`/`project` glob in `knip.json` — fix the config rather than falling back to a manual scan                          |
| Builder factories produce wrong data                            | Check that your builder uses functions `() => ...` for values that must be unique per instance                                                           |
| coverage-gaps finds no report                                   | Generate one with `npm run test:unit -- --coverage --coverage.reporter=json`                                                                              |

## Moved

- 1.0.1: `typescript:update-deps` is now `code-quality:update-deps`, since it also covers Python and Java/JVM.
- D33: `typescript-developer` and `unit-tester` moved to **frontend-team** (`frontend-developer`, `frontend-tester`); `library-updater` was removed — `/update-deps <package>` updates one package.

## Related Plugins

- [**frontend-team**](../frontend-team/) — the agents that load these skills
- [**code-quality**](../code-quality/) — `update-deps`, for one or many dependencies
- [**testing**](../testing/) — technology-agnostic testing core this plugin depends on
- [**react**](../react/) — React layer built on top of this one
- [**nextjs**](../nextjs/) — Next.js layer built on top of `react`
- [**python**](../python/) — the equivalent language layer for Python
