Use the nextjs:nextjs-developer agent for this.

The budget service in src/features/budgets/server/services/budget.service.ts still logs with console. Switch it to the project's logger (src/lib/logger.ts) and make the log lines useful for whoever reads them in production. Implementation only: no tests, no installs, no build.
