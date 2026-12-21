---
name: review-ui
description: "UI review of a screen built with @szum-tech/design-system (React 19 + Tailwind CSS 4) for what a linter cannot catch: one primary Button per view, loading, empty and error states, typography hierarchy, fit with the pattern from the package's agent docs, and accessibility (labels, dialog titles, focus). Read-only: returns findings with the fix for each. Use when a screen, page or component in a project that depends on @szum-tech/design-system is finished or changed and needs a check: 'review this screen', 'check the UI of the settings page', 'is this view consistent with our design system', 'przejrzyj ten widok', 'sprawdź UI'. NOT for building the screen (implement-design), lint-level rules (npm run ds:check) or a full WCAG audit (accessibility-audit)."
allowed-tools: Read, Glob, Grep, Bash(npm run ds:check*), Bash(npx szum-ds check*), Bash(git diff*), Bash(git status*)
argument-hint: "[file, folder or route; default: UI files changed on this branch]"
---

# review-ui

Review screens built with `@szum-tech/design-system` for what `szum-ds check` cannot see. Do not edit files: report.

## Scope

1. Files: the argument, or the `.tsx` files changed on this branch (`git diff --name-only main...HEAD` plus
   `git status --short`). For each screen, also read the components it renders from the project.
2. Docs: `node_modules/@szum-tech/design-system/agent/` (walk up in a monorepo). Read `foundations.md`, the pattern
   in `patterns/` the screen should follow, and `components/<name>.md` for each design-system component it uses.
   No `agent/` (package older than 5.4.0): judge by the checklist alone and say so.
3. Run `npm run ds:check` when the script exists. Its findings go in the report as one line ("ds:check: N errors"),
   not repeated one by one.

## Checklist

**Actions**

- One primary `Button` (default variant) per view or dialog. Other actions are `outline`, `secondary`, `ghost` or
  `link`.
- Destructive actions use the `error` variant and an `AlertDialog` that names what will be lost.
- A pending action shows `loading` or `disabled` on its button.

**States**

- Data views have a loading state shaped like the content (`Skeleton`), not only a page spinner.
- An empty state (`Empty`) with a title, one sentence and the next action; a separate one for "no results after
  filtering" when the view filters.
- An error state (`Alert`) that says what failed and offers a retry.
- Forms show field errors next to the field (`FieldError`) and a form-level error for a failed request.

**Typography and layout**

- One `h1` per page (`text-heading-h1`); heading levels go down one step at a time; section titles use
  `text-heading-h2`/`h3`.
- Body and secondary text use `text-body-*`, `text-mute`, `text-small`; no hand-made sizes or weights.
- Spacing follows `foundations.md` (gap rhythm, `container`); no margin chains between siblings.

**Pattern**

- The screen follows the structure of its `patterns/` file (header row with title and primary action, toolbar,
  content, pagination, card grid…). A deliberate departure is fine when the screen needs it; name it.
- Each component is used for what its "When to use it" section says; flag cases from "Use something else when"
  (a `Dialog` where a `Sheet` or an `AlertDialog` fits, a `Select` for two options that belong in a `RadioGroup`).
- No local look-alike of a design-system component (a card, badge or button built from `div`s and classes).

**Accessibility**

- Every control has a label: `FieldLabel` with a matching `htmlFor`/`id`, or `aria-label` on icon-only buttons.
- Every `Dialog`, `Sheet` and `AlertDialog` has a title (visually hidden if needed) and a description or
  `aria-describedby={undefined}`.
- Focus: a dialog moves focus into itself and back to its trigger; nothing removes the focus ring; custom clickable
  elements are buttons or links, not `div onClick`.
- Images have `alt`; status is not shown by color alone.

## Report

```
## UI review — <scope>

Verdict: READY | CHANGES NEEDED
ds:check: <N errors, M warnings | not available>

| # | Severity | File:line | Finding | Fix |
|---|---|---|---|---|
| 1 | high | src/app/users/page.tsx:42 | Two default Buttons in the header | Make "Export" variant="outline" |

Gaps in the design system: <components or variants the screen needed and the system lacks, or "none">
```

Severity: **high** breaks a rule above or accessibility; **medium** departs from the pattern or the docs without a
reason; **low** is polish. Verdict is READY only with no high findings and no `ds:check` errors.
