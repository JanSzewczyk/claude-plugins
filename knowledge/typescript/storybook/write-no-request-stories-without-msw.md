---
title: Without MSW, write only the stories that send no request
summary: Never fake the network with a module mock or fetch; skip stories that send a request, loading included.
impact: medium
applies: [typescript, storybook@>=11]
implements: principles/testing/strategy/mock-only-what-you-cannot-run
sources: [https://github.com/storybookjs/storybook/blob/v11.0.5/code/core/src/cli/skills/content/story-rules.ts, https://storybook.js.org/docs/writing-stories/mocking-data-and-modules/mocking-network-requests]
---

## Rule

In a project without `msw-storybook-addon`, write only the stories of a component that send no
request, a loading story included, and name the skipped ones with MSW as what would cover them. Add
MSW only when the user agrees; never fake the request by mocking the module that sends it or by
replacing `fetch`.

## Why

A loading story sends the real request too, and a module mock or patched `fetch` keeps the code that
calls the network out of the story, so the story passes while the request it should cover is broken.
Storybook's own skill adds no dependency at all; this base offers MSW instead, since it is the one
mock that keeps that code in the story.

## Incorrect

```ts
// .storybook/preview.ts — no MSW in the project
sb.mock(import("../lib/invoices-api.ts"));
// invoice-list.stories.tsx
export const Loaded = meta.story({ beforeEach: () => { mocked(getInvoices).mockResolvedValue(invoices); } });
```

## Correct

```ts
// invoice-list.stories.tsx — only the state that sends no request
export const EmptyFilter = meta.story({ args: { filter: "", invoices: [] } });
// report: Loaded, Loading and ServerError need MSW (msw + msw-storybook-addon)
```
