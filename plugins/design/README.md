# design

Design system & styling — skills for building UI with the Szum-Tech design system, Tailwind CSS v4, and CVA-based component conventions.

## Contents

### Skills

| Skill                       | Invoke with                | Description                                                                                                             |
| --------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **szum-tech-design-system** | `/szum-tech-design-system` | Lookup and setup for `@szum-tech/design-system`: which component, its props and variants, tokens, typography, CSS setup — read from the `agent/` docs the installed package ships (5.4.0+), with fallback rules and an upgrade proposal for older versions |
| **tailwind-css-4**          | `/tailwind-css-4`          | Tailwind CSS v4 — CSS-first config, `@theme` directive, design system integration, responsive patterns                  |
| **design-system-component** | `/design-system-component` | Phased workflow: port a component from a shadcn-compatible registry (shadcn/ui, Dice UI, ReUI) or update an existing one, keeping the registry's code one to one — file split, stories, tests, the project's checks, MDX docs page. Stops once, for the plan in Plan Mode; then branch, commit and PR through `git-workflow`'s `create-branch`, `create-commit` and `create-pull-request` |
| **implement-design**        | `/implement-design`        | Builds a screen with `@szum-tech/design-system` from a spec or a design (Claude Design handoff, `/design-sync`'d project, share URL, mockup, screenshot, pasted JSX): similar screens, a pattern from `agent/patterns/`, component docs, loading/empty/error states, `npm run ds:check`, and a report of the components used and the gaps. A missing component stops it; it never writes a substitute |
| **review-ui**               | `/review-ui`               | Read-only review of a `@szum-tech/design-system` screen for what lint cannot catch: one primary `Button` per view, loading/empty/error states, typography hierarchy, fit with the pattern, labels, dialog titles and focus |

### Hooks

| Event | Matcher | What it does |
| --- | --- | --- |
| `PostToolUse` | `Write\|Edit\|MultiEdit` | `scripts/check-ui.sh`: on a `.tsx` file, in a project with `node_modules/.bin/szum-ds` (design system 5.4.0+), runs `npx szum-ds check <file> --format json`. Errors go back to Claude to fix (exit 2); warnings come back as context. Silent everywhere else |

## Installation

### Copy skills

```bash
cp -r plugins/design/skills/szum-tech-design-system your-project/.claude/skills/
cp -r plugins/design/skills/tailwind-css-4          your-project/.claude/skills/
cp -r plugins/design/skills/design-system-component your-project/.claude/skills/
cp -r plugins/design/skills/implement-design        your-project/.claude/skills/
cp -r plugins/design/skills/review-ui               your-project/.claude/skills/
```

Copying skills does not install the hook. Install the plugin for it — in a consumer of the design system,
`npx szum-ds init` enables it in `.claude/settings.json`:

```bash
claude plugin install design@szum-tech --scope project
```

Or copy everything at once:

```bash
cp -r plugins/design/skills/* your-project/.claude/skills/
```

### Verify

```bash
ls your-project/.claude/skills/szum-tech-design-system/SKILL.md
```

## Usage

**Skills** — invoke any skill directly:

> `/implement-design <screen or design>` — builds a screen from the design system's components
> `/review-ui [file]` — reviews a finished screen
> `/szum-tech-design-system` — answers which component or token to use, from the installed package's docs
> `/tailwind-css-4` — opens the Tailwind v4 reference
> `/design-system-component add <docs-url>` — ports a registry component into the design system with stories, tests and docs
> `/design-system-component update <component> [<reference-url>]` — brings an existing component up to the conventions

## Evals

`evals/routing-*` check that each skill fires on a natural request. `evals/quality/` and `evals/quality-no-lint/`
build eight screens in a fixture app and grade them; see [evals/QUALITY.md](evals/QUALITY.md).

## Tech Stack Compatibility

| Technology   | Minimum Version |
| ------------ | --------------- |
| React        | 19+             |
| TypeScript   | 5.7+            |
| Tailwind CSS | 4.0+            |
| @szum-tech/design-system | 5.4.0+ for the `agent/` docs and `szum-ds check` |
| CVA          | 0.7+            |

## Troubleshooting

| Problem                          | Solution                                                                                     |
| -------------------------------- | -------------------------------------------------------------------------------------------- |
| Tailwind v4 classes not working  | Verify `@import "tailwindcss"` in your CSS and that `@source` includes your component paths   |
| Design tokens missing            | Ensure `@szum-tech/design-system` is installed and its theme CSS is imported in your root CSS |
| Skills fall back to general rules | The installed `@szum-tech/design-system` has no `agent/` folder (older than 5.4.0): upgrade it and run `npx szum-ds init` |
| The hook never reports anything  | It runs only on `.tsx` files and only when `node_modules/.bin/szum-ds` exists; check `npx szum-ds check <file>` by hand |
| Component scaffold paths differ  | `design-system-component` follows your project's CLAUDE.md and existing components; it lists every difference in its phase-0 context |
| No branch or PR after the plan   | `design-system-component` creates the branch, commit and PR with the `git-workflow` plugin's skills; install it, or the run commits on a branch and leaves the PR to you |

## Related Plugins

- [**react**](../react/) — React 19 Compiler, Storybook tests, accessibility audits
- [**frontend-team**](../frontend-team/) — `frontend-developer` agent, which loads these skills when a project uses Tailwind or the design system
- [**nextjs**](../nextjs/) — App Router, Server Actions, error handling
