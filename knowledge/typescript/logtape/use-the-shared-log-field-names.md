---
title: Name log fields from the shared vocabulary, one name per concept
summary: userId, requestId, operation, durationMs, errorCode, isRetryable, statusCode, path, method; never uid or user_id.
impact: medium
applies: [typescript, logtape]
sources: [https://logtape.org/manual/struct]
---

## Rule

Name properties and context fields in camelCase from this list: `error`, `userId`, `requestId`, `operation`, `durationMs`, `errorCode`, `isRetryable`, `statusCode`, `path`, `method`, and `<entity>Id` (`budgetId`) for a resource. Never give a concept a second name.

## Why

When one file logs `uid`, another `user_id` and a third `userId`, a query for one user's activity silently misses most of it.

## Incorrect

```ts
log.warn("Export slow", { uid: user.id, duration: ms, code: error.code });
```

## Correct

```ts
log.warn("Export slow", { userId: user.id, durationMs: ms, errorCode: error.code });
```
