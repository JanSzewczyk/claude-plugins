# Phase 2 — Plan

**Exit:** `02-plan.md` shown to the user, and `02-approved` or `02-cancelled` written. Nothing in the
project changes before `02-approved`: a wrong split, a silent API break or an unwanted dependency is
cheap to fix here and expensive after phase 03.

**Input:** `00-context.md`, `01-source.md`.

Read [component-rules](../references/component-rules.md) and
[source-adaptation](../references/source-adaptation.md) (§ Rewrites, § Dependencies) now.

## Write the plan

1. **Target files** — the folder tree, one line per file with what it holds (`tabs-list.tsx —
   TabsList + TabsListProps`). Follow the project's conventions from `00-context.md`.
2. **Rewrites** (add) — each rewrite applied to the source, grouped by kind (imports, Slot, colours,
   `forwardRef`, data attributes). Each **deviation** from the source behaviour with its reason.
3. **Fixes** (update) — each finding from `01-source.md` turned into a change, or marked "keep" with
   the reason (a convention the project chose).
4. **Public API** (update, and add when the component replaces or extends an existing one) — every
   added, renamed or removed export, prop, default or data attribute. Mark each removal or rename
   **BREAKING**.
5. **Story renames** (update) — `Default → <StateName>` and the like.
6. **Dependencies** — npm packages to install (with the command), theme tokens to add (light and
   dark), missing registry dependencies with the options: port it first, inline what is used, stop.
7. **Registration** — the barrel line and any build entry.

## Ask

Show the plan in the reply and ask with `AskUserQuestion`: approve, change (free text), or cancel.
Ask separately about each BREAKING item and each missing registry dependency — those are decisions,
not details of one approval.

- Approved → write `02-approved` with the date and the user's words, including any changes they
  asked for; update `02-plan.md` to match.
- Cancelled → write `02-cancelled` with the reason and stop the run with a short report.
- A requested change → revise the plan and ask again.

## The artifact — `02-plan.md`

```markdown
# Plan — <component> (<mode>)

## Files
<tree>

## Rewrites / fixes
- …

## Public API
- + <added>
- BREAKING − <removed or renamed> — <who uses it: file:line>

## Story renames
- Default → Horizontal

## Dependencies
- npm: <pkg@range> — `<install command>` | none
- tokens: <name> | none
- registry: <item> — <decision>

## Registration
- <barrel line>
```
