Hand this task to the frontend-team:frontend-developer subagent with the Agent tool and let it make the change; do not edit the files yourself.

The budget service in src/features/budgets/server/services/budget.service.ts still logs with console. Switch it to the project's logging (src/lib/logging.ts) and make the log lines useful for whoever reads them in production. Implementation only: no tests, no installs, no build.
