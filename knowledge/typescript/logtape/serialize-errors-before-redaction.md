---
title: Turn errors into plain objects before redactByField sees them
summary: Wrap the redacted sink so each Error property goes through serializeError first; redactByField drops the stack.
impact: high
applies: [typescript, logtape]
sources: [https://logtape.org/manual/redaction, https://github.com/sindresorhus/serialize-error]
---

## Rule

In `lib/logging.ts`, wrap every redacted sink so that `Error` values in a record's properties pass through `serializeError` (package `serialize-error`) before `redactByField` runs. Cover the wrapper with a test that asserts on the written `stack` and `cause`.

## Why

`redactByField` copies an `Error` without its `stack`, so with redaction on, production errors arrive with a message and no trace, and nothing fails or warns.

## Incorrect

```ts
const sink = redactByField(getConsoleSink({ formatter: getJsonLinesFormatter() }), SENSITIVE_FIELDS);
```

## Correct

```ts
function serializeErrors(record: LogRecord): LogRecord {
  const properties = Object.fromEntries(
    Object.entries(record.properties).map(([key, value]) => [key, value instanceof Error ? serializeError(value) : value]),
  );
  return { ...record, properties };
}

function redacted(sink: Sink): Sink {
  const redactedSink = redactByField(sink, SENSITIVE_FIELDS);
  return (record) => redactedSink(serializeErrors(record));
}
```

## Exceptions

This converts errors passed as a property (`{ error }`). An error nested in an object or an array still loses its stack: log it as `error`, one line per error.
