# Changelog

All notable changes to the plugins in this marketplace are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and each plugin adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
Headings are `## [<version> <plugin>] — <date>`.

Entries before 4.3.0 of `plugin-dev` were reconstructed from commit subjects and cover only the
newest three versions of each plugin.

## [5.0.0 nextjs] — 2026-12-29

### Changed

- `setup-app-infrastructure` sets up LogTape instead of LogLayer with Pino, and adds `instrumentation.ts` and a request id that reaches the route handlers.
- Requires `typescript` 2.1.0.

### Removed

- **Breaking:** `loglayer-rules`, `env-rules` and `devlogs`. Use `typescript:logtape-rules`, `typescript:env-rules` and `typescript:devlogs`.

## [2.1.0 typescript] — 2026-12-29

### Added

- `logtape-rules`: logging conventions for LogTape, for a server, a browser app or a library.
- `setup-env-and-logging`: adds validated environment variables and a LogTape configuration to any TypeScript project, with a guide for moving from LogLayer or Pino.
- `env-rules` and `devlogs`, moved from `nextjs`.

## [1.3.0 frontend-team] — 2026-12-29

### Changed

- `frontend-developer` and `frontend-reviewer` use the logging and env skills of `typescript`, so they apply without Next.js too.
- Both agents load a skill even when the project has a synced `.claude/rules/` file with the same rules, because that copy is no longer updated.
- Requires `nextjs` 5 and `typescript` 2.1.0.

## [2.1.0 firebase] — 2026-12-29

### Changed

- The examples log through LogTape instead of LogLayer.
- Requires `nextjs` 5 and `typescript` 2.1.0.

## [1.4.2 shared-rules] — 2026-12-29

### Changed

- **Deprecated.** The rules are frozen and get no more updates; use the `*-rules` skills of `typescript`, `react` and `nextjs`. Files already synced into a project stay there.

## [1.9.4 knowledge-dev] — 2026-12-29

### Changed

- Decision D36 records the choice of LogTape, and D28 the end of the generated rules files.

## [3.7.4 code-quality] — 2026-12-29

### Added

- `repository-documentation`: a LogTape badge.

## [4.6.3 plugin-dev] — 2026-12-29

### Changed

- The README marks `shared-rules` as deprecated.

## [1.2.0 frontend-team] — 2026-12-28

### Changed

- **Breaking for SDD users:** `frontend-reviewer` no longer adds an `SDD: PASS|FAIL|SKIPPED` line, and no agent reads `specs/constitution.md` or protects `specs/` by itself. With `agent:frontend-team:frontend-reviewer` as the SDD review agent, ask for the line and name the rule files in the prompt. `run-frontend-task` already passes the rule files and protected paths.
- Every agent takes rule files, commands, protected paths and extra report lines from its brief, so it works the same under any caller.
- The agent bodies no longer restate rules their skills hold.
- The agents are not tied to Next.js: they cover any TypeScript or JavaScript project, and Next.js and React steps and rules apply only where the project uses them. `performance-analyzer` preloads `typescript-rules` instead of `performance-optimization`, which it loads in a Next.js project.
- `/frontend-team` and `/run-frontend-task` now pick up any TypeScript or JavaScript project, not only Next.js apps. The QA step checks a web app, service, CLI or library, and runs `ui-qa-engineer` only when screens changed. Both flows may run `npm test`, and `/frontend-team` also `node`, without asking. Plugin and skill names are unchanged.
- `frontend-reviewer` may write throwaway scripts and copies in a temporary directory outside the project to reproduce a finding, as `python-reviewer` already does.

## [1.1.1 python-team] — 2026-12-28

### Changed

- Every agent takes rule files, commands, protected paths and extra report lines from its brief; `run-python-task` passes the constitution and the protected paths.
- `python-reviewer` and `python-tester` load `fastapi-rules` and `builder-rules` only when the code needs them.
- The API steps of `python-developer` and `python-tester` are skipped for a script or a library.
- `python-tester` mutates a guard only in a copy of the code outside the project.

## [4.6.2 plugin-dev] — 2026-12-28

### Changed

- `plugin-creator`: a role agent body has a brief section, names no orchestrator and does not restate loaded rules.

## [1.9.3 knowledge-dev] — 2026-12-28

### Changed

- Decision D35 records why agents are self-contained and extended through the brief.

## [1.0.0 engineering-rules] — 2026-12-27

### Added

- `implementation-rules`: how to change code in any language: map the reach, reuse, no speculative code, fix the cause, replace bad patterns in what you edit, keep comments to a minimum.
- `code-review-rules`: what counts as a finding, how to prove it, what to report as pre-existing or as a follow-up.

## [1.1.0 frontend-team] — 2026-12-27

### Changed

- `frontend-developer` 1.1.0 preloads `implementation-rules`: it replaces bad patterns only in the functions and components it edits, asks before adding a dependency, and reports Change notes and Follow-ups.
- `frontend-reviewer` 1.1.0 preloads `code-review-rules`: it reports Pre-existing problems and Follow-ups without counting them in the verdict.
- The flows collect Follow-ups in the final report.
- Needs the new `engineering-rules` plugin, installed automatically.

## [1.1.0 python-team] — 2026-12-27

### Changed

- `python-developer` 1.7.0 preloads `implementation-rules`: it replaces bad patterns only in the functions and classes it edits, asks before adding a dependency, and reports Change notes and Follow-ups.
- `python-reviewer` 1.3.0 preloads `code-review-rules`: it reports Pre-existing problems and Follow-ups without counting them in the verdict.
- The flows collect Follow-ups in the final report.
- Needs the new `engineering-rules` plugin, installed automatically.

## [4.6.1 plugin-dev] — 2026-12-27

### Changed

- `plugin-creator`: developer and code reviewer agents must preload the engineering rules and report Follow-ups.

## [1.9.2 knowledge-dev] — 2026-12-27

### Changed

- Decision D34 records why the engineering rules are their own plugin and are preloaded.

## [3.1.0 react] — 2026-12-27

### Added

- `ui-test-rules`: the rules every UI test follows. Load it together with `storybook-rules` or `component-test-rules`.

### Changed

- `storybook-rules` and `component-test-rules` no longer repeat those shared rules; loaded alone, each is missing them.
- `component-test-rules` gives each rule's full reason again.

## [1.0.2 frontend-team] — 2026-12-27

### Changed

- `frontend-developer` 1.0.2, `frontend-tester` 1.0.1 and `frontend-reviewer` 1.0.1 load `react:ui-test-rules` with the story and component test rules. Needs `react` 3.1.0.

