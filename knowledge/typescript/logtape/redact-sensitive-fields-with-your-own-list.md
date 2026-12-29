---
title: Redact sensitive fields in every stored log with an own field list
summary: redactByField with patterns for passwords, tokens, keys, cookies and sessions; the default list misses and over-matches.
impact: high
applies: [typescript, logtape]
sources: [https://logtape.org/manual/redaction]
---

## Rule

Wrap every sink whose output is stored (production stdout, any file) in `redactByField` with the project's own `SENSITIVE_FIELDS` patterns, not `DEFAULT_REDACT_FIELDS`. It backs up the rule against logging secrets; it does not replace it.

## Why

One call that logs a whole object writes every token in it. The default list lets `cookie` and `sessionId` through, while its loose `/auth/`, `/key/` and `/token/` patterns silently drop useful fields such as `authMethod`, `idempotencyKey` and `tokenCount`.

## Incorrect

```ts
const sink = redactByField(jsonSink);
```

## Correct

```ts
const SENSITIVE_FIELDS = [
  /pass(?:code|phrase|word)$/i,
  /secret$/i,
  /token$/i,
  /credentials?$/i,
  /(?:api|private|secret|access)[-_]?key$/i,
  /^(?:proxy-)?authorization$/i,
  /^(?:set-)?cookies?$/i,
  /^session(?:[-_]?id)?$/i,
];

const sink = redacted(jsonSink); // serializes errors, then redactByField(sink, SENSITIVE_FIELDS)
```

## Exceptions

Fields are matched by name: a secret inside a string value still leaks. A process that logs text it does not control (tool output, command output) also masks by value, with patterns and the secrets it knows at runtime.
