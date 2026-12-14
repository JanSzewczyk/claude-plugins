---
title: Put a React story next to its component and import the typed preview
summary: component.stories.tsx beside the component, preview imported by its relative path, no default export.
impact: high
applies: [typescript, react, storybook@>=11]
implements: principles/testing/storybook/use-csf-factories
sources: [https://storybook.js.org/docs/writing-stories/csf/api, https://github.com/storybookjs/storybook/blob/v11.0.5/code/core/src/cli/skills/content/build-write-stories-skill.ts]
---

## Rule

Create `<component>.stories.tsx` in the component's folder. In a new story file, import the preview
by its path relative to the story file (`../../.storybook/preview`), and build the meta with
`preview.meta({ ... })`. Export stories as `meta.story({ ... })` and let TypeScript infer every type.

## Why

A story without the typed preview loses the props check on `args` and the project's addons. The
relative path is what Storybook's own agent skills write, so stories from either source match.

## Incorrect

```tsx
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { SubmitButton } from "./submit-button";

const meta: Meta<typeof SubmitButton> = { component: SubmitButton };
export default meta;
```

## Correct

```tsx
// components/forms/submit-button.stories.tsx
import preview from "../../.storybook/preview";

import { SubmitButton } from "./submit-button";

const meta = preview.meta({ component: SubmitButton });
export const SubmitButtonStory = meta.story({ name: "Submit Button" });
```

## Exceptions

An existing story file keeps the import it has; update mode does not rewrite it.
