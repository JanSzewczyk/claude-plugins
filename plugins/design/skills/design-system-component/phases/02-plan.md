# Phase 2 — Plan

**Exit:** the plan shown to the user in full (in Plan Mode when the session has it), and
`02-approved` or `02-cancelled` written. This is the run's only planned stop.
Nothing in the project changes before `02-approved`: a wrong split, a silent API break or an
unwanted dependency is cheap to fix here and expensive after phase 03.

**Input:** `00-context.md`, `01-source.md`.

Read [component-rules](../references/component-rules.md) and
[source-adaptation](../references/source-adaptation.md) (§ Rewrites, § Dependencies) now.

## Write the plan

The plan is what the user approves, so it holds only what they can say yes or no to. Leave out:

- in add mode, the rewrites from source-adaptation § Rewrites — they always apply;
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
   with the reason. Public API additions go here (`+ size prop`).
4. **Story renames** (update) — `Default → Horizontal`.
5. **Registration** — a barrel line or build entry the component does not have yet.

## Show and ask

The user approves the plan where they can read it in full, and changes it by giving feedback. Never
ask with `AskUserQuestion` alone: its dialog hides the text written before it.

1. **Enter Plan Mode** — unless the session is already in it, call `EnterPlanMode` (load it and
   `ExitPlanMode` with `ToolSearch` first if they are deferred). Do it without asking in chat; the
   tool asks for consent itself.
2. **Write** the plan into the plan file Plan Mode names, in the format below.
3. **Show** it with `ExitPlanMode`.
   - Approved → write `02-plan.md` with the plan file's final content (with any edits the user made)
     and `02-approved` with the date and the user's feedback, if any. Plan Mode has ended, so the run
     continues on its own: create the branch (SKILL.md § Branch, commit and pull request).
   - Rejected with feedback → apply it to the plan file and call `ExitPlanMode` again. Feedback that
     picks a registry as the source → run phase 01 § Add mode for it, rewrite `01-source.md` and the
     plan, then call `ExitPlanMode` again.
   - The user says to stop → write `02-cancelled` with the reason and stop the run with a short
     report.

**Without Plan Mode** (the tools are missing, as in a subagent, or the user declined
`EnterPlanMode`): the last text of the turn is the full content of `02-plan.md`, verbatim, followed
by one line: `Reply: approve, change <what>, or cancel.` End the turn and wait. Approved → write
`02-approved` with the date and any feedback, then continue on your own: create the branch (SKILL.md
§ Branch, commit and pull request); a change → revise and show it again in full; cancelled →
`02-cancelled`.

Plan Mode may refuse writes outside the plan file. If writing a run file is refused while in it,
write the file right after approval, before the branch is created.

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
