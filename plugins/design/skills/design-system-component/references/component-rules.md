# Component rules

The target shape of a design-system component: React + TypeScript + Tailwind CSS + CVA, Radix UI
where a primitive exists. The project's own CLAUDE.md (and the code it describes) wins over every
rule here: phase 00 records each difference and the run follows the project. Code for each file type
is in `file-templates.md`.

Contents: File structure · When to use which pattern · Rules by file type · Path aliases ·
Registration · Accessibility

## File structure

File names are kebab-case, exported symbols PascalCase. Create only the files a component needs.

**Simple** (one element, no sub-parts, no shared state):

```
button/
├── index.tsx                  # barrel
├── button.tsx                 # component + its props type
├── button.styles.ts           # only when CVA variants exist
├── button.types.ts            # only when CVA-derived types or const enums exist
└── button.stories.tsx
```

**Composite** (sub-parts; every part with variants gets its own styles and types file):

```
tabs/
├── index.tsx
├── tabs.tsx                   # root (+ provider when it shares state)
├── tabs-list.tsx
├── tabs-list.styles.ts        # TabsList variants only
├── tabs-list.types.ts         # TabsList CVA-derived types only
├── tabs-trigger.tsx           # fixed classes inline through cn(), no styles file
├── tabs-content.tsx
├── tabs.types.ts              # const enums shared by several parts
├── tabs.constants.ts
├── tabs.utils.ts
├── tabs.context.tsx
├── tabs.store.tsx
├── tabs.hooks.tsx             # hooks private to this component
├── tabs.utils.test.ts         # unit tests for tabs.utils.ts
├── tabs.stories.tsx
└── tabs.mdx                   # documentation page (phase 07)
```

Styles are never shared across parts: `tabs-list.styles.ts` defines only `tabsListVariants`. A part
whose classes are one unconditional set keeps them inline in `cn()`.

## When to use which pattern

| Situation | Pattern |
| --- | --- |
| Single element, no sub-parts | Simple component |
| Related parts (trigger + content, header + body) | Composite component |
| Parent shares props or state with children | Context |
| Many siblings need independent subscriptions without cascading re-renders, or state lives outside render (a registration map) | Store (`useSyncExternalStore`) |
| A Radix primitive exists | Wrap it; layer CVA and `data-slot` on top |
| No primitive exists | Build from semantic HTML with full ARIA and keyboard support |

## Rules by file type

**`index.tsx` (barrel)** — `export *` from component and types files; context hooks re-exported
**by name** (`export { useTabsContext } from "./tabs.context"`), never `export *` from a context
file, so the provider and raw context stay private. Never export internals (store factory, private
helpers, private hooks).

**`*.types.ts`** — const enums and CVA-derived variant types only. Props types live in the
component's own `.tsx`, for the root and every part, so a reader finds the props next to the JSX.

**`*.styles.ts`** — one per component or part with variants; export `<componentName>Variants`
(camelCase). Base classes as an array of strings grouped by concern. Colours only through the
project's semantic tokens (`bg-primary`, `text-muted-foreground`), never raw hex, rgb or oklch, so
themes keep working. State through data attributes (`data-[state=active]:…`,
`data-[orientation=vertical]:…`); parent-driven state through a named group
(`group/tabs-list` on the parent, `group-data-[variant=line]/tabs-list:` on the child).

**`*.tsx` (component)**
- `import * as React from "react"`.
- Props: `React.ComponentProps<"el">` or `React.ComponentProps<typeof Primitive.Part>`, never
  `HTMLAttributes<…>`; intersect with the component's own props.
- `data-slot="<component-name>"` on the root element of every part, so consumers can target parts
  from CSS and tests.
- Expose props and state that drive styling as data attributes: `data-variant`, `data-size`,
  `data-state`, `data-orientation`, `data-disabled`.
