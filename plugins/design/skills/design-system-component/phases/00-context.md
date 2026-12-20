# Phase 0 — Context

**Exit:** `00-context.md` names the mode, the component, the target folder, the project's conventions
and the exact check commands phase 06 will run. Later phases read this file instead of searching
again.

**Input:** the skill's argument.

## Mode

- `add <url>` → add mode; the component name comes from the URL's last path segment, kebab-case.
- `add <name>` with no URL, or a request to build a new component → add mode **from a
  description**: the user's description is the source. A registry with a component of that name is
  offered in the plan as an alternative source, not asked about now.
- `update <component> [<url>]` → update mode; the component must exist (found below).
- A request in other words → infer the mode: fix, update or bring an existing component up to the
  conventions → update; add, port or build one → add (from the registry when one is named,
  otherwise from a description).
- Nothing names a component → ask with `AskUserQuestion`: which mode, which URL or component.

## Project scan

Look, do not assume. Record each answer with the file it came from.

1. **Components folder** — the directory holding component folders that each have an `index.tsx`
   and a `*.stories.tsx` (e.g. `src/components/`). Several candidates → pick the one holding most
   components and record the others; the plan lists the choice under § Needs your decision. In
   update mode, the component's folder in it.
2. **Project instructions** — CLAUDE.md, AGENTS.md, CONTRIBUTING.md. Note every convention that
   differs from [component-rules](../references/component-rules.md); the project's wins.
3. **Conventions from code** — open two or three existing components of different size and note:
   the `cn` import, the path alias (`tsconfig.json` `paths`), how Radix and `Slot` are imported,
   whether files carry `"use client"`, JSDoc on props, a description and `@summary` on the main
   component, `data-*` attributes used.
4. **Stories** — the preview import line, whether `title` is set and its form
   (`Components/Alert Dialog`), the tags vocabulary in use (`grep` meta `tags:`) and whether
   `autodocs` is global in `.storybook/preview.*`, the test style (`.test()` on stories or `play`).
5. **Barrel** — the components barrel the package exports (e.g. `src/components/index.tsx`) and the
   build entries (`tsup.config.ts`, `package.json` `exports`): globbed or listed by hand.
6. **Package manager** — from the lockfile.
7. **Dirty at start** — `git status --porcelain`: files already changed stay out of the run's
   commit.
8. **Check commands** — read `package.json` `scripts`, the project instructions and the CI workflow
   (`.github/workflows/*`). For each category pick the command the project itself runs:

   | Category | Typical script names |
   | --- | --- |
   | fix | `lint:fix`, `biome:fix`, `format:fix`, `eslint --fix` |
   | lint | `lint`, `biome:lint`, `eslint` |
   | format | `format:check`, `biome:format`, `prettier --check` |
   | type-check | `type-check`, `typecheck`, `tsc --noEmit` |
   | unused code | `knip`, `lint:unused` |
   | unit tests | `test:unit`, `test`, `vitest run` |
   | story tests | `test:storybook`, `test-storybook` |
   | build | `build` |
   | agent docs | `build:agent-docs`: builds docs for AI agents from the Storybook manifest and the MDX pages; note the command it needs first (e.g. `storybook:build`). Phase 07 runs it |

   Write the full command (`npm run type-check`), or `none` when the project has nothing for that
   category. Never invent a command the project does not have.

Then create the run directory with `mkdir -p` and write the artifact.

## The artifact — `00-context.md`

```markdown
# Context — <component> (<add | update>)

- Source / reference URL: <url | none>
- Components folder: <path>  (from <evidence>)
- Target folder: <path>/<component>/  (exists: yes/no)
- Barrel: <path>; build entries: <globbed | listed in <file>>
- Package manager: <npm | pnpm | yarn | bun>
- Dirty at start: <paths | none>

## Conventions
| Topic | Project | Evidence |
| --- | --- | --- |
| cn import | `import { cn } from "~/utils"` | src/components/button/button.tsx |
| …

## Differences from the skill's rules
- <rule> → project does <x> (<evidence>) — the run follows the project

## Check commands
| Category | Command |
| --- | --- |
| fix | npm run biome:fix |
| unused code | none |
| …
```
