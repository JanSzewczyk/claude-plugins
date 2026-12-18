# Phase 4 — Stories

**Exit:** `<component>.stories.tsx` shows every capability a consumer of the design system needs to
see, and `04-stories.md` lists each story with what it shows and where the idea came from. The stories
are the documentation's examples in phase 07, so a capability without a story is invisible there.

**Input:** `00-context.md`, `01-source.md`, `02-plan.md`, the component's files.

If the `storybook-rules` skill is available (`react:storybook-rules`), load it now; its rules apply
to this file. The project's conventions from `00-context.md` override it where they differ.

## 1. Decide what to show — before writing

Start from the source's examples, then look at the component as someone who has never used it and
must decide whether it fits their screen. Walk through:

- **Variants and sizes** — every value of every CVA variant, side by side where that compares better
  than one story each.
- **States** — disabled, invalid/error, loading, read-only, empty, overflowing content.
- **Control** — uncontrolled (`defaultValue`) and controlled (`value` + `onValueChange` with visible
  state).
- **Orientation and direction** — horizontal/vertical, `dir="rtl"` when it changes behaviour.
- **Composition** — each optional part (with and without icon, header, description); `asChild`.
- **Real use** — one or two scenarios a consumer would build: inside a form with a label and
  validation message, in a list, in a toolbar, with async data.

Drop what adds nothing (a story per size when one "Sizes" story compares them all). Write the list
into `04-stories.md` before the code, marking each story `docs` (from the source) or `added` with the
reason.

## 2. Write the file

- **`Playground` comes first**: an `args`-driven story with `render(args)` and every prop the
  consumer sets often in `args`, so the MDX page shows it with its controls. It is the one story not
  named after a state; the rest follow the naming rule below.
- CSF 4 factories: `preview.meta` / `meta.story`, the preview import and `title` form from
  `00-context.md`, `subcomponents` for every part, `argTypes` for every variant and size prop.
- Tags from the project's vocabulary only; do not repeat a tag that is global (e.g. `autodocs`). A new
  component gets the project's "new" tag when it has one.
- Name stories after the state or capability they show (`LineVariant`, `Controlled`, `WithForm`), never
  `Default`, `Basic`, `Example` or a behaviour (`ClickTest`).
- Use `args` and `render(args)` when props drive the story, so controls work.
- Realistic content (labels, data) instead of "Item 1" — the MDX page shows these stories.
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
