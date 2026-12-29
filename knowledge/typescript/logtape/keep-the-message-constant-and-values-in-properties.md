---
title: Keep the log message constant and put every value in the properties object
summary: log.info("Budget created", { budgetId }); a value or user text in the message cannot be filtered and is parsed.
impact: high
applies: [typescript, logtape]
sources: [https://logtape.org/manual/struct, https://logtape.org/manual/formatters]
---

## Rule

Pass a short constant string as the message and every variable value in the properties object. Do not use a template literal, a tagged template or a `{placeholder}`, and never pass user text as the message. Fields shared by several lines go in `log.with({ ... })`.

## Why

A message that contains the value differs on every call, so entries cannot be grouped or counted by message; LogTape also parses `{braces}` in a message as placeholders, so text from outside comes out with parts replaced by `undefined`.

## Incorrect

```ts
log.info(`Budget ${budget.id} created by ${userId}`);
log.warn(upstreamResponse.message);
```

## Correct

```ts
log.info("Budget created", { budgetId: budget.id, userId });
log.warn("Upstream refused the request", { reason: upstreamResponse.message });
```
