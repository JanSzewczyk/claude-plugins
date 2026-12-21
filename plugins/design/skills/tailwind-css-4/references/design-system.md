# Design System Integration

Projects that use `@szum-tech/design-system` get its components, tokens and rules from the installed package, not
from this skill:

- `node_modules/@szum-tech/design-system/agent/index.md` — the components and what each is for;
- `agent/components/<name>.md` — when to use a component, its API and examples;
- `agent/foundations.md` — color tokens, typography utilities, radius (plain `rounded`), spacing, dark mode;
- `agent/patterns/` — form, list page, detail page and dashboard.

`agent/` ships from version 5.4.0. Use the `szum-tech-design-system` skill to look things up, `implement-design` to
build a screen and `review-ui` to review one. `npm run ds:check` checks the code against the rules.

## Setup

```css
@import "tailwindcss";
@import "@szum-tech/design-system/tailwind/global.css";

/* path from this CSS file to the package */
@source "../node_modules/@szum-tech/design-system";
```

Merge classes with `cn()` from `@szum-tech/design-system/utils`. Dark mode is the `.dark` class on `<html>`.
