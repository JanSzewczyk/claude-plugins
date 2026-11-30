---
name: ship-task
description: Takes one task described in the argument and carries it through the whole repository flow — a plan the user approves, a branch from `create-branch`, the change itself, verification, commits from `create-commit`, and a pull request from `create-pull-request` — stopping at the PR and never merging. Works for any change in any stack, code or not. Other skills can hand it their branch, commit and PR flow while keeping their own work steps. Use when a piece of work should be done and put up for review in one go. Trigger on "do X on a branch and open a PR", "make this change and raise a PR", "take this all the way to a pull request", "zrób to na osobnym branchu i wystaw PR", "wykonaj to zadanie i otwórz PR", "zrób to i wystaw do review". NOT for only opening a PR for finished work (create-pull-request), only committing (create-commit), or only starting a branch (create-branch).
argument-hint: "[--no-plan] <task to carry out>"
---

# Ship Task

A task is not finished when the files change. It is finished when the change sits on its own branch,
verified, committed and up for review. This skill runs that whole path for the task in its argument.
It owns the order of the steps and what happens when one fails. Naming, commit messages and the PR
format stay with `create-branch`, `create-commit` and `create-pull-request`.

Talk to the user in their language. Everything written to Git follows
[`../../references/conventions.md`](../../references/conventions.md): English, no AI attribution.

## Progress list

**Your first tool call in this skill creates the task list, before any command below.** The run
pauses for the plan, the PR draft and sometimes a question, and the user needs to see where it stands.
Keep it current to the last phase. A one-line announcement in chat does not replace it.

Use the task-list tool the session has: `mcp__ccd_turn__update_plan` in the Claude desktop app,
otherwise `TaskCreate` and `TaskUpdate`, or `TodoWrite`. Load it with `ToolSearch` first if it is only
listed as deferred. If the session has none of them, print the items as a Markdown checklist and
reprint it each time a phase finishes.

Create it with these items, in the user's language:

```text
Preflight
Plan the change
Create the branch
Do the work
Verify
Commit
Open the pull request
Report
```

- **One item in progress at a time.** Finish it when its phase ends, and start the next in the same update.
- **After the plan,** replace `Do the work`, `Verify` and `Commit` with one item per unit when there
  is more than one.
- **While waiting for the user,** say so in the item: `Plan the change: waiting for your approval`.
- **Show the outcome when it isn't a plain success:** `Verify: failed, stopped`, `Commit: unit 2 rolled
  back`. A finished item must not read as if the phase succeeded.
- **A phase that won't run** stays on the list with the reason: `Plan the change: skipped, --no-plan`,
  `Open the pull request: skipped, no GitHub access`.
- **A caller that keeps its own list** (such as `update-deps`) keeps it; this skill adds no second one
  and updates the caller's items instead. Skills invoked along the way add no list either.

## Two ways in

**A user runs it** with a task: `/ship-task fix the broken links in the docs`. The defaults below
apply, and the run always plans first. The only way to skip the plan is `--no-plan` in the argument;
never decide on your own that a task is too small to plan.

**Another skill runs it** to hand over this flow while keeping its own work steps. Skills run inline,
so the caller's instructions stay in context and its steps run inside the phases here. The caller does
its read-only research first, then invokes this skill with these fields in the argument:

| Field              | Means                                                     | Default                     |
| ------------------ | --------------------------------------------------------- | --------------------------- |
| `task`             | What the work is; also the hint for the branch name       | the argument                |
| `plan`             | `ask` runs phase 2; `skip` goes straight to the branch    | `skip`                      |
| `work`             | Which of the caller's steps do the work and verify it     | do the task directly        |
| `units`            | How the work splits into commits                          | one `create-commit` call    |
| `on-failure`       | `stop`, or `rollback-and-continue` with the next unit     | `stop`                      |
| `resume-branch`    | A branch an interrupted run left; stay on it              | none, create a branch       |
| `pr-hint`          | Emphasis for the PR summary                               | none                        |
| `pr-extra-section` | A section to append to the PR draft                       | none                        |

`plan` defaults to `skip` because a caller has done its research already and owns its own approvals.
A field known only after the work, such as a PR hint with final counts, may name the caller's step
that supplies it. Commits the caller writes itself count as commits of this run, for example one
whose message format is the caller's contract.

## Phases

### 1. Preflight

- **Task.** Take it from the argument. With no argument, take it from the session if the session
  makes it unambiguous. Otherwise ask once, before anything changes. If a read-only look shows there
  is nothing to do, say so and stop: no branch, no commit, no PR.
- **Session name.** Rename the session after the task, so it can be found later. The title is the
  ticket id when the task has one (`T25`, `PROJ-123`, `#45`, from the argument or the session), then
  the task in two to five words, in the user's language: `T25 ship-task plan phase`. In the Claude
  desktop app call `mcp__ccd_session_mgmt__set_session_title` with `session_id: "self"` (load it with
  `ToolSearch` if it is only listed as deferred). Without that tool, as in the CLI, give the user the
  command in one line: `/rename <title>`. A declined rename does not stop the run.
