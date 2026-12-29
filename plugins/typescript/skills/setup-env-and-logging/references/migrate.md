# Move a project to LogTape

Set up the new module first (`references/logging.md`), then change the call sites, then remove the old
packages. Before you start, run the app and keep a few old lines to compare with.

| Before | After |
| --- | --- |
| `createLogger({ module: "budgets-db" })`, `pino.child({ module })` | `getLogger(["app", "budgets", "db"])` |
| LogLayer `log.withMetadata({ id }).info("Text")` | `log.info("Text", { id })` |
| LogLayer `log.withError(error).withMetadata({ id }).error("Text")` | `log.error("Text", { error, id })` |
| Pino `log.info({ id }, "Text")`, `log.error({ err }, "Text")` | `log.info("Text", { id })`, `log.error("Text", { error: err })` |
| `log.withContext({ … })`, `logger.child({ … })` | `log.with({ … })`, or `withContext` for a whole request |
| Pino `redact.paths` | `SENSITIVE_FIELDS`: patterns on field names, at any depth |
| `errorSerializer: serializeError` | `serializeErrors` in `lib/logging.ts` |
| `LogFileRotationTransport`, `tmp/audit.json` | `getRotatingFileSink`; there is no audit file |
| `LOG_LEVEL=warn` | `LOG_LEVEL=warning`, in every environment, or validation stops the start |
| `vi.mock("~/lib/logger")` | nothing, or `createLogRecorder` where the test asserts on logs |

## What else changes

- **The line's shape.** Values move under `properties`, `timestamp` becomes `@timestamp`, `module`
  becomes `logger`. Search for what reads the logs (dashboards, alerts, scripts) and tell the user. When
  a reader depends on the old shape, keep it with an own formatter.
- **Every process configures itself.** Importing the old logger module configured it; `getLogger` does not,
  and an unconfigured LogTape writes nothing, not even errors. Call `configureLogging()` first in each
  script, migration, seeder, worker and cron entry point, not only in the server.
- **`{braces}` in messages** are placeholders now. Make such messages constant.
- **Levels.** A home-made logger has none: choose one per call by meaning.

## Finish

1. `grep` for the old packages, the old module path, `withMetadata`, `withError` and `LOG_LEVEL=warn`,
   also in docs, CI, Docker and hosting configuration.
2. Uninstall the old packages, run type-check, tests, build and the dead-code check.
3. Run the app and compare lines with the old ones: level, ids, an error with its stack, a redacted field.