## [1.8.2 design] — 2026-12-27

### Changed

- `design-system-component` loads `react:ui-test-rules` along with `react:storybook-rules` when writing stories.

## [1.9.1 knowledge-dev] — 2026-12-27

### Changed

- The design decisions D24 and D30 record the split of the UI test rules and what was measured.

## [1.8.1 design] — 2026-12-25

### Changed

- `design-system-component` adds only the `"new"` tag, and only to a component it adds. It no longer adds `"!autodocs"`; when updating a component it removes an `"autodocs"` tag from the stories meta, because the MDX page is the component's docs.
- `design-system-component` states each rule once and each phase holds what it needs: phase 03 reads the component rules, update mode and verification share one registry diff method, the source match comes before the check commands, and the docs checks are a list.
- A keyboard row or data attribute found missing while the docs page is written no longer goes back to the finished verify phase: with a registry source it is left off the page and reported, otherwise the code is fixed and checked again.

## [1.8.0 design] — 2026-12-22

### Changed

- `design-system-component` never marks a commit or pull request as a breaking change (no `!`, no `BREAKING CHANGE:` footer), also when it updates or rebuilds a component. An API change is described in the pull request in plain words. With semantic-release such a change ships as a minor or patch version.

## [1.0.1 frontend-team] — 2026-12-21

### Changed

- `frontend-developer` 1.0.1 builds screens with the Szum Tech design system through `design:implement-design` and keeps `design:szum-tech-design-system` for looking up a component, a token or the setup.

## [1.0.1 qa-team] — 2026-12-21

### Changed

- `ui-qa-engineer` 1.0.1 checks screens built with the Szum Tech design system against `design:review-ui` and looks components up with `design:szum-tech-design-system`; it reads a design source through step 0 of `design:implement-design`.

## [1.7.0 design] — 2026-12-21

### Added

- `review-ui` reviews a screen built with `@szum-tech/design-system` for what lint cannot catch: one primary `Button` per view, loading, empty and error states, typography hierarchy, fit with the pattern, labels, dialog titles and focus. Read-only.
- A PostToolUse hook runs `szum-ds check` on every `.tsx` file Claude writes in a project with the design system 5.4.0+. Errors go back to Claude to fix; warnings come back as context.
- Quality evals: eight screens in a fixture app, with and without `ds:check`, including a trap that asks for a date picker the system lacks. `evals/QUALITY.md` explains how to run them.

### Changed

- `szum-tech-design-system` and `implement-design` read component knowledge from the installed package's `agent/` folder. `implement-design` looks at similar screens, picks a pattern, reads the component docs, builds with loading, empty and error states, runs `npm run ds:check` and reports the components used and the gaps. A missing component stops it; it never writes a substitute.
- `szum-tech-design-system` covers lookup and setup; its CSS snippet imports `tailwindcss`.
- `tailwind-css-4` points to the design system's agent docs instead of repeating component APIs.

### Removed

- The bundled component docs for design system 3.21: `szum-tech-design-system/references/components.md`, `implement-design/references/` and `VERSION`. Projects on a design system older than 5.4.0 get fallback rules and an upgrade proposal.

## [1.6.1 design] — 2026-12-21

### Changed

- README points to `frontend-team:frontend-developer` instead of the removed `typescript-developer`.

## [1.0.0 frontend-team] — 2026-12-21

### Added

- The frontend team for TypeScript, React and Next.js, built on `nextjs` and `qa-team`. Agents: `frontend-architect` (new, read-only: a layout, a checklist and the acceptance-criteria map before the code), `frontend-developer` (was `typescript:typescript-developer`), `frontend-tester` (replaces `nextjs-tester`, `unit-tester` and `storybook-tester`), `frontend-reviewer` (was `nextjs:code-reviewer`) and `performance-analyzer` (was `nextjs:performance-analyzer`).
- `frontend-team` flow: plan, build, test, review and a QA pass with `qa-team` when the app runs, in full, short and review variants. `run-frontend-task` (was `nextjs:run-nextjs-task`) runs one task.
- Every agent preloads only `typescript-rules`, loads the rest of the rules the task needs and opens its report with **Rules loaded**. `frontend-reviewer` flags a rule the developer should have loaded.
- `frontend-developer` and `frontend-tester` create files with Write and change them with Edit, never through Bash.

## [1.0.0 python-team] — 2026-12-21

### Added

- The Python API team, built on `python`: `python-architect` (was `python:python-api-architect`), `python-developer`, `python-tester` and `python-reviewer`, all moved from `python`, with the `python-team` (was `python-api-team`) and `run-python-task` flows.
- `python-developer` and `python-tester` create files with Write and change them with Edit, never through Bash.

## [1.0.0 qa-team] — 2026-12-21

### Added

- The QA team for any stack, built on `testing`: `qa-engineer` (moved from `testing`) and `ui-qa-engineer`, which checks a running app against the design or the design system at 375, 768 and 1280 px and against WCAG 2.2 AA (axe, keyboard, focus, contrast).
- `qa-engineer` creates files with Write and changes them with Edit, never through Bash.

## [4.0.0 nextjs] — 2026-12-21

### Removed

- The `code-reviewer`, `nextjs-tester` and `performance-analyzer` agents and the `run-nextjs-task` skill. Install `frontend-team` and use `frontend-reviewer`, `frontend-tester`, `performance-analyzer` and `run-frontend-task`; update `specs/capabilities.yml`.

### Changed

- Requires `react` ^3.0.0, `typescript` ^2.0.0 and `testing` ^4.0.0.

## [3.0.0 react] — 2026-12-21

### Removed

- The `storybook-tester` agent. Use `frontend-team:frontend-tester`.
- `accessibility-audit` moved to `testing`; call it as `testing:accessibility-audit`.

### Changed

- Requires `typescript` ^2.0.0 and `testing` ^4.0.0.

## [2.0.0 typescript] — 2026-12-21

### Removed

- The `typescript-developer` agent. Use `frontend-team:frontend-developer`.
- The `unit-tester` agent. Use `frontend-team:frontend-tester`.
- The `library-updater` agent. Use `code-quality:update-deps` with the package name.

### Changed

- Requires `testing` ^4.0.0.

## [4.0.0 testing] — 2026-12-21

### Removed

- The `qa-engineer` agent moved to `qa-team`. Use `qa-team:qa-engineer`.

### Added

