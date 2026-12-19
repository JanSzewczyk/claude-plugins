# Phase 2 — Plan

**Exit:** the plan approved by the user and `02-approved` written, or `02-cancelled`. Nothing in the
project changes before `02-approved`.

**Input:** `00-context.md`, `01-source.md`.

Read [component-rules](../references/component-rules.md) and
[source-adaptation](../references/source-adaptation.md) now.

## Write the plan

The plan is what the user approves, so it holds only what they can say yes or no to. Leave out:

- the rewrites from source-adaptation § Rewrites — they always apply;
- empty sections — no "none" lines;
- reasons longer than one clause, explanations of conventions, the source's description.

Sections, in this order, each only when it has an item:

1. **Needs your decision** — every item that breaks or adds to the published package: a removed or
   renamed export, prop or default (**BREAKING**, with its uses as `file:line`), a new npm package
   (with the install command), a new theme token, a missing registry dependency (options: port it
   first, inline what is used, stop), and every open question from phases 00–01 (a gap in the
   description, several candidate folders). Each item gives the options and marks one
   **recommended**: approving the plan approves that option.
2. **Files** — the folder tree, one line per file: name and what it exports (`tabs-list.tsx —
   TabsList, TabsListProps`). Mark changed files in update mode `(changed)`.
3. **Changes** — add mode: each deviation from the source's behaviour, with its reason. Update mode:
   each finding from `01-source.md` turned into a change; a finding kept as it is gets one line
   with the reason. A difference from the registry is aligned with it by default; keeping one is a
   deviation with a reason, and one the project's consumers rely on goes to § Needs your decision.
   Public API additions go here (`+ size prop`), and each definition added to a stylesheet for a
   missing class, with the other components it affects.
4. **Story renames** (update) — `Default → Horizontal`.
5. **Registration** — a barrel line or build entry the component does not have yet.

## Show and ask — the run's only stop

1. **Plan Mode** — not in it yet → `EnterPlanMode` (load it and `ExitPlanMode` with `ToolSearch` if
   deferred). Already in it → stay; the next steps still apply.
2. **Write** the plan into the plan file Plan Mode names, in the format below.
3. **`ExitPlanMode`** and wait for its answer. This ends the turn's work: no project file, branch or
   phase 03 step before the user approves.
   - Approved → write `02-plan.md` (the plan file's final content) and `02-approved` (date, feedback),
     then continue at once: branch (SKILL.md § Branch, commit, pull request), phase 03.
   - Feedback → revise the plan file, `ExitPlanMode` again. Feedback that picks a registry as the
     source → redo phase 01 § Add mode first.
   - Stop → `02-cancelled` with the reason, then SKILL.md § Report.

Never ask for approval with `AskUserQuestion`: its dialog hides the plan.

**Without Plan Mode** (no tools, a subagent, or `EnterPlanMode` declined): the full plan is the
turn's last message, followed by `Reply: approve, change <what>, or cancel.` End the turn. The user's
reply is handled as above.

Plan Mode may refuse writes outside the plan file; then write `02-plan.md` and `02-approved` right
after approval.

## The artifact — `02-plan.md`

Example (update mode); a section with no item is left out.

```markdown
# Plan — tabs (update)

## Needs your decision
1. BREAKING: prop `variant="line"` renamed to `variant="underline"` — used in src/app/settings.tsx:41
   — **rename and update the use (recommended)** / keep `line`
2. npm: `@radix-ui/react-use-controllable-state@^1.2.0` — **install with `pnpm add` (recommended)** /
   inline the hook

## Files
src/components/tabs/
├── index.tsx — barrel
├── tabs.tsx — Tabs, TabsProps (changed)
├── tabs-list.tsx — TabsList, TabsListProps (new, split from tabs.tsx)
└── tabs.stories.tsx (changed)

## Changes
- tabs.tsx:12 — raw `zinc-500` → `text-muted-foreground`
- + `size` prop: `sm | md`, default `md`
- keep `"use client"` — the project's components keep it

## Story renames
- Default → Horizontal
```
