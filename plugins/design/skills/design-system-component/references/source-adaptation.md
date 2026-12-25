# Adapting a registry component

How code from a shadcn-compatible registry (shadcn/ui, Dice UI, ReUI and others built on the shadcn
registry format) becomes a component of this project, and how an existing one is brought back in line
with it. The rewrites below always apply and are not repeated in `02-plan.md`; anything beyond them is
listed there before phase 03 writes a file.

## Same code as the registry

The registry is the source of truth in both modes. Apart from § Rewrites and the project's own
conventions, the component's code is the registry's code: logic, hooks and their dependencies, how
state is held (controlled or uncontrolled), JSX structure, prop order around `...props`, class
strings, ARIA, keyboard handling, public prop names and defaults, and the comments.

- **Do not improve it.** A rewritten handler, an extra `useState` or a "cleaner" condition changes
  behaviour in cases the change did not consider. A suspected bug in the source stays as it is and
  goes to the report under Open points, with a proposed fix.
- **A deviation is a plan item** with its reason (a renamed prop, a removed feature), never a side
  effect. Phase 06 § Source match fails on one the plan does not list.
- **Splitting moves code, it does not edit it.** A value the source fixes before the spread
  (`size="icon-sm" {...props}`) stays there; its default is documented in JSDoc only.

## Diffing against the registry

Write each function and constant of `01-registry.json` and its counterpart in the project to two
folders in the run directory, format both with the project's formatter, and `diff` them: logic, state,
JSX, props and defaults, class strings, ARIA and comments. A class string that differs is compared as a
set of classes, since formatters reorder them. Reading both and judging them "equivalent" is not a diff.

## Getting the source

- **Registry JSON** is the source of code. The docs page shows an install command such as
  `npx shadcn@latest add <url-or-name>`; a full URL in it is the item's JSON. A bare name resolves
  through the registry's base (for shadcn/ui, `https://ui.shadcn.com/r/styles/<style>/<name>.json`;
  for other registries, the base their docs give). The item carries `files[].content`, `files[].path`,
  `dependencies` (npm), `registryDependencies` (other registry items) and sometimes `cssVars` / `css`.
- **The docs page** is the source of examples, the API reference, data attributes and keyboard
  interactions. Examples usually live in the registry too (`<name>-demo`, `<name>-<example>`), with
  the same JSON shape.
- **Primitive variant:** a docs page can offer the same component on several primitives (shadcn/ui
  shows Base UI by default, with Radix and React Aria tabs and pages such as
  `/docs/components/radix/<name>`). Read the variant built on the primitives the project already uses.
- **Fallback:** the component's source file in the library's GitHub repository, read raw. Example
  items are often not published under the component's style (404): read them from the repository's
  examples folder instead (for shadcn/ui, `apps/v4/examples/<primitive>/<name>-<example>.tsx`).

Save the raw JSON in the run directory.

## Rewrites

| In the registry code | In this project |
| --- | --- |
| `cn` from `@/lib/utils`, or from the bare registry alias `"cn"` | the project's `cn` (e.g. `~/utils`) |
| `@/components/ui/<x>` | the project's component (e.g. `~/components/<x>`); if it does not exist, it is a `registryDependency` — see below |
| `@/hooks/<x>` | the project's shared hook if one exists with the same behaviour, otherwise a private `<name>.hooks.tsx` |
| `@radix-ui/react-<x>` | whatever the project's components import (e.g. `{ <X> as <X>Primitive } from "radix-ui"`) |
| `Slot` / `Slottable` | the project's form (e.g. `Slot.Root` from `radix-ui`) |
| `"use client"` | removed when the project's build adds it; kept when its components keep it |
| `React.forwardRef` | a plain function with `ref` in props (React 19), when the project is on React 19 |
| `import React from "react"` / named hook imports | `import * as React from "react"` |
| raw colours (`#…`, `rgb(…)`, `oklch(…)`, `zinc-500`) | the closest semantic token; a missing token is reported in the plan, never invented |
| `cssVars` / `css` in the item | added to the project's theme file only after approval, light and dark |
| icon library (e.g. `lucide-react`) | the project's icon source; a new icon dependency needs approval |
| `<IconPlaceholder lucide="X" … />` (shadcn/ui) | the icon named for the project's library, with the same `className` |
| marker classes the registry's CLI replaces (`cn-*`, e.g. `cn-rtl-flip`) | what the CLI writes for them (`rtl:rotate-180`); look it up, see § Styles the project lacks |
| a radius, spacing or state selector the project's instructions forbid | the form they prescribe, nothing else in the class string changed |
| props typed with `HTMLAttributes` | `React.ComponentProps<…>` |
| one file with every part | split per `component-rules.md` |
| missing `data-slot` / `data-variant` / `data-state` | added |
| missing JSDoc on the main component or a public prop | added as `component-rules.md` requires; the source's own comments stay |

## Styles the project lacks

A class the project does not define produces no CSS and no error, so the component looks finished and
is not. Phase 01 finds these, researches each one and settles it; none is left as it is, dropped or
guessed.

1. **Find.** List every utility, variant (`data-open:`), animation, marker class and `var(--…)` in the
   source. Each must exist in the installed Tailwind version, the project's stylesheets (`@utility`,
   `@custom-variant`, `@theme`, `@keyframes`) or a CSS package they import. When unsure, compile: the
   class must appear in the project's built CSS. Seeing it used in another component proves nothing.
2. **Research** where the registry gets it, in this order, and note the URL:
   - `css`, `cssVars` and `registryDependencies` of the registry item and of the registry's base style;
   - the registry's shared stylesheet, in its repository or npm package (shadcn/ui: the `tailwind.css`
     of the `shadcn` package);
   - the transformers of its CLI and their tests, for classes rewritten at install time;
   - its docs and changelog, then the Tailwind docs for the installed version;
   - the live example's computed styles, when the code does not settle it.
3. **Resolve** with the first that fits:
   - the CLI rewrites it → write what the CLI writes;
   - the project has a definition with the same effect → use the project's name;
   - the registry defines it → copy the definition into the project's stylesheet unchanged;
   - it is a theme value, or needs a new package → § Needs your decision;
   - nothing found → § Needs your decision, with what was searched.
4. **Check who else uses it.** A definition added to a shared stylesheet also starts to work in every
   component that already carried the class: `grep` for it and name those components in the plan.

## Dependencies

- **npm `dependencies`**: compare with the project's `package.json`. A missing package is installed
  only after approval, with the project's package manager (read the lockfile).
- **`registryDependencies`**: each one is either a component the project already has (rewrite the
  import), or a missing one. A missing one is a decision for the user in phase 02: port it first
  with its own run, inline the little that is used, or stop.