- **Repository.** `git rev-parse --git-dir` must succeed. If not, say so and stop.
- **Starting point.** Record the current branch and every file already dirty:

  ```bash
  git branch --show-current
  git status --porcelain
  ```

- **GitHub.** Run `gh auth status` and `gh repo view --json nameWithOwner`; the second fails when
  `origin` is not a GitHub repository you can reach. A failure does not block the work; it ends the run
  before the PR and before any push. Say so now, not at the end.

### 2. Plan

Skipped with `--no-plan` from a user, or `plan: skip` from a caller. Otherwise nothing is branched or
edited until the user approves a plan. This phase comes before the branch because plan mode allows no
writes, and creating a branch is one.

Enter plan mode with `EnterPlanMode`, unless the session is already in it. Then, reading only:

1. **Research.** Read the code and docs the task touches: the files to change, what calls them, the
   project's conventions and the checks phase 5 will run (`CLAUDE.md`, the project's scripts). Look for
   existing code to reuse before proposing new code.
2. **Analyse.** Weigh the realistic ways to do it and pick one. When the task names an approach and a
   better one exists, propose it next to the requested one.
3. **Ask.** Put every open decision to the user with `AskUserQuestion` before the plan is shown: your
   recommendation first, marked "(Recommended)", then the alternatives with what each costs. Record
   each answer in the plan.
4. **Plan.** Write it to the plan file in the user's language, short, with no filler: the approach,
   the files to change, the commit units, the checks, the risks and the decisions taken. Use a table,
   a flow or a diagram wherever it replaces a paragraph. Show it with `ExitPlanMode`.

What comes back:

- **Approved** → the plan drives phase 4, gives the `units` for phase 6 and the `pr-hint` for phase 7.
- **Edited** → use the user's version.
- **Rejected** → ask what to change, revise, and show it again. A second rejection ends the run: go
  straight to phase 8. No branch exists, so phase 7's empty-branch cleanup does not apply.
- **Nothing to change** found while researching → stop as in phase 1: no branch, no commit, no PR,
  and say why.

Without the plan-mode tools, print the plan and ask with `AskUserQuestion`: approve / change / reject.

### 3. Branch

Invoke `git-workflow:create-branch` with the task as the hint. Note which of these happened, because
the no-changes exit depends on it: **created**, **renamed**, or **stayed** (`resume-branch` only, with
no call to `create-branch`). On a collision `create-branch` stops, and so does this skill.

Confirm you are on the branch before the first edit, and record `git rev-parse HEAD` as the point
this run started from.

### 4. Work

Do the task as the approved plan says, or run the caller's `work` steps, following the project's
`CLAUDE.md` and existing conventions. Change only what the task needs. If the work turns out to need a
change the plan did not cover, stop and ask before making it.

A file that was dirty in phase 1 is not part of the task. If the task has to change one, stop and ask
how to separate it from the user's edits.

### 5. Verify

