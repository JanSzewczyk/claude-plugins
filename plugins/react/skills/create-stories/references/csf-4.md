# CSF 4 — File Shape

## The factory chain

```
definePreview (.storybook/preview.tsx) → preview.meta (story file) → meta.story → Story.test()
```

- In a new story file, import the preview object by its path relative to the story file
  (`../.storybook/preview`, `../../.storybook/preview`, …). An existing file keeps its import.
- **Export only stories** — the `meta` object stays local.
- **Inferred types** — they come from `component` and `args`; annotate nothing.
- Derive a variant from an existing story with `Story.extend({ args: {...} })` instead of copying
  its config.
- Every key in `meta.args` must be an arg of the story (a component prop, or an arg of a typed
  `render` or decorator). Declare any other with `preview.type<{ args: Extra }>().meta({...})`;
  Storybook 11 rejects unknown keys.

## File layout

```tsx
// components/submit-button.stories.tsx  — next to the component
import { expect, fn } from "storybook/test";

import preview from "../.storybook/preview";

import { SubmitButton } from "./submit-button";

const meta = preview.meta({
  component: SubmitButton,
  args: { onClick: fn() },
});

export const SubmitButtonStory = meta.story({ name: "Submit Button" });

SubmitButtonStory.test("Clicking the button calls onClick", async ({ canvas, userEvent, args }) => {
  await userEvent.click(canvas.getByRole("button", { name: /submit/i }));
  await expect(args.onClick).toHaveBeenCalledOnce();
});
```

Order inside the file: imports (`storybook/test`, then third-party, then preview, then local) →
`meta` → each story followed directly by its `.test()` calls.

File name: the component's file name + `.stories.tsx`, in the same directory.

## `title`

Whether to set it, and how to group it, is a rule in `rules.md`, with the story names.
