---
title: Query the story through canvas directly, never through within()
summary: canvas is already scoped to the story root; wrapping it or canvasElement in within() adds nothing.
impact: low
applies: [typescript, storybook@>=11]
sources: [https://storybook.js.org/docs/writing-tests/interaction-testing, https://github.com/storybookjs/storybook/blob/v11.0.5/code/core/src/cli/skills/content/build-write-stories-skill.ts]
---

## Rule

Take `canvas` from the test or `play` context and call its queries directly, by role or label.

## Why

A `within(canvasElement)` copied from older stories adds an import and a second name for the same
scope, and invites mixing the two in one file.

## Incorrect

```ts
Story.test("Shows the title", async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  await expect(canvas.getByRole("heading", { name: /profile/i })).toBeVisible();
});
```

## Correct

```ts
Story.test("Shows the title", async ({ canvas }) => {
  await expect(canvas.getByRole("heading", { name: /profile/i })).toBeVisible();
});
```