- `accessibility-audit`, moved from `react` and no longer tied to it: it audits any web page against WCAG 2.2 AA (axe tag `wcag22aa`), with the Storybook addon as an option.

## [4.0.0 python] — 2026-12-21

### Removed

- All agents and the `python-api-team` and `run-python-task` skills moved to `python-team`. Install it and use `python-team:python-architect` (was `python-api-architect`), `python-team:python-developer`, `python-team:python-tester`, `python-team:python-reviewer`, `/python-team` and `/run-python-task`.

## [2.0.0 firebase] — 2026-12-21

### Removed

- The `database-architect` agent. `frontend-team:frontend-architect` designs the data model and loads `firebase-firestore` when the project uses Firebase.

### Changed

- Requires `nextjs` ^4.0.0 and `typescript` ^2.0.0.

## [2.0.0 product-management] — 2026-12-21

### Removed

- The `product-owner` agent. Plan with SDD or the `frontend-team` and `python-team` flows.

### Changed

- `prd-spec` maps work to the `frontend-team`, `python-team` and `qa-team` agents.

## [3.7.3 code-quality] — 2026-12-21

### Changed

- `update-deps` says it updates a single package when given its name, in place of the removed `library-updater`.

## [4.6.0 plugin-dev] — 2026-12-21

### Added

- `plugin-creator` describes the body of a role agent: its role and limits, the first step, the procedure with a budget, the hand-off and a length limit.

## [1.9.0 knowledge-dev] — 2026-12-21

### Added

- Decision D33: team plugins hold the agents and flows; technology plugins hold the knowledge.

## [1.6.0 design] — 2026-12-21

### Added

- `design-system-component` gives the main component a JSDoc description and `@summary`, and requires the subtitle and a "When to use it" section on every MDX page. Both reach the agent docs a design system builds from its Storybook manifest.
- Phase 07 checks that the component has a summary in the Storybook components manifest and, when the project has an agent-docs command, runs it: a missing summary or a story left out as an example is fixed before the commit.

### Changed

- Adding missing JSDoc to a registry component is a standard rewrite, so the source match no longer counts it as a deviation.
- Story code follows the design system's rules (no raw colours, palette classes or inline `style`), since agents copy it as examples.

## [1.5.0 design] — 2026-12-19

### Added

- `design-system-component` diffs the finished component against the registry, function by function, before it runs the project's checks. A difference that is neither a project convention nor in the approved plan stops the run before the commit.
- It researches every class, variant and token the project does not define: where the registry gets it, then how to resolve it. New tokens, new packages and anything it cannot trace are decisions in the plan.

### Changed

- The registry is the source of truth when adding and when updating: logic, state, markup, classes, ARIA and comments stay as in the registry. A suspected upstream bug goes to the report with a proposed fix instead of being changed.
- `update` without a reference URL looks up the registry the component came from.
- Stories start with every example from the docs page, one to one; own stories only add what those do not show.

### Fixed

- The docs template uses one `<ArgTypes>` table with a tab per part for composite components. Per-part tables render empty in Storybook 11.

## [1.4.0 design] — 2026-12-18

### Added

- `design-system-component` ends every run with a short report: what was done (files, branch, commit, PR), checks, problems, and open points with proposed fixes. It is sent also when a run stops early.

### Changed

- The task list names the plan stop and the branch, commit, pull request and report steps, so a run counts as finished only after the report.
- Plan approval comes only from `ExitPlanMode` or your reply, never from `AskUserQuestion`; a session already in Plan Mode still gets the plan through `ExitPlanMode`.
- A red verify goes straight to the report. The skill's prose is shorter.

## [1.3.0 design] — 2026-12-18

### Changed

- `design-system-component` stops once, for the plan. It enters Plan Mode by itself and shows the plan with `ExitPlanMode`; reject it with feedback to have it revised, approve it to let the run finish on its own. Without Plan Mode the full plan ends the message and you reply in chat.
- The plan lists only what you decide on: decisions (breaking changes, new packages, tokens, missing registry dependencies, open questions) each with a recommended option, files, changes, story renames and registration. Routine rewrites and empty sections are left out.
- After approval the run creates a branch, commits and opens a pull request with `git-workflow`'s `create-branch`, `create-commit` and `create-pull-request`, without further questions. A red check stops it before the commit. Without `git-workflow` it commits on a new branch and leaves the PR to you.
- Phase 00 picks the components folder itself and infers the mode from a request in plain words; it asks only when nothing names a component. Phase 07 no longer asks you to review the docs page; the outline goes into the report and the PR.
- A missing Playwright browser no longer stops the run: story tests are reported as unchecked.

### Fixed

- A failure that also happens without the change no longer blocks the commit and PR; it is listed as pre-existing.
- Checks run again when phase 07 changes a component or story file, so the commit is covered by green checks.
- A stopped run writes `06-verify.md` and resumes on its own branch, committing and opening the PR only if that has not happened yet.
- Phase 03 reads the registry rewrites itself; phases 04 and 05 carry their own story and test examples, and the story example starts with `Playground`.
- `szum-tech-design-system` and `implement-design` no longer claim requests to add or update a component in the design system.

## [1.8.0 git-workflow] — 2026-12-18

### Changed

- `create-pull-request` opens the pull request without asking to approve the draft. Running it, or a plan that included the PR, is the approval; the report shows the published title, body and base, and changes go through `gh pr edit`.
- `ship-task` no longer pauses for the PR draft.
- `create-pull-request` fires only when you ask for a PR or an approved plan includes one, never on Claude's own initiative, and may run only the `gh` commands it needs (no `gh pr merge` or `close`).
- It shows its steps in the task list and checks up front for a GitHub `origin`, a detached HEAD and the default branch.
- Refreshing an open PR keeps text the skill did not write, such as a reviewer's notes; a merged or closed PR gets a new one instead of an edit.
- A caller's extra section (`ship-task`'s `pr-extra-section`, used by `update-deps`) is appended after `## Related issues`.

### Fixed

- A branch whose stacked parent was already merged stops before the push and asks for a rebase, instead of opening a PR that repeats the parent's commits.
- The base-branch guess skips branches cut from the current one.
- A push rejected because the remote is ahead stops with a message.

## [3.7.2 code-quality] — 2026-12-18

### Changed

- `template-sync` opens its pull request right after the sync commit, without a separate draft approval.

## [1.2.0 design] — 2026-12-18

### Changed

