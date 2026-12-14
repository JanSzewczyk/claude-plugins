---
title: Register a module mock by its path relative to the preview, with the extension
summary: sb.mock(import("../lib/session.ts")) in the preview; Storybook does not accept an alias or subpath path there.
impact: medium
applies: [typescript, storybook@>=11]
sources: [https://storybook.js.org/docs/writing-stories/mocking-data-and-modules/mocking-modules, https://github.com/storybookjs/storybook/blob/v11.0.5/code/core/src/cli/skills/content/build-write-stories-skill.ts]
---

## Rule

In `.storybook/preview`, register a local module with `sb.mock(import("<path>"))`, where the path
is relative to the preview file and ends in the extension. Stories keep importing the module the
way the code does.

## Why

Storybook takes only a preview-relative path with the extension in `sb.mock()`, and agents keep
writing the project's `~/` alias there out of habit, so the mock the stories rely on is not set up.

## Incorrect

```ts
// .storybook/preview.ts
sb.mock(import("~/lib/session"), { spy: true });
```

## Correct

```ts
// .storybook/preview.ts
sb.mock(import("../lib/session.ts"), { spy: true });
```

## Exceptions

This path is the one place where the `~/` alias rule for imports does not hold: stories and the code
keep importing the module through the alias.
