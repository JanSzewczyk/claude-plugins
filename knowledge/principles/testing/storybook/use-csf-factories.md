---
title: Write stories with CSF 4 factories
summary: definePreview, preview.meta() and meta.story() give inferred types and the .test() method.
impact: high
applies: [storybook@>=11]
expects: [react, vue]
sources: [https://storybook.js.org/docs/writing-stories/csf/api]
---

## Rule

Build every story through the chain `definePreview` → `preview.meta()` → `meta.story()`.
`definePreview` lives only in the Storybook preview file. A story file exports only its stories and
lets every type be inferred. How the preview is imported and what the story file is
called depends on the framework; each framework has its own note implementing this one.

## Why

The factory chain carries the types from the preview down to each story, so `args` are checked
against the component without hand-written annotations, and every story can carry its own `.test()`.
