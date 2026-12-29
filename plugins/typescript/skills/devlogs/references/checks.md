# Detection Checks

Detail behind the five categories in `SKILL.md`. Each has what to look for, a concrete
example, and how to phrase the finding.

## 1. Errors & anomalies

**Look for:**

- `"level":"ERROR"` or `"level":"FATAL"` entries.
- Entries with `"logger":"logtape.meta"`: LogTape could not write to a sink, so other lines may be missing.
- The same `message` (or `message` + `properties.error.message`) appearing more than once — a caught-
  and-retried failure that never actually got fixed during the session.
- A cluster of entries within the same second/sub-second window — often a request storm,
  a render loop, or an unhandled retry without backoff.

**Example finding:**

```
`2026-08-10T14:22:03.1Z` through `14:22:03.4Z` — "Database error" (`app.users.db`)
repeated 6 times, same `userId`, same `errorCode: "UNAVAILABLE"` — looks like a retry loop
without backoff hitting a down dependency, not 6 independent failures.
```

## 2. Missing context

**Look for:**

- An `ERROR`/`WARN` entry written while a request was handled, with no `requestId` — the handler does not run
  inside `withContext` (in Next.js: `withRequestContext`). Compare with `Incoming request` lines of the same moment.
- An error entry with no id of the record or operation it is about.
- The same logical field represented with different names across entries (`userId` in one
  place, `uid` in another) — breaks queryability, see the field table below.
- A category that names no module (`"logger":"app"`), or two spellings for the same module.

**Reference field table** (from the `use-the-shared-log-field-names` logging rule, keep names consistent against this):

| Field         | Type    | When to Use          |
| ------------- | ------- | --------------------- |
| `userId`      | string  | User-initiated actions |
| `requestId`   | string  | HTTP requests          |
| `operation`   | string  | Named operations       |
| `durationMs`  | number  | Timed operations       |
| `errorCode`   | string  | Error responses        |
| `isRetryable` | boolean | Error categorization   |
| `statusCode`  | number  | HTTP responses         |
| `path`        | string  | API endpoints          |
| `method`      | string  | HTTP methods           |

## 3. Sensitive-data leakage

**Why this check exists:** `SENSITIVE_FIELDS` in `lib/logging.ts` drops fields by *name*, at any depth — it can't
catch a secret under an unexpected name (`{ debugInfo: rawHeaderLine }`) or inside a string. This check is the
value-level backstop.

**Look for**, scanning field *values* regardless of field name:

- Email addresses in a field not named for masked output (`maskEmail` wasn't used).
- Long opaque alphanumeric strings in unexpected fields (looks like a token/API key/JWT).
- Full IDs where a masked/truncated form was expected (`xxxx...xxxx`).
- Anything matching common secret shapes: `sk-...`, `AKIA...`, `gh[oprsu]_...`, a PEM block.

**Example finding:**

```
`2026-08-02T20:44:24Z` — field `debugInfo.raw` contains a bearer token inside a longer string — redaction
matches field names (`authorization`, `*token`, `*secret`, …), and `raw` is not one of them.
```

## 4. Structural quality / readability

**Look for:**

- `message` strings with interpolated values (`` `User ${id} logged in` `` baked into the
  string) instead of the value living in a separate field — breaks structured search, the
  core logging rule stated first.
- `undefined` in the middle of a message — text with `{braces}` was passed as the message, and LogTape
  parsed it as a placeholder.
- A raw object dumped as the whole log line instead of a short human `message` plus
  metadata fields — hard to skim in a terminal or log viewer.
- Malformed lines (parse failure) — usually a process killed mid-write; worth flagging even
  though it's not a logging-convention issue, since it affects whether the rest of the file
  can be trusted as complete.
- Log level misuse: expected/handled outcomes logged at `error` (e.g. "not found" on a
  lookup) instead of `warning`/`info` — the logging rules reserve `error` for things that
  need investigation.

## 5. Source-code compliance

Grep the codebase (not the log file) for call-site violations. Point at `file:line`, not
just the pattern name.

**Look for:**

- `error.message`, `String(error)` or `${error}` in a log call — should be the property `error`, which keeps
  the stack and the cause.
- A template literal or a variable as the message of a `log.*` call.
- `console.log(` / `console.error(` / `console.warn(` in server-side code instead of a `getLogger` logger —
  client-side `console.error` in `error.tsx`/`global-error.tsx` and the output of a CLI are the documented
  exceptions, not violations.
- `configure(` or `configureSync(` outside `lib/logging.ts` and tests — it replaces the app's sinks.
- A secret-shaped value or a whole request, headers or provider response passed to a log call.
