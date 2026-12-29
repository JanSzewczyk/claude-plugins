# Env module (T3 Env)

Rules: `env-rules`. For a Next.js app use `nextjs:setup-app-infrastructure env`: it needs separate
server and client files.

```bash
npm install @t3-oss/env-core zod
```

## `env.ts`

```ts
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  server: {
    NODE_ENV: z.enum(["development", "test", "production"]).default("production"),
    LOG_LEVEL: z.enum(["fatal", "error", "warning", "info", "debug", "trace"]).default("info"),
    // Number: PORT: z.coerce.number().int().positive().default(3000),
    // Flag: DRY_RUN: z.stringbool().default(false),
    // Secret: DATABASE_URL: z.url(),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
});
```

The module validates when it is first imported, so a wrong configuration stops the process at start.
`stringbool` and `z.url()` need Zod 4.

A container or a CI job often leaves `NODE_ENV` unset, so the default is `production`: development means
unredacted console output. Set `NODE_ENV=development` in the local `.env`.

## `.env.example`

```bash
NODE_ENV=development
# LOG_LEVEL: fatal, error, warning, info, debug or trace
LOG_LEVEL=debug
```

Real values go in the git-ignored `.env`. Load it with `node --env-file-if-exists=.env` or the tool the
project already uses.

## Tests (Vitest)

```ts
// vitest.config.ts
export default defineConfig({
  test: { env: { SKIP_ENV_VALIDATION: "true", NODE_ENV: "test" } },
});
```

With validation skipped `env` holds raw strings and no defaults: a test that needs a converted value
mocks the env module with `vi.mock`.
