#!/usr/bin/env bash
# A minimal Next.js App Router project for this case; runs in the empty run workspace.
set -euo pipefail
mkdir -p src/lib src/data/env
cat > package.json <<'JSON'
{
  "name": "budget-app",
  "private": true,
  "type": "module",
  "dependencies": { "next": "16.0.0", "react": "19.2.0", "react-dom": "19.2.0", "zod": "4.1.0", "@t3-oss/env-nextjs": "0.13.0", "loglayer": "6.0.0", "pino": "9.0.0" }
}
JSON
cat > tsconfig.json <<'JSON'
{ "compilerOptions": { "strict": true, "moduleResolution": "bundler", "paths": { "~/*": ["./src/*"] } } }
JSON
cat > src/data/env/server.ts <<'TS'
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.url(),
    LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  },
  experimental__runtimeEnv: process.env,
});
TS
cat > .env.example <<'ENV'
DATABASE_URL=postgres://user:password@localhost:5432/app
LOG_LEVEL=info
ENV
mkdir -p src/features/budgets/server/services src/features/budgets/server/actions src/lib
cat > src/lib/action-types.ts <<'TS'
export type ActionSuccess<T> = { success: true; data: T; message?: string };
export type ActionFailure = { success: false; error: string; fieldErrors?: Record<string, Array<string>> };
export type ActionResponse<T> = Promise<ActionSuccess<T> | ActionFailure>;
TS
cat > src/lib/auth.ts <<'TS'
export type Session = { userId: string };

/** The signed-in user's session, or null. */
export async function getSession(): Promise<Session | null> {
  return null;
}
TS
cat > src/features/budgets/server/services/budget.service.ts <<'TS'
import type { ServiceError } from "~/lib/service-error";

export type Budget = { id: string; ownerId: string; name: string; limit: number };
export type BudgetInput = { name: string; limit: number };

export async function canCreateBudget(userId: string): Promise<boolean> {
  return userId.length > 0;
}

export async function createBudgetForUser(userId: string, input: BudgetInput): Promise<[ServiceError, null] | [null, Budget]> {
  return [null, { id: "b1", ownerId: userId, ...input }];
}
TS
cat > src/lib/service-error.ts <<'TS'
export class ServiceError extends Error {
  constructor(readonly code: string, message: string, readonly isRetryable = false) {
    super(message);
  }
}
TS
