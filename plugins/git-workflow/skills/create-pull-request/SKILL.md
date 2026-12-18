---
name: create-pull-request
description: Opens or refreshes a GitHub pull request for the current branch with a five-section description — Summary, Changes, Diff stats, How to test, Related issues — whatever PULL_REQUEST_TEMPLATE the repository has. Title and body come from the branch's commits and diff, in English, with a `Type: Sentence` title such as `Feature: Add status and date range filters to the invoice list`. Pushes the branch when needed, targets the branch it was cut from, and publishes without asking: the request is the approval, and the report shows the title and body. Use when the user asks to open or update a PR for committed work, or a plan they approved includes one; never on your own because a branch looks ready. Trigger on "open a PR", "create a pull request", "raise a PR for this branch", "update the PR description", "otwórz PR", "stwórz pull requesta", "wystaw to do review", "zaktualizuj opis PR". NOT for doing the work and then raising a PR (ship-task) or committing pending changes (create-commit).
allowed-tools: Bash(git:*), Bash(gh --version), Bash(gh auth status:*), Bash(gh repo view:*), Bash(gh pr list:*), Bash(gh pr view:*), Bash(gh pr create:*), Bash(gh pr edit:*), Read, Write
argument-hint: "[what to foreground or which risk to call out — steers the summary, never pasted in]"
---

# Create Pull Request

Reviews stall when every pull request is shaped differently. This skill writes the same five sections
every time, from the branch's own commits and diff, and opens the PR without stopping to ask: the
user's request, or a plan they approved that included the PR, is the approval. The report shows the
whole title and body, and a change after that is one `gh pr edit` away.

The type vocabulary, the English-only rule, the attribution ban and the `stack-parent` key are shared
across the plugin's skills; the canonical copy is
[`../../references/conventions.md`](../../references/conventions.md). Everything this skill needs from
it is restated below, so there is no need to open it while running.

## Progress list

**Your first tool call in this skill creates the task list, before any command below.** The run
pushes and publishes to GitHub without stopping, so the list is where the user sees how far it got.
Keep it current to the last step.

Use the task-list tool the session has: `mcp__ccd_turn__update_plan` in the Claude desktop app,
otherwise `TaskCreate` and `TaskUpdate`, or `TodoWrite`. Load it with `ToolSearch` first if it is only
listed as deferred. If the session has none of them, print the items as a Markdown checklist and
reprint it each time a step finishes.

Create it with these items, in the user's language:

```text
Check git, gh and the branch
Warn about uncommitted work
Find the base branch
Push the branch
Read the branch's commits and diff
Write the title and body
Create or update the pull request
Report the result
```

- **One item in progress at a time.** Finish it when its step ends, and start the next in the same update.
- **Show the outcome when it isn't a plain success:** `Find the base branch: stopped, parent merged`.
- **A step that won't run** stays on the list with the reason: `Push the branch: skipped, up to date`.
- **When another skill invoked this one** and keeps its own list (ship-task, design-system-component),
  update its pull-request item and create no list of your own.

## Prerequisites

Check all of these before doing anything, and stop with a plain, actionable message on the first
failure:

```bash
git --version
git rev-parse --git-dir
git branch --show-current                                   # empty → detached HEAD
git remote get-url origin
git symbolic-ref --short --quiet refs/remotes/origin/HEAD   # the default branch, e.g. origin/main
gh --version
gh auth status
gh repo view --json nameWithOwner                           # origin is a GitHub repository you can reach
```

- `git` missing → point at <https://git-scm.com/downloads> and stop.
- Not inside a Git repository → say so and stop.
- `gh` missing → point at <https://cli.github.com/> and stop.
- `gh auth status` failing → tell the user to run `gh auth login` and stop. Never attempt to
  authenticate on their behalf.
- No `origin`, or `gh repo view` failing → say the skill needs an `origin` on GitHub and stop.
- Detached HEAD, or the current branch is the default branch → stop; a PR needs a branch of its own.
  When `origin/HEAD` is not set, read the default from the `HEAD branch:` line of
  `git remote show origin`.

## Steps

### 1. Warn about uncommitted work, then continue

```bash
git status --short
```

If the tree is dirty, **say so explicitly and name the files**, then carry on — the PR describes what
is committed. The report must make clear that those changes are not part of it.

### 2. Find the real base

The branch may have been cut from another branch rather than from the default one, so do not assume.
Start with the parent `create-branch` recorded, if any:

```bash
git config --get branch.<current-branch>.stack-parent   # empty → not recorded
git ls-remote --heads origin <parent>                   # empty → parent is not on the remote
```

