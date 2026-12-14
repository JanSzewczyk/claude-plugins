---
title: Assert a disabled control with toBeDisabled() instead of clicking it
summary: A click on a disabled control proves nothing or trips user-event's pointer-events check; check the state itself.
impact: medium
applies: [typescript, storybook@>=11]
implements: principles/testing/assert-what-the-user-perceives
sources: [https://testing-library.com/docs/user-event/options#pointereventscheck, https://github.com/storybookjs/storybook/blob/v11.0.5/code/core/src/cli/skills/content/story-rules.ts]
---

## Rule

Check that a control ignores input by asserting `toBeDisabled()` on it, not by clicking it.

## Why

user-event checks `pointer-events: none` before a click, which many design systems set on disabled
controls, so the click stops the test; where it goes through, a disabled button fires nothing and the
test only shows that the browser ignores it.

## Incorrect

```ts
DisabledButton.test("Ignores clicks", async ({ canvas, userEvent, args }) => {
  await userEvent.click(canvas.getByRole("button", { name: /save/i }));
  await expect(args.onClick).not.toHaveBeenCalled();
});
```

## Correct

```ts
DisabledButton.test("Cannot be pressed", async ({ canvas }) => {
  await expect(canvas.getByRole("button", { name: /save/i })).toBeDisabled();
});
```
