---
title: Put a React story next to its component and import the typed preview
summary: component.stories.tsx beside the component, preview imported through the project's alias, no default export.
impact: high
applies: [typescript, react, storybook@>=11]
implements: principles/testing/storybook/use-csf-factories
sources: [https://storybook.js.org/docs/writing-stories/csf/api]
---

## Rule

Create `<component>.stories.tsx` in the component's folder. Import the preview with the alias the
project's existing stories already use (`~/.storybook/preview`, `#.storybook/preview`, …), never
a deep relative path, and build the meta with `preview.meta({ ... })`.
Export stories as `meta.story({ ... })` and let TypeScript infer every type.

## Why

The typed preview is what makes `meta.story()` know the component's props and the project's addons.
A deep relative path breaks as soon as the component moves.

## Incorrect

```tsx
import preview from "../../../.storybook/preview";

import { SubmitButton } from "./submit-button";

const meta = preview.meta({ component: SubmitButton });
```

## Correct

```tsx
import preview from "~/.storybook/preview";

import { SubmitButton } from "./submit-button";

const meta = preview.meta({ title: "Components/Submit Button", component: SubmitButton });
export const SubmitButtonStory = meta.story({ name: "Submit Button" });
```