- `asChild` through `Slot` when the root element could reasonably be swapped (buttons, links,
  triggers). Import `Slot` the way the project's components do (`Slot.Root` from `radix-ui`, or
  `Slot` from `@radix-ui/react-slot`).
- Spread `...props` last and merge `className` through `cn()`.
- `React.useId()` for ids that link elements through ARIA.
- No `"use client"` when the project's build adds it (check an existing component); otherwise
  follow the existing components.
- **Every public prop carries JSDoc**: what it does for the user, plus `@default` where it has one.
  The MDX page's API Reference is `<ArgTypes>` generated from these comments, so the code is the only
  place the API is written down and a changed prop changes the docs. Props forwarded from a primitive
  are redeclared so they can carry the comment:
  `Omit<PrimitiveProps, "min" | "max"> & { /** The lowest value. @default 0 */ min?: PrimitiveProps["min"]; … }`.
  Document the primitive's props a consumer sets (value, callbacks, behaviour flags), not the generic
  HTML ones. Defaults are set in the destructuring (`min = 0`) as well as in `@default`, so the table
  shows them whichever docgen the project uses. In a component with a registry source the code keeps the
  source's form and only `@default` is added.
- **The main component carries JSDoc** — the one the stories' `component:` points to (the root of a
  composite): a description sentence saying what it is, and `@summary` with one sentence saying what
  it is for. Storybook's components manifest reads both, and agent docs built from the manifest list
  the component by that one line, so an agent chooses between components from it. Keep it in step
  with the MDX page's `<Subtitle>`.

  ```tsx
  /**
   * A small inline label with a coloured background.
   *
   * @summary Labels an item with a short status, category or count.
   */
  export function Badge(…) {}
  ```

**`*.constants.ts`** — SCREAMING_SNAKE_CASE: part display names used in error messages, key maps.

**`*.utils.ts`** — pure functions, no React import, no side effects, `.ts` not `.tsx`. Anything that
needs React goes to `*.hooks.tsx` or the component.

**`*.hooks.tsx`** — hooks used only by this component. A hook another component could use goes to
the project's shared hooks folder.

**`*.context.tsx`** — the hook takes `consumerName` and throws
`` `${consumerName}` must be used within `${ROOT_NAME}` ``; the provider value is stable
(`React.useMemo`). One context per file; a part-level context gets its own
(`stepper-item.context.tsx`).

**`*.store.tsx`** — store factory with `subscribe`, `getState`, `setState`, `notify`; created in
the root component with `useLazyRef` + `useMemo` so its identity never changes; a `useStore(selector)`
hook for fine-grained subscriptions.

**`*.stories.tsx`** — see phase 04. **`*.mdx`** — see phase 07.

## Path aliases

Cross-directory imports through the project's alias (read `tsconfig.json` `paths`: `~/utils`,
`~/components/spinner`); files in the same component folder through `./`.

## Registration

After the folder exists, add the component to the project's components barrel (e.g.
`src/components/index.tsx`) in the position the existing order implies (usually alphabetical). Check
whether the build lists entries by hand (`tsup.config.ts`, `package.json` `exports`); if it globs
them, nothing else to add.

## Accessibility

- Semantic HTML as the root (`button`, `nav`, `ul/li`, `dialog`); `role` only on a non-semantic
  element.
- ARIA relationships wired: `aria-controls`, `aria-labelledby`, `aria-describedby`; state:
  `aria-selected`, `aria-expanded`, `aria-current`, `aria-checked`, `aria-invalid`.
- Disabled: the `disabled` attribute where the element supports it **and** `data-disabled`.
- Keyboard: arrow keys, Home/End, Tab/Shift+Tab, Enter/Space, Escape for every interactive part;
  respect `dir="rtl"` for horizontal arrows.
- Visible focus through `focus-visible:` styles on every focusable part.
- A focusable part the component renders internally (slider thumbs, generated buttons) needs a prop
  that gives it an accessible name (e.g. `thumbLabels?: string[]`), since the consumer cannot reach
  the element to set one.
