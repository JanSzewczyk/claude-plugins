---
title: Set a story title only where the project's stories set one
summary: Omit title so Storybook derives it from the path; follow the project's grouping where its stories set titles.
impact: low
applies: [typescript, storybook@>=11]
sources: [https://storybook.js.org/docs/configure/user-interface/sidebar-and-urls, https://github.com/storybookjs/storybook/blob/v11.0.5/code/core/src/cli/skills/content/build-write-stories-skill.ts]
---

## Rule

Leave `title` out of a new story file, so Storybook derives it from the file path. Where the
project's stories set titles, set one in their grouping: slash-separated groups of space-separated
words (`"Features/Invoices/Invoice Table"`).

## Why

A hand-written title in a project that derives them puts one story outside the folder tree everyone
else follows, and a missing one in a project that sets them does the same the other way round.

## Incorrect

```ts
// the project's other stories have no title
const meta = preview.meta({ title: "Invoice Table", component: InvoiceTable });
```

## Correct

```ts
const meta = preview.meta({ component: InvoiceTable });
```
