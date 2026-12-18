# design

Design system & styling — skills for building UI with the Szum-Tech design system, Tailwind CSS v4, and CVA-based component conventions.

## Contents

### Skills

| Skill                       | Invoke with                | Description                                                                                                             |
| --------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **szum-tech-design-system** | `/szum-tech-design-system` | Complete reference for `@szum-tech/design-system` — color tokens, typography, all components, animations, icons         |
| **tailwind-css-4**          | `/tailwind-css-4`          | Tailwind CSS v4 — CSS-first config, `@theme` directive, design system integration, responsive patterns                  |
| **design-system-component** | `/design-system-component` | Phased workflow: port a component from a shadcn-compatible registry (shadcn/ui, Dice UI, ReUI) or update an existing one — file split, stories, tests, the project's checks, MDX docs page |
| **implement-design**        | `/implement-design`        | Inventory-first protocol for porting an external design (native Claude Design handoff, `/design-sync`'d project, share URL, mockup, screenshot, pasted JSX) onto DS components instead of reinventing them |

## Installation

### Copy skills

```bash
cp -r plugins/design/skills/szum-tech-design-system your-project/.claude/skills/
cp -r plugins/design/skills/tailwind-css-4          your-project/.claude/skills/
cp -r plugins/design/skills/design-system-component your-project/.claude/skills/
cp -r plugins/design/skills/implement-design        your-project/.claude/skills/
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

> `/szum-tech-design-system` — opens the design system reference (tokens, typography, components)
> `/tailwind-css-4` — opens the Tailwind v4 reference
> `/design-system-component add <docs-url>` — ports a registry component into the design system with stories, tests and docs
> `/design-system-component update <component> [<reference-url>]` — brings an existing component up to the conventions

## Tech Stack Compatibility

| Technology   | Minimum Version |
| ------------ | --------------- |
| React        | 19+             |
| TypeScript   | 5.7+            |
| Tailwind CSS | 4.0+            |
| CVA          | 0.7+            |

## Troubleshooting

| Problem                          | Solution                                                                                     |
| -------------------------------- | -------------------------------------------------------------------------------------------- |
| Tailwind v4 classes not working  | Verify `@import "tailwindcss"` in your CSS and that `@source` includes your component paths   |
| Design tokens missing            | Ensure `@szum-tech/design-system` is installed and its theme CSS is imported in your root CSS |
| Component scaffold paths differ  | `design-system-component` follows your project's CLAUDE.md and existing components; it lists every difference in its phase-0 context |

## Related Plugins

- [**react**](../react/) — React 19 Compiler, Storybook tests, accessibility audits
- [**frontend-team**](../frontend-team/) — `frontend-developer` agent, which loads these skills when a project uses Tailwind or the design system
- [**nextjs**](../nextjs/) — App Router, Server Actions, error handling
