# Documentation page template

One MDX page per component, beside its stories (`<component>.mdx`), attached with `<Meta of>`. It is
the component's whole documentation, in the style of shadcn/ui: a reader learns what it is, whether to
use it, how to use it, what it can do, its full API and its accessibility contract without leaving
the page.

Contents: Rules · Template (the full MDX page) · Writing the prose

## Rules

- **Self-contained.** No links to the source library, the primitive's docs, WAI-ARIA or anything
  outside the page. What a link would have explained is on the page: every prop, every key, every
  data attribute. No Installation or Credits section.
- **The API comes from the code.** A single element uses `<ArgTypes of={Component} />`. A composite uses one
  `<ArgTypes of={ComponentStories} />`, which renders a tab per `subcomponents` entry of the meta;
  `of={Part}` for a subcomponent renders "No docs found" in Storybook 11. Tables are generated from the
  component's types and JSDoc, so a changed prop changes the page. Descriptions and defaults live in
  the JSDoc (written in phase 03: every public prop gets a JSDoc comment, with `@default` when it has one), never in the MDX. Data attributes and keyboard tables are
  written by hand from the code and the phase-05 tests. A fact you cannot verify stays out.
- **Section order is fixed:** title and description, Playground, When to use it, Usage, Anatomy,
  Examples, API Reference, Accessibility. A section with nothing true to say is dropped, never filled
  with a placeholder — except the subtitle and When to use it, which every page has.
- **Subtitle and When to use it feed the agent docs.** `<Subtitle>` is the description sentence from
  the main component's JSDoc. When to use it lists situations, then `Use something else when:` with
  each alternative named as a component this design system has. Tools that build docs for AI agents
  copy this section as it is, so it stands on its own: no "see below", no reference to the page's
  examples.
- **Attaching.** File name = the stories file's base name, so the page takes the component's "Docs"
  entry, also when `autodocs` is global. Add no `autodocs` or `!autodocs` tag: an `"autodocs"` tag
  on the meta beside this page fails the Storybook index, unless it is also global. Import
  blocks from the package the project's MDX files use (e.g. `@storybook/addon-docs/blocks`).
- **Tables.** Markdown tables (`| --- |`) render only when the project's Storybook loads `remark-gfm`
  (look in `.storybook/main.*`). Without it, write `<table>` in JSX with `<code>` for inline code, as
  below. Escape `{` and `}` inside JSX cells (`&#123;`, `&#125;`).
- **Comments.** MDX takes `{/* … */}`, not `<!-- -->`; the guidance comments below are not copied
  into the page.

## Template

````mdx
import { ArgTypes, Canvas, Controls, Meta, Subtitle, Title } from "@storybook/addon-docs/blocks";

import { Slider } from "./index";
import * as SliderStories from "./slider.stories";

<Meta of={SliderStories} />

<Title>Slider</Title>
<Subtitle>An input where the user selects one value, or a range, by dragging a thumb along a track.</Subtitle>

<Canvas of={SliderStories.Playground} />

<Controls of={SliderStories.Playground} />

## When to use it

- The value sits in a known range and an approximate choice is fine: volume, brightness, zoom.
- Two thumbs select a range, such as a price filter.

Use something else when:

- The exact number matters — use an `Input` with `type="number"`.
- There are only a few named options — use a `RadioGroup` or a `Select`.

{/* Situations, not features. The alternatives are components this design system has; check the
    components folder before naming one. */}

## Usage

```tsx
import { Slider } from "@scope/design-system";
```

```tsx
<Slider defaultValue={[50]} max={100} step={1} thumbLabels={["Volume"]} />
```

{/* The import from the package name consumers use, the smallest working example, and the one or two
    rules a first-time user gets wrong. */}

## Anatomy

Use the following composition to build `Tabs`:

```text
Tabs
├── TabsList
│   ├── TabsTrigger
│   └── TabsTrigger
├── TabsContent
└── TabsContent
```

{/* shadcn/ui's composition tree, in a `text` block with box-drawing characters:
    - Composite component: the exported parts as the consumer nests them, repeated parts shown twice,
      introduced by "Use the following composition to build `<Component>`:".
    - Single component that renders parts internally (e.g. Slider): the rendered parts with their
      data-slot in an aligned column, introduced by "`<Component>` renders all of its parts for you",
      followed by one sentence on styling them through data-slot selectors.
    - Single element with no parts (Button, Input): no Anatomy section. */}

## Examples

### Range

Pass two values to select a range between a minimum and a maximum.

<Canvas of={SliderStories.Range} />

{/* One subsection per story except Playground, common cases first, edge states last. Heading = the
    story's state in words. One or two sentences: when to use it and the props that make it. */}

## API Reference

<ArgTypes of={Slider} />

{/* Single component: the one table above. Composite: replace it with the block below. */}

Pick a part's tab for its props.

<ArgTypes of={SliderStories} />

### SliderThumb

A draggable handle. Renders a `span`.

{/* Composite: every part in `subcomponents`, in anatomy order: one sentence on the part and the element
    it renders, no `ArgTypes` under it. Rows of the root can repeat on other tabs; say which in the line
    above the table. */}

### Data attributes

<table>
  <thead>
    <tr>
      <th>Attribute</th>
      <th>Values</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>data-orientation</code></td>
      <td><code>"horizontal" | "vertical"</code> on every part</td>
    </tr>
  </tbody>
</table>

{/* Every data-* attribute the parts set (grep the folder), including data-slot values. */}

## Accessibility

The slider follows the WAI-ARIA slider pattern. Each thumb has `role="slider"` with `aria-valuenow`,
`aria-valuemin` and `aria-valuemax`.

- Name every thumb with `thumbLabels`.

{/* The roles and ARIA states the component sets, then what the consumer must provide (an accessible
    name, a label) and focus behaviour. */}

### Keyboard Interactions

<table>
  <thead>
    <tr>
      <th>Key</th>
      <th>Action</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><kbd>Home</kbd></td>
      <td>Sets the focused thumb to <code>min</code>.</td>
    </tr>
  </tbody>
</table>
````

## Writing the prose

- Second person, present tense, short sentences; say what the component is for before how it works.
- Descriptions say what the prop does for the user, not how it is typed ("Stops all interaction and
  dims the slider", not "Boolean disabled flag").
- Code snippets import from the package name consumers use, never from the repository's alias.
- A keyboard row or data attribute the code does not implement is a bug for phase 06, not a line for
  the docs.
