---
title: Use .test() for independent checks, and play only for the state an interaction reaches
summary: One .test() per independent behaviour; play drives an interactive component into the state it reaches and asserts it.
impact: high
applies: [typescript, storybook@>=11]
sources: [https://storybook.js.org/docs/writing-tests/interaction-testing, https://github.com/storybookjs/storybook/blob/v11.0.5/code/core/src/cli/skills/content/build-write-stories-skill.ts]
---

## Rule

Write every independent assertion as its own `.test()` on the story that has the right args. Give
an interactive component a story for the state its interaction reaches (`SubmittedForm`), whose
`play` drives it there and asserts the visible result, grouped with `step()` when it has phases.
Keep the checks of the starting state on a story without `play`, so they do not depend on what
`play` did.

## Why

Assertions packed into one `play` stop at the first failure, so one broken behaviour hides the result
of every check after it. A story reached by an interaction is a state of its own, shown in the docs;
a story made only to hold one more check is a copy of a state that already exists.

## Incorrect

```ts
export const FilledForm = meta.story({
  args: { defaultValues: filled },
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByLabelText(/email/i)).toHaveValue(filled.email);
    await userEvent.click(canvas.getByRole("button", { name: /submit/i }));
    await expect(args.onSubmit).toHaveBeenCalledOnce();
  },
});
```

## Correct

```ts
export const FilledForm = meta.story({ args: { defaultValues: filled } });

FilledForm.test("Clicking submit calls onSubmit", async ({ canvas, userEvent, args }) => {
  await userEvent.click(canvas.getByRole("button", { name: /submit/i }));
  await expect(args.onSubmit).toHaveBeenCalledOnce();
});

export const SubmittedForm = FilledForm.extend({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /submit/i }));
    await expect(await canvas.findByText(/thanks for signing up/i)).toBeVisible();
  },
});
```