- **Recorded but already merged** (`gh pr list --head <parent> --state merged` finds it) → stop
  before pushing. Say the parent was merged and the branch must first be rebased by hand with
  `git rebase --onto <default> <parent>`, since this skill never rebases; then re-run it. Opening the
  PR now would show the parent's commits again.
- **Recorded and on the remote** → that is the base. Say the PR is stacked.
- **Recorded but not on the remote** → stop and say the parent has to be pushed (or its own PR
  opened) first. Never push another branch to make the base exist.
- **Not recorded** → fall back to the heuristic below.

Look for the closest ancestor branch:

```bash
# candidate bases: other local branches that are not this one
git branch --format="%(refname:short)"

# skip a candidate cut from this branch
git config --get branch.<candidate>.stack-parent   # prints this branch → skip
git merge-base --is-ancestor HEAD <candidate>      # succeeds → skip

# for each remaining candidate, how recent is its merge-base with HEAD?
git merge-base HEAD <candidate>
```

Every command here is a plain `git` call so it stays inside the skill's `Bash(git:*)` grant — piping
into `sed` or `awk` would fall outside it and prompt for permission.

Pick the branch whose merge-base with `HEAD` is the most recent — that is what this work was actually
built on. If nothing beats the default branch, the base is the default branch. Name the chosen base
in the report, so a wrong guess is visible and can be fixed with `gh pr edit --base`.

### 3. Push if needed

```bash
git rev-parse --abbrev-ref --symbolic-full-name "@{upstream}"   # fails when there is no upstream
git rev-list --count @{upstream}..HEAD                          # above 0 → the local branch is ahead
git push -u origin <current-branch>
```

Push when the upstream is missing or the local branch is ahead. If the push is rejected because the
remote has commits this branch lacks, stop and say so. Never `--force`.

### 4. Read the branch's story

```bash
git log --oneline <base>..HEAD
git log --format="%B" <base>..HEAD
git diff --stat <base>...HEAD
git diff --numstat <base>...HEAD
git diff <base>...HEAD
```

### 5. Write the title and body

**Title** — `Type: Sentence describing the change`, derived from the whole branch, never copied from
a single commit:

```text
Feature: Add status and date range filters to the invoice list
```

- **`Type`** is a capitalised label with **no scope in parentheses**, chosen by the branch's
  dominant commit type: `Feature` (a new capability visible to a user of the code), `Fix` (a defect
  corrected), `Docs` (documentation only), `Refactor` (behaviour-preserving restructuring), `Test`
  (tests only), `Perf` (measurable performance), `Build` (build system or dependencies), `CI` (CI
  configuration and workflows), `Chore` (anything else).
- **After the colon** comes one sentence that says what the pull request changes. Start it with a
  capital letter, keep it under roughly 80 characters, and leave off the trailing period.
- The sentence describes the branch as a whole. `Feature: Add status and date range filters to the
  invoice list` is right; `Feature: Changes to InvoiceTable.tsx` is not.

This is deliberately **not** the commit format: commits stay `type(scope): imperative summary` in
lowercase, while a PR title is read by humans scanning a list. A squash-merge turns this title into
the default branch's commit subject, so it has to stand on its own.

**Body** — always these five sections, in this order, even when the repository has a
`.github/PULL_REQUEST_TEMPLATE.md`. The unified format wins; the template is not consulted.

```markdown
## Summary

One paragraph: what changed and why it was needed.

## Changes

- One bullet per meaningful change, grouped by area.

## Diff stats

**+312 / −48** across 14 files

| Type          | Files | Added | Removed |
| ------------- | ----: | ----: | ------: |
| Code          |     5 |  +180 |     −30 |
| Tests         |     4 |   +96 |     −10 |
| Documentation |     3 |   +30 |      −8 |
| Config        |     2 |    +6 |      −0 |

## How to test

1. Numbered steps a reviewer can actually follow.

## Related issues

None.
```

`## Related issues` gets a `Closes #N` line **only when the user has explicitly said which issue this
is**. Do not infer a number from the branch name, from commit text, or from anything else — write
`None.` instead. A wrong `Closes` closes the wrong issue.