- `design-system-component` is a workflow in eight phases (context, source, plan, implement, stories, tests, verify, docs), each read only when the run reaches it. Two modes: `add <docs-url>` ports a component from a shadcn-compatible registry (shadcn/ui, Dice UI, ReUI) or builds one from a description; `update <component> [<reference-url>]` brings an existing one up to the conventions.
- It finds the project's components folder, conventions and check commands itself, stops for approval before changing files, and ends with green project checks, stories starting with a `Playground`, interaction tests and an MDX docs page whose API Reference is generated by ArgTypes from the props' JSDoc.

### Removed

- Calling the skill with a component file path to refactor. Use `update <component>`.


## [3.0.0 nextjs] — 2026-12-17

### Removed

- The `nextjs-developer` agent. Use `typescript:typescript-developer`, which loads the Next.js rules when the project depends on `next`.

### Changed

- `run-nextjs-task` hands the build to `typescript:typescript-developer` and sends a build back once when its **Rules loaded** line lists no `nextjs:nextjs-rules`.
- Requires `react` ^2.0.0 and `typescript` ^1.9.0.

### Fixed

- `nextjs-tester`, `performance-analyzer` and `api-test` list every Context7 tool name (`query-docs` and the plugin and claude.ai prefixes), so they reach the docs again.

## [2.0.0 react] — 2026-12-17

### Removed

- The `frontend-expert` agent. Use `typescript:typescript-developer`, which loads the React, Storybook, Tailwind and design-system skills the task needs.

### Fixed

- `react-19-compiler` lists every Context7 tool name.

## [1.9.0 typescript] — 2026-12-17

### Added

- `typescript-developer` agent: writes TypeScript and JavaScript code with its tests: scripts, CLIs, libraries, Node services, React components and Next.js App Router code. It preloads `typescript-rules`, reads `package.json` first and loads the React, Next.js, Drizzle, test-data and design rules the stack and the task need. It skips a skill whose notes the project already has in a stamped `.claude/rules` file, and its report opens with the rules it loaded.

### Fixed

- `unit-tester`, `library-updater` and `unit-testing` list every Context7 tool name.

## [3.5.0 python] — 2026-12-17

### Changed

- `python-developer` preloads only `python-rules`, `python-project-rules` and `pytest-rules`. It loads `fastapi-rules` for an API and `builder-rules` for test data when needed, and its report opens with the rules it loaded. `run-python-task` sends a build back once when an API change lists no `fastapi-rules`.

### Fixed

- `python-developer` and `python-tester` list every Context7 tool name.

## [1.8.0 knowledge-dev] — 2026-12-17

### Added

- `knowledge-author` turns an agent's **Proposals** table into note changes: it drops proposals without evidence, finds the note each one concerns, checks the evidence against the docs, and reports each number as changed, dropped or sent to an agent file.

## [1.1.1 design] — 2026-12-17

### Fixed

- `implement-design` and `tailwind-css-4` list every Context7 tool name.

## [3.1.2 testing] — 2026-12-17

### Changed

- README points to `typescript-developer` instead of the removed agents.

## [3.7.1 code-quality] — 2026-12-17

### Fixed

- `update-deps` lists every Context7 tool name and calls `query-docs`.

## [1.2.3 firebase] — 2026-12-17

### Changed

- Requires `nextjs` ^3.0.0.

### Fixed

- `database-architect` and `firebase-firestore` list every Context7 tool name, and `database-architect` coordinates schema changes with `typescript-developer`.

## [1.0.11 product-management] — 2026-12-17

### Changed

- `product-owner` and `prd-spec` route UI, forms, styling, Server Actions, APIs and scripts to `typescript-developer`.

## [1.4.1 shared-rules] — 2026-12-16

### Fixed

- `db-patterns.md` now matches the Drizzle database rules: `text` columns, timestamps with time zone, an index on every foreign key, `.enableRLS()` on every table, the SQLSTATE read from `DrizzleQueryError.cause`, and a paginated list that awaits its two queries one at a time and ends its order with the primary key.

## [1.8.0 typescript] — 2026-12-15

### Added

- `drizzle-rules`: a knowledge skill with the database rules for Drizzle ORM 0.x on Postgres and Supabase: foreign key indexes, `timestamptz` and `text` columns, committed drizzle-kit migrations, a unique tail in every page order, owner and limit checks enforced in the write, the SQLSTATE read from `DrizzleQueryError.cause` and mapped to `ServiceError`, the postgres.js client on the transaction pooler, and RLS on every exposed table.

## [2.5.0 nextjs] — 2026-12-15

### Changed

- `nextjs-developer` 1.3.0 and `code-reviewer` 3.2.0 preload `drizzle-rules`.

## [2.4.0 nextjs] — 2026-12-14

### Added

- `loglayer-rules` and `devlogs`: create the root `LogLayer` with `errorSerializer: serializeError` from `serialize-error`, and log an error through a level method with a message, never through `errorOnly` or `copyMsgOnOnlyError`.
- `nextjs-rules`: a feature that lacks the `server/db/` file or `server/permissions.ts` its code needs gets it at the path the rules name, shaped as `generate-feature-package` scaffolds it, never inline.

## [1.4.0 shared-rules] — 2026-12-14

### Added

- `nextjs-logging.md`: the two new LogLayer rules, root `errorSerializer: serializeError` and no `errorOnly` or `copyMsgOnOnlyError`.

## [1.7.1 knowledge-dev] — 2026-12-14

### Changed

- `librarian` 1.0.3 no longer preloads the `knowledge-author` skill; its review procedure is in the agent, so each parallel review starts with less context.
- `knowledge-author ingest`: reads a docs page that has no `.md` form, records a source that states no version, keeps a merge from adding a second decision to a note, marks a convention that goes beyond the source in the note's Why, and keeps an outer plan's file from being overwritten unnoticed.

### Fixed

- `knowledge.mjs move` no longer adds an explicit `include` for a note renamed inside a folder that a `targets.json` glob already selects.

## [1.10.0 react] — 2026-12-14

### Added

- Story rules taken from Storybook 11's official agent skills: never fake the network with a module mock or a replaced `fetch`, and without MSW write only the stories that send no request; register `sb.mock()` by its path relative to the preview, with the extension; query `canvas` without `within()`; assert `toBeDisabled()` instead of clicking a disabled control; fix only the accessibility violations your change caused and never change `parameters.a11y.test`; set `title` only where the project's stories do.
- `create-stories` runs story tests with `npx storybook tools test run` when `@storybook/addon-vitest` is enabled, falling back to vitest.
- `frontend-expert` 1.5.0 looks up existing components with `npx storybook tools docs list/show` before building UI.

