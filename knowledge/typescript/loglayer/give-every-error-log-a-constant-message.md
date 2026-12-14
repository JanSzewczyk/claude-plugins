---
title: Give every error log a constant message; never use errorOnly or copyMsgOnOnlyError
summary: log.withError(error).error("Save budget failed"), never log.errorOnly(error), which logs no message or the error's text.
impact: medium
applies: [typescript, loglayer]
sources: [https://loglayer.dev/logging-api/error-handling]
---

## Rule

Log an error as `.withError(error)` followed by a level method with a constant message. Do not call `errorOnly(error)`, and do not set `copyMsgOnOnlyError` on the logger or `copyMsg` on a call.

## Why

`errorOnly` logs the error without a message, or with `error.message` copied in when `copyMsgOnOnlyError` is on, so the line cannot be found or grouped by a message that names the operation. LogLayer's docs offer both; ruling them out is this team's convention.

## Incorrect

```ts
} catch (error) {
  log.errorOnly(error);
}
```

## Correct

```ts
} catch (error) {
  log.withError(error).withMetadata({ budgetId }).error("Save budget failed");
}
```
