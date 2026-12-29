---
title: List every schema variable in a committed .env.example with a placeholder value
summary: A variable added to the env schema is added to .env.example too; real values live in a git-ignored file.
impact: medium
applies: [typescript, t3-env]
sources: [https://env.t3.gg/docs/core, https://12factor.net/config]
---

## Rule

Every variable declared in the env schema has a line in the committed `.env.example`, with a placeholder or safe local value and a comment where the format is not obvious. Real values go in a git-ignored file: `.env.local` in a Next.js app, `.env` elsewhere.

## Why

A variable that exists only in the schema stops the next developer's first run with a validation error and no hint of the value it expects; a real key pasted into `.env.example` is committed to history.

## Incorrect

```bash
# the env schema declares LOG_LEVEL, FORMLENS_API_URL and STRIPE_SECRET_KEY
# .env.example
LOG_LEVEL=debug
FORMLENS_API_URL=http://localhost:8000
```

## Correct

```bash
# .env.example
# LOG_LEVEL: fatal, error, warning, info, debug or trace
LOG_LEVEL=debug
FORMLENS_API_URL=http://localhost:8000
# Test-mode key from the Stripe dashboard
STRIPE_SECRET_KEY=sk_test_xxx
```
