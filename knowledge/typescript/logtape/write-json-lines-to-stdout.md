---
title: Write JSON lines to stdout everywhere but development; add a file only for a local session
summary: getJsonLinesFormatter on the console sink in production; pretty console and tmp/app.log only in development.
impact: medium
applies: [typescript, logtape]
implements: principles/logging/write-logs-to-a-stream-not-a-file
sources: [https://logtape.org/manual/formatters, https://logtape.org/manual/sinks, https://12factor.net/logs]
---

## Rule

Give the console sink `getJsonLinesFormatter()` in every environment but development, with its default `properties` nesting. In development use `@logtape/pretty` on the console and add a rotating `tmp/app.log` with the JSON formatter, so a session can be reviewed afterwards. Any file sink sets `bufferSize: 0`.

## Why

A log collector reads one JSON object per line, and the default text format gives it one unparsed string. Flattened properties let a field named `level` or `message` overwrite the record's own, and a buffered sink loses its last lines, the ones about the crash, when the process ends with `process.exit()`.

## Incorrect

```ts
const sinks = {
  console: getConsoleSink(),
  file: getRotatingFileSink("app.log"),
};
```

## Correct

```ts
const sinks: Record<string, Sink> = isDevelopment
  ? {
      console: getConsoleSink({ formatter: getPrettyFormatter({ properties: true }) }),
      file: getRotatingFileSink("tmp/app.log", { bufferSize: 0, formatter: getJsonLinesFormatter() }),
    }
  : { console: getConsoleSink({ formatter: getJsonLinesFormatter() }) };
```

## Exceptions

A batch job whose log file is its product, such as one uploaded as a CI artifact, writes that file in production too, as well as stdout.
