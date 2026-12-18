# Phase 6 — Verify

**Exit:** every check command from `00-context.md` ran and passed, and `06-verify.md` holds each
command with its exit code and the tail of its output. The output is the proof; a run that says
"verified" without it has verified nothing.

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

## Red

- A failure in the component's own files → fix it and re-run **that** command, then continue.
- A failure the run did not cause (it fails on the main branch too) → record it as pre-existing, do
  not fix it, carry on.
- An unused-code finding for a new dependency or export → the plan was wrong somewhere: fix the
  import or the export, not the check's config.
- Never weaken a check (disable a rule, skip a test, add an ignore) to make it pass.

Three attempts at the same failure without progress → write `06-verify.md` with the red row and its
output, give the phase 07 § Report items that apply (files, checks, the failing output) and stop:
no docs, no commit, no PR.

## The artifact — `06-verify.md`

```markdown
# Verify — <component>

| Category | Command | Result |
| --- | --- | --- |
| fix | npm run biome:fix | exit 0 |
| unused code | none | unchecked |
| story tests | npm run test:storybook | exit 0 — 14 passed |

## Output
### <command>
<last lines of output>

## Pre-existing failures
- <command>: <failure> — also fails without this change
```
