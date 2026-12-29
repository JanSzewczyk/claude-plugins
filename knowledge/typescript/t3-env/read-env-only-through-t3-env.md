---
title: Read environment variables only through the T3 Env object, never through process.env
summary: Every variable is declared in createEnv and read as env.NAME; process.env appears only inside the env module.
impact: high
applies: [typescript, t3-env]
sources: [https://env.t3.gg/docs/core, https://env.t3.gg/docs/nextjs]
---

## Rule

Declare every environment variable in a `createEnv` schema and read it as `env.NAME`. A Node service, CLI or script has one env module (`env.ts`, `@t3-oss/env-core`, `runtimeEnv: process.env`); a Next.js app has `data/env/server.ts` and `data/env/client.ts` (`@t3-oss/env-nextjs`). `process.env` appears only inside the env module.

## Why

A raw `process.env.X` read is unvalidated and typed `string | undefined`, so a missing or misspelled variable surfaces as `undefined` deep inside a request or a run instead of stopping the process at start with the name of the variable.

## Incorrect

```ts
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
```

## Correct

```ts
import { env } from "~/env"; // "~/data/env/server" in a Next.js app

const stripe = new Stripe(env.STRIPE_SECRET_KEY);
```

## Exceptions

A published library reads no environment variables: it takes options from its caller.

Tool configuration that runs outside the app (`vitest.config.ts`, `playwright.config.ts`) may read `process.env`, for example `process.env.CI`.