### Changed

- An interactive component gets a story for the state its interaction reaches, whose `play` drives it there and asserts the visible result; independent checks stay in `.test()`.
- New story files import the preview by its relative path and leave `title` out unless the project's stories set one; existing files keep their import.

### Fixed

- `create-stories/references/mocking.md` registered `sb.mock()` with an alias path, which Storybook does not accept.

## [2.3.0 nextjs] — 2026-12-13

### Added

- `nextjs-developer` installs a missing shared module (env, logging, `ServiceError` and retry, action result types, toasts) when the code needs it, and reports what it added. A project that already solves the same thing its own way keeps it.

### Changed

- `run-nextjs-task` treats those packages as part of the task and lists them in its report; `generate-feature-package` says when `ServiceError` is missing; `nextjs-rules` asks the same of the main session.

## [3.7.0 code-quality] — 2026-12-05

### Added

- `update-deps` runs the manifest cleanup for Python, and for Java/JVM (not yet verified), not only for Node.
- The Python profile checks that no package moved between dependency sections, groups or extras before verifying.
- `update-deps` covers every Node package manager with its own commands: npm, pnpm, Yarn 1, Yarn Berry (including Plug'n'Play) and Bun. It reads `packageManager` before the lockfile, updates `catalog:` versions in the catalog, and restores the PnP and pnpm workspace files on rollback.

### Changed

- `update-deps` keeps everything specific to an ecosystem in its profile, so a run loads no other ecosystem's commands. The skill description no longer lists tools or libraries.

### Fixed

- Python: outdated and audit commands no longer skip extras and dependency groups, and updates keep the existing version range style.
- Node: the audit no longer suggests a Yarn auto-fix, which Yarn does not have, or bare `pnpm audit --fix`, which writes overrides. Removing an override in a Yarn 1 or Bun project now also clears the old resolution from the lockfile.
- Python: Pipenv updates no longer use `pipenv update <pkg>`, which rewrote the range to `"*"`, and the audit no longer uses `pipenv audit`, which fails without a terminal.

## [3.6.0 code-quality] — 2026-12-05

### Added

- `update-deps` ends with a manifest cleanup for Node: it moves packages to the right dependency section and removes overrides that no longer change anything, then verifies and commits.

### Fixed

- `update-deps` no longer moves runtime dependencies to `devDependencies`: the Node profile installs a group without a section flag and compares the dependency sections before verifying.

## [1.9.0 react] — 2026-12-05

### Changed

- Story skills and rules describe only Storybook 11 and CSF 4 factories. `create-stories` checks that Storybook 11 is set up and does not configure it; `storybook-tester` 2.2.0 follows.

### Removed

- The `create-stories` setup checklist (`setup.md`) and CSF 3 migration guide (`migration.md`).

### Fixed

- `storybook-rules` and `create-stories`: MSW handlers are added with `msw.use()` in `beforeEach` (`msw-storybook-addon` 3). The `parameters.msw` and `mswLoader` setup they taught does not work with CSF 4.

## [1.1.0 design] — 2026-12-05

### Changed

- `design-system-component` writes stories as CSF 4 factories.

## [1.7.0 knowledge-dev] — 2026-12-05

### Added

- `/knowledge-author ingest <path|url>`: turns an outside source into one guideline document you review, saves it to `knowledge-sources/`, then plans its split into notes for a second review before `knowledge/` changes.

### Fixed

- `knowledge-author` shows its progress in a task list, lists its prerequisites and pre-approves the tools its flows use.
- The `librarian` description asks for one note per instance.

## [4.5.4 plugin-dev] — 2026-12-05

### Changed

- `plugin-budget-check` measures with a pinned Claude Code 2.1.333 (new `claude-version` input). From 2.1.334 `claude plugin details` counts agent descriptions too, so a plugin with agents can fail on a newer CLI with no change of its own; the pinned check does not budget agents.
- `marketplace-creator` documents what the always-on figure covers per Claude Code version.

## [1.2.2 firebase] — 2026-12-01

### Changed

- `firebase-firestore` and `database-architect` write query return types as `[ServiceError, null] | [null, T]` instead of `Result<T>`.

## [1.0.10 product-management] — 2026-12-01

### Changed

- The `prd-spec` TDD template types server actions as `ActionResponse<T>`, matching `nextjs-server-action-rules`, instead of `Result<T, ServiceError>`.

## [1.7.3 typescript] — 2026-12-01

### Changed

- The mimicry-js rule on placing generators at field level is rated high instead of critical in `builder-rules-ts`, `builder-factory` and `unit-testing`: a misplaced generator fails the test, it does not pass silently.
- `typescript-rules` writes fallible return types as the plain tuple `[ServiceError, null] | [null, T]` instead of a `Result<T>` alias; naming the tuple with one `Result` alias in the error module is now an optional low rule.

## [3.4.2 python] — 2026-12-01

### Changed

- `pytest-rules` rebuilt after the rule on mocking system boundaries was linked to the principle it implements. The rules are unchanged.

## [4.5.3 plugin-dev] — 2026-12-01

### Changed

- The rule on keeping plugin.json in .claude-plugin/ is rated high instead of critical in `marketplace-creator`, `plugin-creator`, `plugin-release` and `plugin-setup`: a misplaced manifest fails to load, it does not fail silently.

## [2.2.2 nextjs] — 2026-11-30

### Changed

- `env-rules` is built from the T3 Env notes at their new knowledge path `typescript/react/nextjs/t3-env/`; each rule now lists `react` among the technologies it applies to. The rules are unchanged.
- `nextjs-rules` shows the permission check returning `[ServiceError, null] | [null, undefined]` instead of `ServiceResult<void>`.
- `setup-app-infrastructure` no longer exports a `Result` alias from `service-error.ts`; `withRetry` and the examples use the tuple union, and `generate-feature-package` lists the tuple type per layer.

## [1.3.2 shared-rules] — 2026-11-30

### Changed

- `nextjs-env.md` is rebuilt after the T3 Env notes moved to `typescript/react/nextjs/t3-env/`; each rule now lists `react` among the technologies it applies to. The rules are unchanged; projects that synced the file see it as an update.
- `nextjs-error-handling.md` and `feature-architecture.md` use the plain `[error, data]` tuple type instead of `Result<T>`; `nextjs-error-handling.md` also carries the optional rule on naming it.
- `db-patterns.md` drops the `SupabaseServiceResult` and `ServiceResult` aliases for the tuple union.

