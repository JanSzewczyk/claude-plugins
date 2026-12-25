# Phase 7 — Docs

**Exit:** `<component>.mdx` beside the stories is the component's only docs page, and `07-docs.md`
records what each section was built from. No review stop. Skip this phase if `06-verify.md` is not
green.

**Input:** `00-context.md`, `01-source.md`, `02-plan.md`, `03-files.md`, `04-stories.md`, `05-tests.md`
(or `05-tests.skipped`), `06-verify.md`, the component's files.

Read [docs-template](../references/docs-template.md) now.

## Steps

1. **Collect** — the description and anatomy from `01-source.md`; the examples from `04-stories.md`
   in reading order; for **When to use it**, the situations the
   component fits and the design system's components to use instead (check they exist); the data attributes from the code
   (`grep data-` in the folder); the keyboard and ARIA facts from `01-source.md` § Accessibility,
   checked against the code and the phase-05 tests.
2. **Write** — `<component>.mdx` following docs-template § Rules and § Template. Add no `autodocs`
   or `!autodocs` tag, and remove an `"autodocs"` tag the stories meta already has. Update mode: when an
   MDX page already exists, keep its hand-written prose that is still true and fill the missing sections.
3. **Check** — run the project's story build or dev index if `00-context.md` found one (e.g.
   `storybook build --test` or the project's `storybook:build`), or the story tests again: a wrong
   `of` reference or a broken import fails there. Then the project's format command on the `.mdx`
   if it covers MDX. In the built index (`storybook-static/index.json`) the component has exactly one
   docs entry, from the `.mdx`. Check each exported part's props in the source (or, with a browser tool such
   as `playwright-cli`, the built page's ArgTypes tables): a prop with no description or a missing
   default means its JSDoc is missing — add it in the component (phase 03's rule), not in the MDX, and
   rebuild. In the built components manifest (`storybook-static/manifests/components.json`, when the
   project's Storybook writes one) the component has a description and a summary; a missing one is
   fixed in the component's JSDoc, not in the MDX. When `00-context.md` names an agent-docs command,
   run it after the story build: the component must not be listed as lacking a summary, and none of
   its stories as a left-out example (such a story breaks the design rules the agent docs teach: fix
   the story). When this step changed a component or story file, run the lint, type-check and
   story-test commands from `00-context.md` again and add their rows to `06-verify.md`; a red one
   stops the run before the commit. Note where the component lands in the sidebar: MDX files are often
   indexed before stories, so without an alphabetical sort it can jump ahead of its neighbours —
   report it, do not change the project's Storybook config unasked.
4. **Outline** — record the page's section headings and the examples under them in `07-docs.md`.

## The artifact — `07-docs.md`

```markdown
# Docs — <component>

- File: <path>/<component>.mdx
- Check: <command> → exit 0
- Summary in the manifest: yes; agent docs: <command> → exit 0, examples left out: none | not in the project

| Section | Built from |
| --- | --- |
| Examples | 04-stories.md (6 stories) |
| Keyboard Interactions | 01-source.md + tests in 05-tests.md |

- Outline: <section → examples>
```

## Next

`07-docs.md` written → commit, pull request, report (SKILL.md § Branch, commit, pull request and
§ Report). Do not end the turn before the report.
