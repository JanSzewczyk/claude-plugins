# Phase 3 — Implement

**Exit:** every file in `02-plan.md` § Files exists (or is changed) as planned, the component is
registered, and `03-files.md` lists them. Stop if `02-approved` is missing.

**Input:** `00-context.md`, `01-source.md` (+ `01-registry.json`), `02-plan.md`, `02-approved`.

Read [file-templates](../references/file-templates.md) now, and
[source-adaptation](../references/source-adaptation.md) § Same code as the registry and § Rewrites when
the component has a registry source.

## Steps

1. **Dependencies** — install the approved npm packages with the project's package manager; add the
   approved theme tokens to the project's theme file for light and dark, and the planned definitions
   for missing classes to its stylesheet. Nothing else.
2. **Write the files** — from the registry code (add) or the existing files (update), apply the
   rewrites from source-adaptation § Rewrites and exactly the changes in the plan. Split by part as
   planned; copy each part's body from `01-registry.json`, comments included, instead of retyping it.
   In update mode a part that differs from the registry is replaced the same way. The templates give
   the file shape, not the logic; formatting is left to the project's fix command.
3. **Rename and move** (update) — when a file is split or renamed, update every import in the
   repository; the old path must not remain.
4. **Register** — add the barrel line (and a build entry when the build lists them by hand).
5. **Fix** — run the `fix` command from `00-context.md` if there is one, on the whole project or on
   the component folder if the command takes paths.
6. **Look before leaving** — open each written file once: no leftover `@/` registry imports, no raw
   colours, `data-slot` on every part, props types in the `.tsx` files, the description and `@summary`
   JSDoc on the main component, a JSDoc comment (and `@default`) on every public prop including the
   forwarded primitive props a consumer sets.

Do not write stories, tests or docs here; their phases decide what they show.

## The artifact — `03-files.md`

```markdown
# Files — <component>

| File | Status | Note |
| --- | --- | --- |
| src/components/slider/slider.tsx | created | root + SliderProps |
| src/components/index.tsx | changed | export * from "./slider" |

- Installed: <pkg@version> | none
- Fix command: <command> → <exit code>
- Deviations from the plan: <none | what and why>
```