## [2.2.1 nextjs] — 2026-11-30

### Changed

- Array types in `performance-optimization` examples are written as `Array<T>`, matching `typescript-rules`.

## [1.8.1 react] — 2026-11-30

### Changed

- Array types in `accessibility-audit` examples are written as `Array<T>`, matching `typescript-rules`.

## [1.7.2 typescript] — 2026-11-30

### Changed

- Array types in `builder-factory` and `unit-testing` examples are written as `Array<T>`, matching `typescript-rules`.

## [1.0.9 design] — 2026-11-30

### Changed

- Array types in `implement-design` component props and the `tailwind-css-4` `cn` helper are written as `Array<T>`, matching `typescript-rules`.

## [4.5.2 plugin-dev] — 2026-11-30

### Changed

- Array types in the `mod-creator` testing example are written as `Array<T>`, matching `typescript-rules`.

## [1.0.9 product-management] — 2026-11-30

### Changed

- Array types in the `prd-spec` API example are written as `Array<T>`, matching `typescript-rules`.

## [1.7.2 skill-dev] — 2026-11-30

### Changed

- Array types in the `workflow-creator` API reference are written as `Array<T>`, matching `typescript-rules`.

## [2.2.0 nextjs] — 2026-11-30

### Added

- Knowledge skills `nextjs-server-action-rules`, `loglayer-rules` and `env-rules`, split out of `nextjs-rules`.

### Changed

- `nextjs-rules` keeps routing, feature architecture and the Next.js error rules.
- `nextjs-developer` and `code-reviewer` preload the core and server actions, and load logging and env with the Skill tool when a task touches them; `nextjs-tester` preloads the core and loads the server action rules on demand.
- Skills that pointed to `nextjs-rules` for logging, env or actions (`devlogs`, `setup-app-infrastructure`, `performance-optimization`) now name the new skill.

## [1.8.0 react] — 2026-11-30

### Changed

- `frontend-expert` preloads `typescript-rules`, `react-rules` and `tailwind-css-4`; it loads `create-stories`, `builder-factory`, `accessibility-audit`, `design-system-component`, `szum-tech-design-system` and `playwright-cli` with the Skill tool when the task needs them.
- Rules regenerated after the knowledge base was reorganised; their content is unchanged.

## [1.6.0 knowledge-dev] — 2026-11-30

### Added

- `knowledge.mjs move` moves a note or a folder and rewrites every id and glob that points at it, refusing when a target would gain or lose a note.
- `knowledge.mjs map` and `knowledge/MAP.md`: the folder tree, each target's size and the agents that preload it.

### Changed

- Notes live in a technology-first tree (`typescript/react/nextjs/server-actions/`, `python/fastapi/`, `principles/`), recorded as D29; `validate` fails a path that names a technology its `applies` does not.
- D30 records the topic split of large knowledge skills and the paired eval behind it.

## [1.2.1 firebase] — 2026-11-30

### Changed

- `database-architect` no longer preloads `nextjs-rules`; `firebase-firestore` points to `nextjs-server-action-rules`. Requires nextjs ^2.2.0.

## [1.7.1 typescript] — 2026-11-30

### Changed

- Rules regenerated after the knowledge base was reorganised into a technology-first tree; their content is unchanged.

## [3.4.1 python] — 2026-11-30

### Changed

- Rules regenerated after the knowledge base was reorganised into a technology-first tree; their content is unchanged.

## [4.5.1 plugin-dev] — 2026-11-30

### Changed

- Rules regenerated after the knowledge base was reorganised into a technology-first tree; their content is unchanged.

## [1.7.1 skill-dev] — 2026-11-30

### Changed

- Rules regenerated after the knowledge base was reorganised into a technology-first tree; their content is unchanged.

## [1.3.1 shared-rules] — 2026-11-30

### Changed

- Rules regenerated after the knowledge base was reorganised into a technology-first tree; their content is unchanged.

## [1.7.0 typescript] — 2026-11-30

### Added

- `typescript-rules` covers error handling: functions that can fail return an `[error, data]` tuple (`Result<T>`), each layer extends the `ServiceError` template with a subclass, HTTP APIs go through one `request` helper that checks `response.ok`, plus retry and timeout rules and a guide comparing tuples with exceptions and Result libraries.
- `unit-tester` preloads `typescript-rules`.

## [2.1.0 nextjs] — 2026-11-30

### Changed

- `setup-app-infrastructure`: `ServiceError` is a template that layers extend with their own codes; it exports `Result<T, E>`, its codes are an `as const` object, a 429 carries `Retry-After` into `retryAfterMs`, and a cancelled request is no longer reported as a retryable timeout.
- `nextjs-rules` keeps only the Next.js error rules (interrupts, error boundary, route handlers); the general error rules moved to `typescript-rules`, which the same agents preload.

## [1.7.0 react] — 2026-11-30

### Changed

- `frontend-expert` preloads `typescript-rules`, so it applies the error-handling rules.

## [1.3.0 shared-rules] — 2026-11-30

### Changed

- `nextjs-error-handling.md` adds the ServiceError subclass and request helper rules; `nextjs-logging.md` logs an expected refusal at warn and attaches the error with `withError`.

## [1.2.0 firebase] — 2026-11-30

### Changed

- `firebase-firestore` no longer ships its own `ServiceError`; it maps Firestore error codes onto the project's `ServiceError` template, and its queries return `Result<T>`.
- `firebase-firestore` and `db-migration` examples write array types as `Array<T>`, matching `typescript-rules`.

## [1.7.0 git-workflow] — 2026-11-30

### Added

- `ship-task` plans a user run before it branches: it researches the code, asks open decisions, and shows a short plan for approval. Nothing is branched or edited before you approve; a second rejection ends the run with nothing created. `--no-plan` skips the plan.
- `ship-task` takes a `plan` field (`ask` or `skip`, default `skip`) from calling skills, so `update-deps` runs as before.
- `ship-task` keeps a progress list of its phases.
- `ship-task` renames the session after the task, ticket id first (`T25 ship-task plan phase`), in the Claude desktop app; in the CLI it gives you the `/rename` command.

## [4.5.0 plugin-dev] — 2026-11-24

### Added

- `mod-creator`: new `references/look.md` for Desktop and mobile looks (`$.theme.set`, colors, backdrop scenes, sound, message style), and sections on the events, `$` calls, render sites (`Placed`, `AbovePromptList`, `AgentRow`) and behaviour changes of Claude Code 2.1.314–2.1.330.

### Changed

