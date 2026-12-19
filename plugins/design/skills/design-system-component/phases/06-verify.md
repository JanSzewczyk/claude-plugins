# Phase 6 — Verify

**Exit:** every check command from `00-context.md` ran and passed; `06-verify.md` holds each command
with its exit code and the tail of its output. With a registry source, § Source match passed too.

**Input:** `00-context.md` § Check commands.

## Run

In this order, skipping categories marked `none`:

1. fix
2. lint
3. format
4. type-check
5. unused code
6. unit tests
7. story tests
8. build

Run each command exactly as recorded. A test command that watches never exits (`vitest` outside CI,
`--watch`): run its single-run form instead (`CI=true <command>`, `vitest run`, the project's `:ci`
script) and note that in the artifact. Story tests may need a browser installed (e.g.
`npx playwright install`); if the command fails for that reason, record the row as `unchecked —
test browser not installed (npx playwright install)` and continue; the report and the PR list it.

## Source match

For a component with a registry source, before the commands above (a fix here changes the code they
check):

1. **Code** — write each function and constant of `01-registry.json` and its counterpart in the project
   to two folders in the run directory, format both with the project's formatter, and `diff` them. A
   class string that differs is compared as a set of classes, since formatters reorder them.
2. **Account for every remaining line**: a § Rewrites row, a project convention from `00-context.md`, or
   a change in `02-plan.md`. Anything else is red: restore the registry's code.
3. **Styles** — every class in the component has a rule in the project's built CSS or a story's
   computed styles; one without is red and goes back to source-adaptation § Styles the project lacks.
4. **Behaviour** — with a browser tool, run the same interactions on the docs page's live example and on
   the story: open, close and leave with the pointer, keyboard, the state change in between, a narrow
   viewport. Without one, record `unchecked`.

Record it as the first row of the table, with the accepted differences listed under § Output.

## Red

- A failure in the component's own files → fix it and re-run **that** command, then continue.
- A failure the run did not cause (it fails on the main branch too) → record it as pre-existing, do
  not fix it, carry on.
- An unused-code finding for a new dependency or export → the plan was wrong somewhere: fix the
  import or the export, not the check's config.
- Never weaken a check (disable a rule, skip a test, add an ignore) to make it pass.

Three attempts at the same failure without progress → write `06-verify.md` with the red row and its
output, skip docs, commit and PR, and send SKILL.md § Report with the failing output under Problems.

## The artifact — `06-verify.md`

```markdown
# Verify — <component>

| Category | Command | Result |
| --- | --- | --- |
| source match | diff against 01-registry.json | 6 differences, all accounted for |
| fix | npm run biome:fix | exit 0 |
| unused code | none | unchecked |
| story tests | npm run test:storybook | exit 0 — 14 passed |

## Output
### <command>
<last lines of output>

## Pre-existing failures
- <command>: <failure> — also fails without this change
```
