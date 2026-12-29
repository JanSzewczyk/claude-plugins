#!/usr/bin/env bash
# A minimal Next.js App Router project for this case; runs in the empty run workspace.
set -euo pipefail
mkdir -p src/lib src/data/env
cat > package.json <<'JSON'
{
  "name": "budget-app",
  "private": true,
  "type": "module",
  "dependencies": { "next": "16.0.0", "react": "19.2.0", "react-dom": "19.2.0", "zod": "4.1.0", "@t3-oss/env-nextjs": "0.13.0", "@logtape/logtape": "2.4.3" }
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
    LOG_LEVEL: z.enum(["debug", "info", "warning", "error"]).default("info"),
  },
  experimental__runtimeEnv: process.env,
});
TS
cat > .env.example <<'ENV'
DATABASE_URL=postgres://user:password@localhost:5432/app
LOG_LEVEL=info
ENV
mkdir -p src/features/budgets/server/services
cat > src/lib/logging.ts <<'TS'
import { configureSync, getConsoleSink, getJsonLinesFormatter } from "@logtape/logtape";
import { env } from "~/data/env/server";

/** The only place that configures LogTape; instrumentation.ts calls it at server start. */
export function configureLogging() {
  configureSync({
    reset: true,
    sinks: { console: getConsoleSink({ formatter: getJsonLinesFormatter() }) },
    loggers: [{ category: "app", lowestLevel: env.LOG_LEVEL, sinks: ["console"] }],
  });
}
TS
cat > src/lib/service-error.ts <<'TS'
export class ServiceError extends Error {
  constructor(readonly code: string, message: string, readonly isRetryable = false) {
    super(message);
  }
}
TS
cat > src/features/budgets/server/services/budget.service.ts <<'TS'
import { ServiceError } from "~/lib/service-error";

type Budget = { id: string; ownerId: string; name: string; limit: number };

const budgets = new Map<string, Budget>();

export async function archiveBudget(budgetId: string, userId: string): Promise<[ServiceError, null] | [null, Budget]> {
  console.log(`archiving budget ${budgetId} for ${userId}`);
  const budget = budgets.get(budgetId);
  if (!budget) {
    console.log("budget not found: " + budgetId);
    return [new ServiceError("NOT_FOUND", "Budget not found"), null];
  }
  try {
    budgets.delete(budgetId);
    console.log(`archived ${budget.name}`);
    return [null, budget];
  } catch (error) {
    console.error("archive failed", error, budgetId);
    return [new ServiceError("ARCHIVE_FAILED", "Could not archive the budget", true), null];
  }
}
TS