- `mod-creator`: Desktop shows every mod pane under one fixed "Plugin" tab and draws pane titles only while several panes are open. Creating a mod now puts a heading with the mod's name at the top of each pane body and passes the same `title` on every `$.ui.open`; the audit flags a pane that doesn't (checklist C, 🟡).

## [1.6.0 typescript] — 2026-11-23

### Changed

- `builder-factory`, `builder-rules-ts` and `unit-testing`: a builder with traits types its fields as `FieldsConfiguration<T>` and calls `build({ fields, traits })` without `<T>`, so a misspelled trait name fails to compile. `build<T>()` stays for builders without traits.

## [1.7.0 skill-dev] — 2026-11-17

### Added

- `skill-audit` hands its 🔴 and 🟡 findings to `ReportFindings` when the session has the tool, so the desktop app shows them as cards. The reply keeps the verdict, scorecard, 🔵 rows, `Not checked` and `Next`. Without the tool the report is unchanged.

## [4.4.0 plugin-dev] — 2026-11-17

### Added

- `marketplace-creator` (audit mode), `plugin-creator` (Audit mode) and `mod-creator` hand their 🔴 and 🟡 findings to `ReportFindings` when the session has the tool, so the desktop app shows them as cards. Without the tool the reports are unchanged.

## [1.6.0 react] — 2026-11-17

### Added

- `accessibility-audit` hands its 🔴 and 🟡 findings to `ReportFindings` when the session has the tool, so the desktop app shows them as cards. Without the tool the report is unchanged.

### Changed

- The `accessibility-audit` references have contents lists, and `SKILL.md` no longer indexes `audit-guide.md` and `examples.md` twice.

## [1.5.0 typescript] — 2026-11-17

### Added

- `dead-code` and `coverage-gaps` hand their 🔴 and 🟡 findings to `ReportFindings` when the session has the tool, so the desktop app shows them as cards. Without the tool the reports are unchanged.

## [2.0.1 nextjs] — 2026-11-17

### Changed

- `lighthouse-audit` receives the new reporting rule and states that it does not use `ReportFindings` cards, because its findings are measurements per URL and not defects in files.

## [2.0.0 nextjs] — 2026-11-16

### Added

- `run-nextjs-task` skill: runs one planned task (an SDD `/sdd:implement` brief or a task id) through `nextjs-developer`, `nextjs-tester` and `code-reviewer`, with no questions and one fix round. Set `skill:nextjs:run-nextjs-task` in `specs/capabilities.yml`.
- `nextjs-developer` and `nextjs-tester` agents.
- `nextjs-rules` knowledge skill (generated from `knowledge/`): Server Components and the client boundary, page and layout data loading, feature folders and layer order, server actions, error tuples and ServiceError codes, LogLayer logging, T3 Env.
- `setup-app-infrastructure` skill: adds T3 Env validation, LogLayer logging, ServiceError and retry helper, server action result types and cookie toasts.

### Changed

- `code-reviewer` is rewritten: it returns a verdict, a scorecard, a findings table and an `SDD: PASS|FAIL|SKIPPED` line, works without a hand-off and is read-only.
- `devlogs` checks logs against the logging rules in `nextjs-rules`.
- Requires `react` ^1.5.0 and `typescript` ^1.4.0.

### Removed

- Skills `server-actions`, `error-handling`, `structured-logging`, `t3-env-validation` and `toast-notifications`. Their rules are in `nextjs-rules`, their setup steps and templates in `setup-app-infrastructure`.
- Agent `nextjs-backend-engineer`: use `nextjs-developer`. Agent `testing-strategist`: use `nextjs-tester`.

## [1.5.0 react] — 2026-11-16

### Added

- `react-rules` knowledge skill (generated): React component and hook rules, including no manual memoization under the React Compiler.

### Changed

- `react-19-compiler` is now a short procedure to enable, verify and migrate to the React Compiler; its rules moved to `react-rules`, and its `hooks.md` and `server-components.md` references are gone.
- `frontend-expert` preloads `react-rules` instead of `react-19-compiler`.

## [1.4.0 typescript] — 2026-11-16

### Added

- `typescript-rules` knowledge skill (generated): `function` declarations, `Array<T>`, const objects instead of enums, `unknown` instead of `any`, the `~/` alias, JSDoc comments.

## [1.2.0 shared-rules] — 2026-11-16

### Added

- Generated rules files for `sync-rules`: `nextjs-server-actions.md`, `nextjs-error-handling.md`, `nextjs-logging.md` and `nextjs-env.md`.

### Changed

- `typescript.md`, `react.md`, `nextjs-page-layout-patterns.md` and `feature-architecture.md` are generated from `knowledge/` and carry its rules; their `paths` now match monorepos (`**/app/**`, `**/features/**`). Projects that synced them will see `update`.

## [1.5.0 knowledge-dev] — 2026-11-16

### Added

- `rules-file` target: renders notes into one self-contained `.claude/rules` file with `paths:` frontmatter for `sync-rules` (D28).

## [1.1.0 firebase] — 2026-11-16

### Changed

- `database-architect` preloads `typescript-rules` and `nextjs-rules`; the ServiceError contract it implements is now defined in `nextjs-rules`.
- Requires `nextjs` ^2.0.0 and `typescript` ^1.4.0.

## [1.0.8 product-management] — 2026-11-16

### Changed

- Agent routing tables name `nextjs-developer` and `nextjs-tester` instead of `nextjs-backend-engineer` and `testing-strategist`.

## [3.1.1 testing] — 2026-11-16

### Changed

- README names the `nextjs` agents that replace `testing-strategist`.

## [3.1.0 testing] — 2026-11-16

### Added

- `qa-engineer` agent: black-box QA of any app (web, HTTP API, CLI, library). Runs a given list of flows and checks, or builds the most important ones from the spec, README or the app itself; drives the browser with `playwright-cli`; returns `Result: PASS | FAIL | SKIPPED` and a per-flow table with what to fix. Artifacts stay outside the repository.
- README section on using it as an SDD `review.checks` entry.

## [4.3.0 plugin-dev] — 2026-11-16

### Added

- `plugin-release` writes a `CHANGELOG.md` section for every bumped plugin, drafted from git history, and offers to create and backfill the file when there is none (`scripts/changelog.mjs`).
- `plugin-setup` offers the same, records a main plugin in the `CLAUDE.md` block and enables the CI check.
- `version-bump-check` action: `changelog` input fails a bump without its section.

## [4.2.1 plugin-dev] — 2026-11-13

