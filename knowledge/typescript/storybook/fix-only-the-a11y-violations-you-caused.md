---
title: Fix only the accessibility violations your change caused, never the test level
summary: Fix violations your change introduced, report the rest, ask before a visual fix; never change parameters.a11y.test.
impact: medium
applies: [typescript, storybook@>=11]
sources: [https://storybook.js.org/docs/writing-tests/accessibility-testing, https://github.com/storybookjs/storybook/blob/v11.0.5/code/core/src/cli/skills/content/build-test-stories-skill.ts]
---

## Rule

When a story test run reports accessibility violations, fix the ones your change caused and report
the others. Ask before a fix that changes how the component looks, such as colour contrast. Leave
`parameters.a11y.test` as the project set it.

## Why

Turning a story's a11y level to `"todo"` or `"off"` makes the run green while the violation ships,
and a contrast fix nobody asked for changes the design behind the designer's back.

## Incorrect

```ts
export const ErrorState = meta.story({
  args: { error: "Required" },
  parameters: { a11y: { test: "todo" } }, // added to silence a missing label
});
```

## Correct

```ts
export const ErrorState = meta.story({ args: { error: "Required" } });
// level left as is: restore the label your change removed, or report the violation if it was there before
```
