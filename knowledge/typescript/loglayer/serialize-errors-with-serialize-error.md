---
title: Give the root LogLayer errorSerializer serializeError from serialize-error
summary: One root option makes every transport write an attached error with its message and stack, not as {}.
impact: medium
applies: [typescript, loglayer]
sources: [https://loglayer.dev/logging-api/error-handling, https://loglayer.dev/logging-api/child-loggers, https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify]
---

## Rule

Create the root `LogLayer` with `errorSerializer: serializeError`, imported from the `serialize-error` package, and set it nowhere else. Module loggers made with `createLogger` inherit it.

## Why

A transport that does not serialize an `Error` itself writes it as `{}`, because `message` and `stack` are not enumerable, so a production failure reaches the logs with no text and no stack.

## Incorrect

```ts
// lib/logger.ts
const logger = new LogLayer({ transport: transports });
```

## Correct

```ts
// lib/logger.ts
import { serializeError } from "serialize-error";

const logger = new LogLayer({ errorSerializer: serializeError, transport: transports });
```
