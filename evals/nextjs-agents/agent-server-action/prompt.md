Hand this task to the frontend-team:frontend-developer subagent with the Agent tool and let it make the change; do not edit the files yourself.

Add a server action that creates a budget from a form with two fields, name and limit (a whole number of PLN), in src/features/budgets/server/actions/create-budget.ts. The session helper is in src/lib/auth.ts and the budget service in src/features/budgets/server/services/budget.service.ts. After it succeeds the /budgets page must show the new budget. Implementation only: no tests, no form component, no installs, no build.