### Added

- Make every CI check its own action and style the workflows with icons
- Write the version bump gate as its own job in the plugin-setup workflow
- Share skill-audit and plugin-evals as actions and let plugin-setup pick the CI jobs

### Changed

- Use another out-of-contract key in the conventions fixture

### Fixed

- Allow disable-model-invocation in the skill frontmatter contract

## [1.6.2 skill-dev] — 2026-11-13

### Fixed

- Allow disable-model-invocation in the skill frontmatter contract

## [3.3.0 python] — 2026-11-11

### Added

- Add a lean variant and time budgets to python-api-team

## [4.2.0 plugin-dev] — 2026-11-11

### Added

- Make version bumps manual and gate them in CI

## [1.4.2 knowledge-dev] — 2026-11-11

### Added

- Add writing plugin with the tight-writing skill

## [2.0.0 writing] — 2026-11-11

### Changed

- Rename human-writing skill to humanize
- Rename tight-writing skill to human-writing

## [1.0.0 writing] — 2026-11-11

### Added

- Add writing plugin with the tight-writing skill

## [3.5.0 code-quality] — 2026-11-08

### Added

- Add a Python service template to repository-documentation

## [3.2.0 python] — 2026-11-08

### Added

- Add rules on test design, test doubles and suite layout

## [1.4.0 react] — 2026-11-08

### Added

- Add rules on test design, test doubles and suite layout

## [1.3.0 typescript] — 2026-11-08

### Added

- Add rules on test design, test doubles and suite layout

## [1.0.1 github] — 2026-11-08

### Added

- Add github-repo-audit for existing repositories

### Fixed

- Stop github-repo-audit reading unreadable settings as off
- Restore github-repo-init files moved by mistake
- Treat a plugin added since the baseline as a first release

## [1.0.0 github] — 2026-11-08

### Added

- Add github plugin with the github-repo-init skill

## [3.1.2 python] — 2026-11-07

### Changed

- Run Ruff from the check target instead of pre-commit hooks

## [1.4.1 knowledge-dev] — 2026-11-07

### Changed

- Rename builder-rules-py and api-architecture to *-rules and ask open decisions first

## [1.4.0 knowledge-dev] — 2026-11-06

### Added

- Add API architecture guide, skill and two agents
- Make documentation and logging rules language-neutral and add Vue story note

## [3.4.4 code-quality] — 2026-11-05

### Added

- Add plugin-dev-setup, authoring rules and a bump check

### Fixed

- Cut three skill descriptions under the 1,024-character limit

## [1.5.1 nextjs] — 2026-11-05

### Fixed

- Cut three skill descriptions under the 1,024-character limit

## [1.6.1 skill-dev] — 2026-11-05

### Added

- Add plugin-creator and marketplace-creator with audit modes
- Share one report format across the audit skills

### Fixed

- Stop counting any bulleted intro as a table of contents

## [1.0.8 design] — 2026-11-05

### Added

- Add plugin-dev-setup, authoring rules and a bump check

### Fixed

- Cut three skill descriptions under the 1,024-character limit

## [1.5.0 nextjs] — 2026-11-04

### Added

- Share one report format across the audit skills

## [1.3.0 react] — 2026-11-04

### Added

- Share one report format across the audit skills

### Changed

- Rebuild component-test-rules after the source link fix

## [1.6.0 skill-dev] — 2026-11-04

### Added

- Give the skill-audit report a scannable format
- Add plugin-dev-setup, authoring rules and a bump check

## [1.2.0 typescript] — 2026-11-04

### Added

- Share one report format across the audit skills

## [3.4.3 code-quality] — 2026-11-03

### Changed

- Move plugin manifests into .claude-plugin/

## [3.0.2 testing] — 2026-11-03

### Changed

- Move plugin manifests into .claude-plugin/

## [3.0.1 testing] — 2026-11-03

### Added

- Check and add $schema in plugin manifests

### Changed

- Move builder-factory out of the testing core

## [1.4.0 nextjs] — 2026-11-03

### Added

- Add component testing rules to the knowledge base
- Add plugin-dev-setup, authoring rules and a bump check

## [1.2.0 react] — 2026-11-03

### Added

- Add component testing rules to the knowledge base
- Add plugin-dev-setup, authoring rules and a bump check

## [1.0.8 firebase] — 2026-11-03

### Changed

- Move plugin manifests into .claude-plugin/

## [1.6.2 git-workflow] — 2026-11-03

### Changed

- Move plugin manifests into .claude-plugin/

## [1.0.7 design] — 2026-11-03

### Changed

- Move plugin manifests into .claude-plugin/

## [1.0.7 firebase] — 2026-11-03

### Added

- Check and add $schema in plugin manifests

### Changed

- Move builder-factory out of the testing core

## [1.0.7 product-management] — 2026-11-03

### Changed

- Move plugin manifests into .claude-plugin/

## [1.6.1 git-workflow] — 2026-11-03

### Added

- Check and add $schema in plugin manifests

## [1.0.6 design] — 2026-11-03

### Added

- Check and add $schema in plugin manifests

## [1.0.6 product-management] — 2026-11-03

### Added

- Check and add $schema in plugin manifests

## [1.1.3 shared-rules] — 2026-11-03

### Changed

- Move plugin manifests into .claude-plugin/

## [1.0.6 ai-tools] — 2026-11-03

### Changed

- Move plugin manifests into .claude-plugin/

## [1.1.2 shared-rules] — 2026-11-03

### Added

- Check and add $schema in plugin manifests

## [1.1.0 typescript] — 2026-11-03

### Added

- Add component testing rules to the knowledge base
- Add plugin-dev-setup, authoring rules and a bump check

## [1.0.5 ai-tools] — 2026-11-03

### Added

- Check and add $schema in plugin manifests

## [1.6.0 git-workflow] — 2026-11-02

### Added

- Add ship-task skill and hand update-deps flow to it

## [3.0.0 testing] — 2026-10-27

### Changed

- Reorganize plugins by technology
- Keep only mocking recipes in create-stories mocking.md

## [1.0.6 firebase] — 2026-10-27

### Changed

- Reorganize plugins by technology

## [1.0.5 product-management] — 2026-10-27

### Changed

- Reorganize plugins by technology

## [1.1.1 shared-rules] — 2026-10-13

### Added

- Add displayName and keywords to every plugin, with a doctor check for them

## [1.0.4 ai-tools] — 2026-10-13

### Added

- Add displayName and keywords to every plugin, with a doctor check for them
