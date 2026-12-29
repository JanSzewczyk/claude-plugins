---
name: sync-rules
description: Deprecated, its rules are frozen and no longer updated. Pull canonical `.claude/rules/` files from the claude-plugins shared-rules source of truth into the current project. Does a shallow relevance check (package.json + CLAUDE.md, at most) then presents rules as an approval checklist (via AskUserQuestion) so the user picks exactly which ones to add or update — nothing is written without approval. Use when the user wants to add shared/company-wide Claude rules to a repo, update rules that changed upstream, or check whether a repo's rules have drifted from the canonical version. Trigger on "sync rules", "update shared rules", "pull the latest rules", "/sync-rules", "add company rules to this repo", "are our rules out of date".
allowed-tools: Bash, Read, Glob, AskUserQuestion
argument-hint: "[--force]"
---

# Sync rules

**Deprecated.** The rules here are no longer updated. Before anything else tell the user so, and that the
current rules are in the `*-rules` skills of the `typescript`, `react` and `nextjs` plugins. Continue only
if they still want the frozen files.

Solves the "same rules file copy-pasted into N repos, now I have to edit N places" problem.
Canonical rule files live in this skill's `rules/` folder (versioned in the `claude-plugins`
repo — the source of truth). This skill never syncs blindly: it decides which canonical rules
are *relevant* to the current project, then asks the user to approve the selection with a
checkbox-style question before writing anything.

Paths in this skill are relative to the skill's own directory (given to you when the skill is
invoked), **not** the target project. The bundled script finds the target project root itself
by walking up from the current working directory to the nearest `.git`.

## Steps

1. **Get the status of every canonical rule against this repo**, without writing anything:

   ```bash
   node "<skill-dir>/scripts/sync-rules.mjs" --list
   ```

   Running the script with no `--only`/`--all` flag is always report-only — it never writes.
   Each row is one candidate rule with a status: `add` (new), `update` (canonical changed,
   safe to pull), `up to date`, `conflict` (locally edited since last sync), or `stale`
   (removed from the source upstream).

2. **Drop `up to date` rows** — nothing to decide there. For every remaining row (`add`,
   `update`, `conflict`, `stale`), read the canonical file at `<skill-dir>/rules/<rel>` (skip
   this for `stale`, since the source file is gone) to understand what it governs and which
   `paths:` frontmatter it scopes to.

3. **Judge relevance against this repo — keep this shallow.** This is a cheap sanity check, not
   an audit: read at most two files, `package.json` (dependencies — Drizzle/Supabase/Next.js/etc.)
   and `CLAUDE.md` if present (stated stack/conventions), plus one `Glob` check each for `app/`
   and `features/` directories if their presence isn't already obvious from those two files. Do
   not grep the codebase, open source files, or read multiple config files looking for evidence —
   if `package.json` and `CLAUDE.md` don't settle it, mark the rule's relevance as unclear rather
   than digging further. Compare what you found against each rule's `paths:` scope and content,
   and form a one-line recommendation per rule: applies directly, applies partially, likely not
   relevant to this stack, or unclear.

4. **Ask the user to approve the selection** with `AskUserQuestion`, `multiSelect: true`. One
   option per candidate rule from step 2, its `description` stating: what it covers, its status
   (new / update / conflict), and your relevance judgment from step 3. `AskUserQuestion` caps
   options at 4 per question and 4 questions per call — if more than ~16 candidates need review,
   run multiple rounds sequentially rather than truncating the list. For `conflict` rows,
   make clear in the description that approving means overwriting a local edit.

5. **Sync only what was approved.** Collect the selected relative filenames and run:

   ```bash
   node "<skill-dir>/scripts/sync-rules.mjs" --only=<rel1>,<rel2>,...
   ```

   Add `--force` only for approved rows that were in `conflict` status — without it the
   script still refuses to overwrite local edits even if the filename is in `--only`.

6. **Report** what was written (and, for `stale` rows the user didn't ask to delete, remind
   them the file still exists locally with no upstream source). If `.claude/rules/` didn't
   exist before this run, mention it's new and should be committed to version control.

## Updating the canonical rules themselves

To change what gets distributed to every repo, edit the `.md` files under this skill's
`rules/` directory (see its own `README.md`) and commit to the `claude-plugins` repo. Nothing
pushes automatically — each consuming repo re-evaluates and re-approves the change next time it
runs `/sync-rules`.

## Examples

**Example 1**
Input: `/sync-rules` in a Next.js + Drizzle/Supabase repo that has never synced before.
Action: `--list` shows every canonical rule as `add`. Read each, then check `package.json`
(finds `next`, `drizzle-orm`, `@supabase/*`) and `CLAUDE.md` (confirms the stack) — no further
digging needed. Note that `db-patterns.md`, `nextjs-page-layout-patterns.md`,
`feature-architecture.md` and the other `nextjs-*.md` files match the stack directly, `react.md`
matches the `react` dependency, and `typescript.md` applies to any TypeScript repo. Present all
of them as a checklist recommending those that match; sync whatever the user leaves checked.
A stamped file (`generated by knowledge.mjs`) is fixed upstream through its notes, so a `conflict`
on one means a local edit that the next sync will not keep.

**Example 2**
Input: `/sync-rules` in a repo with no `next` dependency in `package.json` and no `CLAUDE.md`.
Action: still list `nextjs-page-layout-patterns.md` as a candidate (don't silently exclude it).
A quick `Glob` for `app/**/*.tsx` comes back empty, so flag in its description that this repo
doesn't appear to use the Next.js App Router, so the recommendation is to leave it unchecked —
don't go further (e.g. reading route files) just to be sure.

**Example 3**
Input: `/sync-rules` where `typescript.md` shows `conflict` because someone hand-edited it
locally.
Action: include it in the checklist with a note that it has local edits and selecting it will
discard them; if approved, sync that file with `--force`.
