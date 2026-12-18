# nextjs

Next.js full-stack development — skills for building modern web apps with the Next.js App Router: knowledge skills split by topic (`nextjs-rules` for routing, feature architecture and errors; `nextjs-server-action-rules`, `loglayer-rules`, `env-rules`), app infrastructure setup, performance and Lighthouse audits, and API route tests. The top technology layer: it builds on **react**, **typescript** and the **testing** core. The agents that apply these rules and the flows that run them live in [**frontend-team**](../frontend-team/).

## Contents

### Skills

| Skill | Invoke with | Description |
| --- | --- | --- |
| **nextjs-rules** | — (on demand) | Generated background knowledge: Server Components and the client boundary, page and layout data loading, feature folders and layer order, Next.js error handling (interrupts, error boundary, route handlers). The frontend-team agents load it in a Next.js project. |
| **nextjs-server-action-rules** | — (on demand) | Generated background knowledge: auth and permissions inside every action, Zod validation, the `ActionResponse<T>` result, revalidation, forms. The frontend-team agents load it when a task touches a server action. |
| **loglayer-rules** | — (on demand) | Generated background knowledge: LogLayer and Pino logging, module loggers, constant messages, errors, levels, redaction, request id. The developer and the reviewer load it when a task touches logging. |
| **env-rules** | — (on demand) | Generated background knowledge: T3 Env server and client schemas, public variables, coercion, defaults, env in tests. The developer and the reviewer load it when a task touches env. |
| **setup-app-infrastructure** | `/setup-app-infrastructure` | Adds validated env (T3 Env), LogLayer logging, ServiceError and retry helper, server action result types and cookie toasts to a project. `frontend-developer` installs a missing module when the code needs it and says so. |
| **generate-feature-package** | `/generate-feature-package` | Scaffolds a new `features/<name>/` domain package — zone folders and barrel files following the feature-architecture spec |
| **devlogs** | `/devlogs` | Audits a LogLayer + Pino dev-session log (`tmp/app.log`) for missing context, sensitive-data leaks, and logging-rule violations |
| **api-test** | `/api-test` | Testing Next.js Route Handlers with Playwright — real HTTP requests, response validation |
| **performance-optimization** | `/performance-optimization` | Bundle analysis, React rendering optimization, database query tuning, code splitting patterns |
| **lighthouse-audit** | `/lighthouse-audit` | Build the production app, run Lighthouse via `@lhci/cli`, score all five categories, generate a prioritized Next.js fix plan |

The four rules skills are generated from `knowledge/` and also written to `.claude/rules` files
in `shared-rules` (`/sync-rules` copies them into a project).

This also installs **react**, **typescript**, **testing** and **design**.

## Usage

**Building and reviewing code** — install [**frontend-team**](../frontend-team/): its agents detect Next.js and load `nextjs-rules`, `nextjs-server-action-rules`, `loglayer-rules` and `env-rules` from here as the task needs.

**Skills** — invoke any skill directly:

> `/setup-app-infrastructure env` — adds T3 Env validation
> `/lighthouse-audit` — build, audit with Lighthouse, and plan fixes
> `/generate-feature-package checkout` — scaffold a feature package

## Tech Stack Compatibility

| Technology      | Minimum Version  |
| --------------- | ---------------- |
| Next.js         | 15+ (App Router) |
| React           | 19+              |
| TypeScript      | 5.7+             |
| React Hook Form | 7.x              |
| Zod             | 3.x / 4.x        |
| LogLayer + Pino | current          |

## Troubleshooting

| Problem                                     | Solution                                                                                                       |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Rules don't match project conventions       | Ensure `CLAUDE.md` describes your stack, auth provider, and database                                           |
| Rules assume `auth()` for the session       | Adapt the check to your provider (Clerk, NextAuth, Supabase, JWT) — the order of steps stays the same          |
| Error handling references Firebase          | `ServiceError` pattern works with any database — replace `categorizeServiceError` with your DB's error mapping |
| Toast notifications not showing             | Check that `ToastHandler` is in your root layout providers and `usePathname` triggers are set up               |
| Lighthouse: Chrome not found | Install it with `npx @puppeteer/browsers install chrome@stable` |
| `lhci` times out waiting for server | Increase `startServerReadyTimeout` in the generated `lighthouserc.json`, or start the server yourself and use `--no-build` |

## Related Plugins

- [**frontend-team**](../frontend-team/) — the agents and flows that apply these rules
- [**react**](../react/) — React 19 Compiler, Storybook tests
- [**typescript**](../typescript/) — Vitest unit tests, dead-code sweeps
- [**design**](../design/) — Szum-Tech design system, Tailwind CSS v4
- [**testing**](../testing/) — Playwright and accessibility audits
- [**firebase**](../firebase/) — Firebase Firestore patterns and migrations
