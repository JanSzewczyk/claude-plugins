#!/usr/bin/env bash
# A minimal Next.js App Router project for this case; runs in the empty run workspace.
# It holds no page that reads data and no component, so the agent cannot copy a graded convention.
set -euo pipefail
mkdir -p src/app src/lib src/features/budgets/types src/features/budgets/server/services
cat > package.json <<'JSON'
{
  "name": "budget-app",
  "private": true,
  "type": "module",
  "dependencies": { "next": "16.0.0", "react": "19.2.0", "react-dom": "19.2.0", "server-only": "0.0.1" },
  "devDependencies": { "babel-plugin-react-compiler": "1.0.0", "typescript": "5.9.0" }
}
JSON
cat > tsconfig.json <<'JSON'
{ "compilerOptions": { "strict": true, "jsx": "react-jsx", "moduleResolution": "bundler", "paths": { "~/*": ["./src/*"] } } }
JSON
cat > next.config.ts <<'TS'
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  experimental: { authInterrupts: true },
};

export default nextConfig;
TS
cat > src/app/layout.tsx <<'TSX'
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
TSX
cat > src/lib/auth.ts <<'TS'
import "server-only";

export type Session = { userId: string };

/** The signed-in user's session, or null. */
export async function getSession(): Promise<Session | null> {
  return null;
}
TS
cat > src/lib/service-error.ts <<'TS'
export type ServiceErrorCode = "not-found" | "permission-denied" | "unavailable";

export class ServiceError extends Error {
  constructor(
    readonly code: ServiceErrorCode,
    message: string,
    readonly isRetryable = false,
  ) {
    super(message);
  }

  get isNotFound(): boolean {
    return this.code === "not-found";
  }

  get isPermissionDenied(): boolean {
    return this.code === "permission-denied";
  }
}
TS
cat > src/features/budgets/types/budget.ts <<'TS'
export type Budget = { id: string; ownerId: string; name: string; limit: number };

export type BudgetEntry = { id: string; title: string; amount: number; isSettled: boolean; isOverdue: boolean };
TS
cat > src/features/budgets/server/services/budget.service.ts <<'TS'
import "server-only";

import type { Budget, BudgetEntry } from "~/features/budgets/types/budget";
import { ServiceError } from "~/lib/service-error";

const budgets = new Map<string, Budget>();
const entries = new Map<string, Array<BudgetEntry>>();

/** Fails with not-found, permission-denied (another user's budget) or unavailable (the store is down). */
export async function getBudget(userId: string, budgetId: string): Promise<[ServiceError, null] | [null, Budget]> {
  const budget = budgets.get(budgetId);
  if (!budget) return [new ServiceError("not-found", "Budget not found"), null];
  if (budget.ownerId !== userId) return [new ServiceError("permission-denied", "Not the budget's owner"), null];
  return [null, budget];
}

/** Fails like getBudget. */
export async function listBudgetEntries(
  userId: string,
  budgetId: string,
): Promise<[ServiceError, null] | [null, Array<BudgetEntry>]> {
  const [error] = await getBudget(userId, budgetId);
  if (error) return [error, null];
  return [null, entries.get(budgetId) ?? []];
}
TS
