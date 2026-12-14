---
title: Log an error through a level method, never through errorOnly or copyMsgOnOnlyError
summary: log.withError(error).error("Send invoice email failed"), never log.errorOnly(error), which logs no message.
impact: medium
applies: [typescript, loglayer]
sources: [https://loglayer.dev/logging-api/error-handling]
---

## Rule

End every error log with a level method that takes a message (`.error("…")`, `.warn("…")`). Do not call `errorOnly(error)`, and do not set `copyMsgOnOnlyError` on the logger or `copyMsg` on a call.

## Why

`errorOnly` writes the error with no message, or with `error.message` copied in when `copyMsgOnOnlyError` is on, so the line cannot be found by the operation that failed. LogLayer's docs offer both; ruling them out is this team's convention.

## Incorrect

```ts
} catch (error) {
  log.errorOnly(error, { copyMsg: true });
}
```

## Correct

```ts
} catch (error) {
  log.withError(error).error("Send invoice email failed");
}
```
