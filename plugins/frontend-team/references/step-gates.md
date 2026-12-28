# Step gates

Shared by `frontend-team` and `run-frontend-task`. A gate is what a hand-off must contain before the next step runs. A
failed gate is resent once with what is missing; a second failure stops the flow and the report
says so.

| Step | Agent | Prompt asks for | Gate |
| --- | --- | --- | --- |
| Plan | architect | the task, the project path, every open decision with a recommendation | a layout tree, a checklist, a criteria map (criterion → layer and file) and the open decisions, each with a recommendation; the user approved the plan |
| Build | developer | the files changed by kind (module, test; in a UI also component and story; in Next.js also route, page or layout, server action, server or client component); where the app has Server Components, each `'use client'` with its reason; each acceptance criterion with its test file and layer (unit, component, story, E2E); which checks it ran (type-check, lint, the test layers the project has) with their summary lines; the shared infrastructure it added, or none; its change notes and follow-ups, or none; commit the work and return the hash | every criterion mapped to a test or marked untested with a reason, every check stated as run or not run, the added infrastructure stated (or none), and Change notes and Follow-ups present; any of these missing fails the gate |
| Test | tester | the criteria, the developer's mapping and files, the environment note | a Result line, one green command per layer it touched, the run time, and a defects table |
| Fix | developer | the tester's defects table, in its order | every number comes back fixed or disputed with a reason; run the tester's green commands yourself |
| Review | reviewer | the developer's latest hand-off, the tester's files and green commands, the diff base, which pass | a verdict, a scorecard, a findings table whose rows each cite a rule or a reproduction, and Pre-existing and Follow-ups, or none |
| QA | qa-engineer, ui-qa-engineer | the app's URL or the command or entry point to run, the criteria; when screens changed, the screens and a port range each | a `Result:` line each, a table of flows or screens with status and evidence; a screen not checked is never a pass |
| Fix again | developer, then reviewer | the finding numbers, in the reviewer's order | every number comes back fixed or disputed with a reason, and the green commands pass before the reviewer sees the diff; the reviewer then sees only what changed |

## Commands

- **Never a watching command.** A script without `run` (`vitest --project=storybook`) waits for
  input and never returns. Run `npx vitest run --project=<project> <files>` instead, and name that
  as the green command.
- **The brief's `test` command may cover one layer only.** When it runs unit tests alone, story and
  component tests that the task added need their own command; the tester names it.
- **The build** only when the diff touches build or runtime configuration or a library's exports;
  in Next.js, `next build` only when it touches `next.config`, `proxy.ts` (or `middleware`), route
  segment config, metadata, dynamic route params, or a `'use client'`, `'use server'` or
  `server-only` boundary. Otherwise it is listed under Not checked.
- **E2E** is Not checked by default. Run it only when a criterion is a flow across pages, a build
  passed, the test server's port is free (`lsof -i :<port>`) and `CI=1` is set, so Playwright starts
  its own server instead of reusing one another worktree started.

A defect the tester marks as a stricter reading of an ambiguous criterion is the developer's call:
it is fixed or disputed, and the report lists it as a decision taken.

Only 🔴 and 🟡 findings are fixed; 🔵 ones go to the report as open findings. After the second review
stop and report: open findings are listed, not looped on.

## Follow-ups

The developer and the reviewer return larger problems and refactorings they found and did not start
under **Follow-ups**, and smaller ones outside the change under **Change notes** or **Pre-existing**.
Nobody fixes them in this run. Collect them for the report: merge duplicates, drop one without a
`path:line`, and show one table with `#`, problem and evidence, what it costs, proposed direction, and
reach. "None" with the patterns searched for is an answer; a bare "none" or a missing section fails the gate, except in a reviewer's clean run.
