# Phase 2 — Plan

**Exit:** `02-plan.md` shown to the user in full, and `02-approved` or `02-cancelled` written.
Nothing in the project changes before `02-approved`: a wrong split, a silent API break or an
unwanted dependency is cheap to fix here and expensive after phase 03.

**Input:** `00-context.md`, `01-source.md`.

Read [component-rules](../references/component-rules.md) and
[source-adaptation](../references/source-adaptation.md) (§ Rewrites, § Dependencies) now.

## Write the plan

The plan is what the user approves, so it holds only what they can say yes or no to. Leave out:

- in add mode, the routine rewrites from source-adaptation § Rewrites (imports, `cn`, Slot,
  `forwardRef`, `"use client"`, colours to tokens, `data-*` attributes, the split per part) — they
  always apply;
- empty sections — no "none" lines;
- reasons longer than one clause, explanations of conventions, the source's description.

Sections, in this order, each only when it has an item:

1. **Needs your decision** — every item that breaks or adds to the published package: a removed or
   renamed export, prop or default (**BREAKING**, with its uses as `file:line`), a new npm package
   (with the install command), a new theme token, a missing registry dependency (with the options:
   port it first, inline what is used, stop).
2. **Files** — the folder tree, one line per file: name and what it exports (`tabs-list.tsx —
   TabsList, TabsListProps`). Mark changed files in update mode `(changed)`.
3. **Changes** — add mode: each deviation from the source's behaviour, with its reason. Update mode:
   each finding from `01-source.md` turned into a change; a finding kept as it is gets one line
   with the reason. Public API additions go here (`+ size prop`).
4. **Story renames** (update) — `Default → Horizontal`.
5. **Registration** — a barrel line or build entry the component does not have yet.

## Show and ask

The user approves what they can see. A question dialog can cover the text above it, so the plan is
never only in an earlier part of the turn or only in the file.

1. **Show** — the last text of the turn is the full content of `02-plan.md`, verbatim, not a
   summary and not the file path. Below it, one line: `Reply: approve, change <what>, or cancel.`
   End the turn and wait for the reply. Do not open `AskUserQuestion` for this approval.
2. **Decisions** — each item in § Needs your decision also needs its own answer. Ask them in the
   same message, under the plan, as a numbered list: the item, its uses or cost, the options. Each
   item stands alone: whoever reads only that line knows what they decide.

Then:

- Approved → write `02-approved` with the date, the user's words and each decision; apply any
  change they asked for to `02-plan.md`.
- Cancelled → write `02-cancelled` with the reason and stop the run with a short report.
- A requested change → revise `02-plan.md` and show it again in full, as in step 1.

## The artifact — `02-plan.md`

Example (update mode); a section with no item is left out.

```markdown
# Plan — tabs (update)

## Needs your decision
1. BREAKING: prop `variant="line"` renamed to `variant="underline"` — used in src/app/settings.tsx:41
2. npm: `@radix-ui/react-use-controllable-state@^1.2.0` — `pnpm add @radix-ui/react-use-controllable-state`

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