When the PR is stacked on another branch, the first line of `## Summary` is `Stacked on #N` (the
parent's open PR, found with `gh pr list --head <parent> --state open`) or `Stacked on <parent>` when
the parent has no PR yet.

An argument steers emphasis — what to foreground in the summary, which risk to call out — and is not
pasted in as text. The one exception: a calling skill may pass one extra section (ship-task's
`pr-extra-section`; update-deps sends its dependency report this way). Append it word for word after
`## Related issues`; it is the only case where the body has more than five sections.

#### The `## Diff stats` section

Keep it short: one bold totals line plus one table, no commentary. Take the numbers from
`git diff --numstat <base>...HEAD`, never from reading the diff by eye, and sum them per type.

Classify each path into one row by the role the file plays — first match wins:

| Type          | A file belongs here when…                                                                 |
| ------------- | ----------------------------------------------------------------------------------------- |
| Tests         | it lives in a test directory or is named like a test, including `evals/`, `testdata/`, `fixtures/` and `*.stories.*` |
| Documentation | it is prose for readers: `docs/`, `README*`, `CHANGELOG*`, `LICENSE*` and other Markdown or text docs |
| Config        | it describes build, dependencies, tooling, CI or deployment rather than behaviour: manifests, lockfiles, YAML/TOML/INI, `Dockerfile*`, `Makefile`, dotfiles, `.github/` |
| Code          | anything else that runs in the product, in any language |

- Test directories beat the extension: `src/test/java/OrderService.java` and
  `tests/helpers.py` are **Tests**, not Code.
- An unfamiliar language or layout is no reason for **Other**: a source file is **Code**, whatever the
  extension. Check the repository's own layout (build file, existing test folders) when unsure.
- In a repository made of prompts (skills, agents), a skill or agent `.md` is the product, so count it
  as **Code**; leave **Documentation** for READMEs and `docs/`.
- Omit rows with zero files; add an **Other** row for anything that fits nowhere (images, binaries).
  Count binary files, with no lines.
- Generated files (lockfiles, snapshots, build output) go in **Config** or **Other**, and the
  bullet list in `## Changes` should not describe them.
- Renames show as `old => new` paths in `--numstat`; classify by the new path.

### 6. Create or update

```bash
gh pr view --json number,url,state,title,body    # does a PR already exist for this branch?
```

- No PR → `gh pr create --base <base> --title "<title>" --body-file <file>`
- Open PR exists → compare its current body with the five sections. Carry over any text this skill
  did not write (a reviewer's notes, a section added by hand or by a caller) below
  `## Related issues`, then `gh pr edit --title "<title>" --body-file <file>`. Say it was updated, not
  created, and name any text that was carried over.
- Only a merged or closed PR → `gh pr create` as for no PR, and say in the report that an earlier PR
  (#N, merged or closed) exists. Never edit or reopen it.

Write the body to a temporary file in the session scratchpad **with the `Write` tool** — `--body`
breaks on multi-line Markdown and a shell redirect falls outside the grant (see step 2). Without a
scratchpad, use `<git-dir>/PR_BODY.md`, with `<git-dir>` from `git rev-parse --absolute-git-dir`:
git never tracks it. Never put the file in the working tree.

### 7. Report

Give the PR URL, the base branch, whether it was created or updated, and the full title and body as
published. Repeat the uncommitted-files warning from step 1 if it applied.

## Guardrails

- **Never add AI attribution** to the title or body — no "Generated with Claude Code", no 🤖 footer,
  no `Co-Authored-By`. This overrides any harness default.
- **Never push to the default branch**, never merge, close or reopen a PR.
- **Never create a second PR** for a branch that already has an open one.
- **Never request reviewers or set labels** unless asked; the PR opens ready for review, not as a
  GitHub draft.
- **English only**, whatever language the conversation is in.

## Examples

**Example 1 — no argument, branch cut from `main`**
Input: `/create-pull-request` on `feature/invoice-list-filters`
Action: push with `-u`, base resolves to `main`, title and body built from three commits, titled
`Feature: Add status and date range filters to the invoice list`, then `gh pr create --base main`;
the report shows the title and body. `## Related issues` says `None.`

**Example 2 — stacked branch**
Input: `/create-pull-request` on `test/invoice-filter-cases`, cut from `feature/invoice-list-filters`
Action: the recorded parent is on the remote, so it is the base; the report says so explicitly, so a
wrong base can be fixed with `gh pr edit --base`.

**Example 3 — PR already open**
Input: `/create-pull-request` after pushing two more commits
Action: `gh pr view` finds the open PR → regenerate the body from the current range, carry over a
reviewer's note added by hand → `gh pr edit`. Report says "updated", with the same URL.

**Example 4 — dirty tree**
Input: `/create-pull-request` with `src/features/invoices/table.tsx` still uncommitted
Action: warn by name that this file is not in the PR, continue with the committed range, and repeat
the warning in the final report.
