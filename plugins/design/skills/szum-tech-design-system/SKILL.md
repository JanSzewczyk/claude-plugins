---
name: szum-tech-design-system
description: "@szum-tech/design-system lookup and setup: which component fits a need, a component's props and variants, color tokens, typography utilities, radius, icons, imports and the Tailwind CSS 4 setup, read from the agent docs the installed package ships (React 19 + Tailwind CSS 4). Use in a project that depends on @szum-tech/design-system when the user asks what the library offers or how to use a part of it: 'which component should I use for…', 'what props does the Sheet take', 'which token for secondary text', 'set up the design system', 'jakiego komponentu użyć', 'jakie są tokeny kolorów'. NOT for building a screen (implement-design), reviewing one (review-ui) or adding a component to the design system itself (design-system-component)."
allowed-tools: Read, Glob, Grep
---

# @szum-tech/design-system — lookup and setup

The installed package documents itself. Answer from it, never from memory: component APIs change between versions.

## Where the knowledge is

Find the package first (walk up from the working directory in a monorepo):

```
node_modules/@szum-tech/design-system/
  package.json          # "version"
  agent/index.md        # one line per component: what it is for, import path
  agent/components/<name>.md   # when to use it and when not, API, examples, data-slot
  agent/foundations.md  # tokens, typography, radius, spacing, states, icons
  agent/patterns/       # form, list-page, detail-page, dashboard
```

`agent/` ships from version 5.4.0. Older versions: see [No agent/ folder](#no-agent-folder).

## Process

1. Read `agent/index.md`. Pick the component by its "Use it for" line, not by its name.
2. Read `agent/components/<name>.md` for every component the answer names. Its "Use something else when" list
   decides between close candidates (`Dialog` / `Sheet` / `AlertDialog`, `Select` / `ComboboxInput` / `RadioGroup`,
   `Switch` / `Checkbox` / `Toggle`).
3. Tokens, typography, radius, spacing or icons: read `agent/foundations.md`.
4. A whole screen: name the file in `agent/patterns/` it follows, and hand the building to `implement-design`.
5. Answer with the component, its import, the props or variants that matter, and the file you read it from.

Nothing in `index.md` fits: say so and describe what is missing. Never invent a component (`Box`, `Stack`, `Text`,
`Heading`, `DatePicker` do not exist unless `index.md` lists them).

## Imports

```ts
import { Button, Card } from "@szum-tech/design-system"; // components
import { Button } from "@szum-tech/design-system/components/button"; // one component
import { GoogleLogoIcon } from "@szum-tech/design-system/icons"; // brand logos; other icons from lucide-react
import { cn } from "@szum-tech/design-system/utils";
import { useComposedRefs } from "@szum-tech/design-system/hooks";
```

Never import from `@szum-tech/design-system/dist/*`, `radix-ui` or `@radix-ui/*`.

## Setup

```bash
npm install @szum-tech/design-system   # peers: react, react-dom >= 19, tailwindcss >= 4
npx szum-ds init                       # AGENTS.md block, CLAUDE.md import, Claude Code plugin, "ds:check" script
```

Main CSS file:

```css
@import "tailwindcss";
@import "@szum-tech/design-system/tailwind/global.css";

/* path from this CSS file to the package */
@source "../node_modules/@szum-tech/design-system";
```

Dark mode is the `.dark` class on `<html>`. `npm run ds:check` (`szum-ds check`) checks UI code against the rules in
`foundations.md`.

## No agent/ folder

The installed version is older than 5.4.0, or the package is missing.

- Not installed: stop and ask whether to install it.
- Older: tell the user that `agent/` and `szum-ds check` arrive with 5.4.0 and propose
  `npm install @szum-tech/design-system@latest` followed by `npx szum-ds init`. Until then:
  - read the component's types in `node_modules/@szum-tech/design-system/dist/components/<name>/index.d.ts`;
  - colors only from semantic tokens (`bg-background`, `text-foreground`, `bg-card`, `bg-primary`,
    `text-muted-foreground`, `border-border`, `text-error`, `bg-success`, `bg-warning`…), never palette classes
    (`bg-gray-100`, `bg-white`) or hex / `rgb()` / `oklch()`;
  - text only through the typography utilities (`text-display-*`, `text-heading-h1`…`h4`, `text-body-*`,
    `text-lead`, `text-mute`, `text-small`, `text-code`);
  - plain `rounded`, `rounded-full` or `rounded-none`; no `rounded-sm`…`rounded-xl`;
  - no native `button`, `input`, `select`, `textarea` or `dialog` when the system has the component.