Run the checks that fit the change: those named in `CLAUDE.md`, the task or the plan, then the
project's own scripts for lint, type-check, build and tests. A documentation change does not need a
build. Note any check that does not exist; never imply it passed.

If a check fails, try to fix the cause. If it still fails, apply `on-failure`:

- **`stop`:** commits already made stay and no PR is opened. Report what failed and the error.
- **`rollback-and-continue`:** undo this unit the way the caller says, record it as failed, go on.

### 6. Commit

Invoke `git-workflow:create-commit` once per unit, with a hint that names the unit's files
(`only <files>`). Files dirty in phase 1 are never in that list. The skill writes the message; do not
dictate it.

Repeat phases 4 to 6 for each unit.

### 7. Pull request

**No changes.** If the work turned out to need nothing after the branch existed, this run has no
commits. Unless the branch was resumed, there is nothing to review:

- **Created:** go back and remove the empty branch. If `git switch` or `-d` refuses, leave the branch
  and say so. Never `-D`.

  ```bash
  git switch <starting-branch>
  git branch -d <new-branch>
  ```

- **Renamed:** the branch stays under its new name. Say so, because the old name is gone.

Then skip to phase 8.

**No GitHub access.** If phase 1 found GitHub out of reach, the branch and commits stay local. Say
what is missing (`gh auth login`, or a GitHub `origin`), then to re-run `/create-pull-request`.

**Otherwise** invoke `git-workflow:create-pull-request` with `pr-hint`, or the task and any risk worth
calling out. Add `pr-extra-section` to the draft after it is written and before it is approved. That
skill shows the draft for approval; if the user cancels, the branch and commits stay.

### 8. Report

Give the branch, each commit's hash and subject, and the PR URL with whether it was created or
updated. Name what is unverified, what failed or was rolled back, and any file left uncommitted. After
a rejected plan, say that nothing was created. For a caller, the PR URL is the last thing reported.

## Guardrails

- **Never branch or edit before an approved plan**, unless the user passed `--no-plan` or the caller
  passed `plan: skip`.
- **Never merge, close a PR, rebase or force-push**, whatever the task says. To go further, the user
  asks separately.
- **Never commit a file that was dirty before the run.**
- **Never open a PR after a `stop`.** Red work does not go up for review.
- **Never write branch names, commit messages or PR text here.** The three skills own them.
- **Never bypass PR approval.** It stays in `create-pull-request`, also when a caller runs this skill.

## Examples

**Example 1 — user task, one commit**
Input: `/ship-task popraw niedziałające linki w docs` on `main`
Action: the session is renamed `Popraw linki w docs`. The plan, in Polish, lists the broken links, the files and the link check, and the user
approves it. `create-branch` makes `docs/fix-broken-links` from `origin/main`. The links are fixed and
checked, `create-commit` commits them, and the PR draft is shown for approval.

**Example 2 — dirty tree**
Input: `/ship-task add a CONTRIBUTING guide` with `src/app.ts` already edited
Action: `src/app.ts` travels to the new branch but stays out of the commit. The report and the PR
warning both name it.

**Example 3 — nothing to change**
Input: `/ship-task remove the unused logo` when the repository has no such file
Action: a read-only look finds nothing to do, so no branch, no commit and no PR. The report says why.

**Example 4 — plan rejected twice**
Input: `/ship-task switch the API client to fetch`; the user rejects the plan, then the revision
Action: the run ends after the second rejection. No branch, no commit, no PR; the report says so.

**Example 5 — no plan**
Input: `/ship-task --no-plan bump the Node version in CI to 22`
Action: the plan item shows `skipped, --no-plan`, and the run starts at the branch.

**Example 6 — run by another skill**
Input from `update-deps`: `task: update dependencies; work: update-deps Steps 4 and 5; units: one per
group; on-failure: rollback-and-continue; pr-hint and pr-extra-section: update-deps Step 6`
Action: no `plan` field, so no plan phase. One branch, one commit per passing group, failed groups
rolled back and recorded, and one PR with the dependency report appended.
