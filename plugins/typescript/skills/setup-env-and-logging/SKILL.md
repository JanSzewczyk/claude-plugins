---
name: setup-env-and-logging
description: "Sets up validated env variables (T3 Env) and structured logging (LogTape) in a TypeScript service, CLI or worker, or migrates a project to LogTape from LogLayer, Pino or console. Use for 'add logging', 'set up a logger', 'migrate to LogTape', 'validate env', 'dodaj logowanie'. NOT for a Next.js app (nextjs:setup-app-infrastructure, which calls this skill)."
allowed-tools: Read, Glob, Grep, Write, Edit, Bash
argument-hint: "[env | logging | migrate | all]"
---

# Set up env and logging

Installs the env module and the LogTape configuration. How to use them is in `env-rules` and
`logtape-rules`.

| Argument | Does | Already present when | Reference |
| --- | --- | --- | --- |
| `env` | One validated env module, `env.ts` | `createEnv` found | [env.md](./references/env.md) |
| `logging` | `lib/logging.ts` with its test, the call in the entry point, the request id | `configureSync` or `configure(` from `@logtape/logtape` found | [logging.md](./references/logging.md) |
| `migrate` | Moves log calls, configuration and tests from another logger to LogTape | no other logger found | [migrate.md](./references/migrate.md) |

No argument or `all`: `env` and `logging`, whichever is missing. `migrate` runs only when the user asks
for it: a project that has another structured logger keeps it.

## Steps

1. **Read the project.** Source root, package manager (lockfile), import alias, entry point, server
   framework, type-check and test scripts, the existing env and logging modules. A published library
   gets neither module: it only calls `getLogger` and takes options from its caller.
2. **Install only what is missing**, `env` before `logging` (it reads `LOG_LEVEL` and `NODE_ENV`). Follow
   the reference; put files where the project keeps such modules (`src/platform/`, `src/lib/`) and
   change the import paths in the copied files.
3. **Wire it**: the call in every entry point (server, scripts, workers), the middleware, `.env.example`, `.gitignore`, the test setup.
4. **Check.** Run the type-check, the tests with the copied `logging.test.ts`, and the app itself: read a
   line it wrote. An unconfigured LogTape is silent, so passing tests do not prove the wiring.
5. **Report** the files and packages added, what was already there, and what you left alone
   (`console.*` calls, `process.env` reads) as a list; do not refactor it unasked.
