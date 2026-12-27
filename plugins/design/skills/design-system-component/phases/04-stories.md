# Phase 4 — Stories

**Exit:** `<component>.stories.tsx` shows every capability a consumer of the design system needs to
see, and `04-stories.md` lists each story with what it shows and where the idea came from. Phase 07
uses these stories as the page's examples.

**Input:** `00-context.md`, `01-source.md`, `02-plan.md`, the component's files.

If the `storybook-rules` skill is available (`react:storybook-rules`, with `react:ui-test-rules`),
load both now; their rules apply to this file. The project's conventions from `00-context.md` override it where they differ.

## 1. Decide what to show — before writing

**The source's examples come first, one to one.** Every example on the docs page becomes a story with the
same structure, content and props, through the same rewrites as the component; its code is in
`01-examples/`. The docs page's main demo is the `Playground`. Leave one out only when the project lacks
what it needs, and say so in `04-stories.md`.

Then add only what those examples do not show. Look at the component as someone who has never used it
and must decide whether it fits their screen:

- **Variants and sizes** — every value of every CVA variant, side by side where that compares better
  than one story each.
- **States** — disabled, invalid/error, loading, read-only, empty, overflowing content.
- **Control** — uncontrolled (`defaultValue`) and controlled (`value` + `onValueChange` with visible
  state).
- **Orientation and direction** — horizontal/vertical, `dir="rtl"` when it changes behaviour.
- **Composition** — each optional part (with and without icon, header, description); `asChild`.
- **Real use** — one or two scenarios a consumer would build: inside a form with a label and
  validation message, in a list, in a toolbar, with async data.

Among the added stories, drop what adds nothing (a story per size when one "Sizes" story compares them
all). In update mode, an existing story the docs page does not have stays only if it passes that test.
Write the list into `04-stories.md` before the code, marking each story `docs` (from the source) or
`added` with the reason.

## 2. Write the file

- **`Playground` comes first**, with every prop the consumer sets often in `args`, so the MDX page
  shows it with its controls.
- Use `args` and `render(args)` whenever props drive a story, so controls work.
- CSF 4 factories: `preview.meta` / `meta.story`, the preview import and `title` form from
  `00-context.md`, `subcomponents` for every part, `argTypes` for every variant and size prop.
- The only tag to add is `"new"`, on the meta of a component this run adds (add mode); update mode
  adds none. Never add `autodocs` or `!autodocs`, and remove an `"autodocs"` tag the meta already has:
  the MDX page is the docs entry, and that tag beside it fails the Storybook index unless `autodocs` is
  also global.
- Name every other story after the state or capability it shows (`LineVariant`, `Controlled`,
  `WithForm`), never `Default`, `Basic`, `Example` or a behaviour (`ClickTest`).
- Added stories: realistic content (labels, data) instead of "Item 1" — the MDX page shows them.
- Story code is what agents copy as an example: build it only from the design system's components and
  semantic tokens, with no raw colours, palette classes or inline `style`.
- Update mode: apply the approved story renames and keep each story's tests attached to the renamed
  story.

Tests come in phase 05; do not add `.test()` here.

Shape, with the preview import path the project's existing stories use:

```tsx
import preview from "~/.storybook/preview";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "./index";

const meta = preview.meta({
  component: Tabs,
  subcomponents: { TabsContent, TabsList, TabsTrigger },
  args: { defaultValue: "overview" },
  tags: ["new"],
  title: "Components/Tabs"
});

export const Playground = meta.story({
  render(args) {
    return (
      <Tabs {...args}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">Revenue grew 12% this quarter.</TabsContent>
        <TabsContent value="reports">3 reports are ready to download.</TabsContent>
      </Tabs>
    );
  }
});
```

## The artifact — `04-stories.md`

```markdown
# Stories — <component>

| Story | Shows | Origin |
| --- | --- | --- |
| Playground | every control, default props | required |
| Sizes | sm, default, lg side by side | docs |
| WithForm | label, description, error message on submit | added — the docs show no form use |
```
