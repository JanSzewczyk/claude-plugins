# Logging (LogTape)

Rules: `logtape-rules`. Needs the env module (`LOG_LEVEL`, `NODE_ENV`).

| Package | Role |
| --- | --- |
| `@logtape/logtape` | `getLogger`, `configureSync`, `withContext`, console sink, JSON lines |
| `@logtape/redaction`, `serialize-error` | Drop sensitive fields; keep an error's stack and cause while doing it |
| `@logtape/pretty`, `@logtape/file` | Development only: readable console and `tmp/app.log` |
| `@logtape/testing` | `createLogRecorder` for tests that assert on logs |

```bash
npm install @logtape/logtape @logtape/redaction @logtape/pretty @logtape/file serialize-error
npm install -D @logtape/testing
```

`pretty` and `file` are regular dependencies because `logging.ts` imports them at the top.

## Files

| Copy | To |
| --- | --- |
| `assets/logging.ts` | `lib/logging.ts` |
| `assets/logging.test.ts` | next to it |

Change the `env` import, and `"app"` if the root category is the service's name. Add `tmp/` to
`.gitignore`.

| Environment | stdout | File |
| --- | --- | --- |
| development | pretty, not redacted, with readable stack traces | `tmp/app.log`: JSON lines, redacted, 3 rotated files |
| any other | JSON lines, redacted | none |

LogTape's console sink writes `error` and `fatal` through `console.error` and `warning` through
`console.warn`, so those lines go to stderr.

One line: `{"@timestamp":"…","level":"INFO","message":"Budget created","logger":"app.budgets.db","properties":{"budgetId":"b1","requestId":"…"}}`.

## Call it first

```ts
// index.ts
import { configureLogging } from "~/lib/logging";

configureLogging();
```

Every process needs the call: a migration or seed script run on its own is silent without it, errors
included. Loggers created earlier, at the top of a module, work once the configuration has run. A line logged
before it is lost.

## Request id

| Server | Where |
| --- | --- |
| Express, Hono, Koa, Elysia | The LogTape package for it, with `context: true` |
| Anything else over HTTP | A middleware or hook that runs the handler inside `withContext({ requestId }, …)` |
| Queue consumer, cron job | `withContext({ jobId }, () => handle(message))` |
| Next.js | `nextjs:setup-app-infrastructure logging` |

```ts
import { withContext } from "@logtape/logtape";

app.use((req, res, next) => {
  const requestId = req.get("x-request-id") ?? crypto.randomUUID();
  res.set("x-request-id", requestId);
  withContext({ requestId }, next);
});
```

## Masking helper

```ts
export function maskEmail(email: string): string {
  const [local = "", domain = ""] = email.split("@");
  return `${local.slice(0, 1)}***@${domain}`;
}
```

## Special cases

- **The process ends with `process.exit()`**: console and `bufferSize: 0` file sinks are written at once.
  Dispose a buffered or network sink first (`await dispose()`).
- **A log file is the product** (a CI artifact): add a file sink in production too. A sink that throws does
  not stop the program; LogTape reports it on the `["logtape", "meta"]` logger.
- **Text the program does not control is logged** (tool or command output): also mask values, by pattern
  and with the secrets known at runtime, and cut long strings after masking.
- **Browser**: a separate client configuration without `AsyncLocalStorage`, the file sink and `env`
  server variables.
