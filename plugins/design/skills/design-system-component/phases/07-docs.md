# Phase 7 — Docs

**Exit:** `<component>.mdx` exists beside the stories, renders as the component's only docs page,
the user has reviewed it, and `07-docs.md` records what each section was built from. Stop if
`06-verify.md` has a red check: documenting a component that does not pass its checks documents a
bug.

**Input:** `00-context.md`, `01-source.md`, `04-stories.md`, the component's files.

Read [docs-template](../references/docs-template.md) now.

## Steps

1. **Collect** — the description and anatomy from `01-source.md`; the examples from `04-stories.md`
   in reading order; for **When to use it**, the situations the
   component fits and the design system's components to use instead (check they exist); the data attributes from the code
   (`grep data-` in the folder); the keyboard and ARIA facts from `01-source.md` § Accessibility,
   checked against the code and the phase-05 tests.
2. **Write** — `<component>.mdx` following the template: fixed section order, no links out of the
   page, everything a link would have explained written in the file; the API Reference is
   `<ArgTypes of={Part} />` per exported part, never a hand-written props table; add `"!autodocs"` to the stories meta's
   `tags`. Update mode: when an MDX page already exists, keep its hand-written prose that is still
   true and fill the missing sections.
3. **Check** — run the project's story build or dev index if `00-context.md` found one (e.g.
   `storybook build --test` or the project's `storybook:build`), or the story tests again: a wrong
   `of` reference or a broken import fails there. Then the project's format command on the `.mdx`
   if it covers MDX. In the built index (`storybook-static/index.json`) the component has exactly one
   docs entry, from the `.mdx`. Open the built page and read each ArgTypes table: a prop with an empty
   description or a missing default means its JSDoc is missing — add it in the component (phase 03's
   rule), not in the MDX, and rebuild. Note where the component lands in the sidebar: MDX files are often
   indexed before stories, so without an alphabetical sort it can jump ahead of its neighbours —
   report it, do not change the project's Storybook config unasked.
4. **Review** — the last text of the turn is the page's file path and its outline (section headings
   and the examples under them), then one line: `Reply: accept, or what to change.` End the turn
   and wait; do not open `AskUserQuestion` for this, since its dialog can hide the outline. Apply
   what they ask, re-run step 3, show the outline again. The run ends when they accept it.

## The artifact — `07-docs.md`

```markdown
# Docs — <component>

- File: <path>/<component>.mdx; autodocs disabled on the meta: yes
- Check: <command> → exit 0

| Section | Built from |
| --- | --- |
| Examples | 04-stories.md (6 stories) |
| Keyboard Interactions | 01-source.md + tests in 05-tests.md |

- Review: <user's changes, or "accepted as written">
```

## Report

After `07-docs.md`, end the run with a short report to the user: the files created or changed (from
`03-files.md` plus the stories, tests and MDX), dependencies installed, breaking changes approved,
checks that were unchecked or pre-existing failures, and gaps from `01-source.md` still open.
