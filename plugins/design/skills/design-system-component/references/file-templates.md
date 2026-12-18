# Component file templates

Code shapes for each file type. The rules behind them are in
`component-rules.md`. Formatting (quotes, trailing commas, key and attribute
order, import order) is left to the project's formatter: phase 03 runs its fix command, so do not
hand-format to match these snippets. Examples use a `Tabs` composite.

Contents: [index.tsx](#indextsx--barrel) · [styles](#tabs-liststylests) · [types](#tabs-listtypests) ·
[const enum](#tabstypests--shared-const-enum) · [part with a primitive](#tabs-listtsx--part-wrapping-a-radix-primitive) ·
[forwarded props](#slidertsx--documenting-forwarded-primitive-props) · [asChild](#buttontsx--element-with-aschild) · [constants](#tabsconstantsts) · [utils](#tabsutilsts) ·
[context](#tabscontexttsx) · [store](#tabsstoretsx) · [stories](#tabsstoriestsx) ·
[utils test](#tabsutilstestts)

## index.tsx — barrel

```tsx
export * from "./tabs";
export * from "./tabs-content";
export * from "./tabs-list";
export * from "./tabs-list.types";
export * from "./tabs-trigger";
export { useTabsContext } from "./tabs.context";
```

## tabs-list.styles.ts

```ts
import { cva } from "class-variance-authority";

export const tabsListVariants = cva(
  [
    "group/tabs-list inline-flex w-fit items-center justify-center rounded p-[3px] text-muted-foreground",
    "group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col"
  ],
  {
    defaultVariants: { variant: "default" },
    variants: {
      variant: {
        default: "bg-muted",
        line: "gap-1 bg-transparent"
      }
    }
  }
);
```

## tabs-list.types.ts

```ts
import { type VariantProps } from "class-variance-authority";

import { type tabsListVariants } from "./tabs-list.styles";

type TabsListCvaProps = VariantProps<typeof tabsListVariants>;
export type TabsListVariantType = NonNullable<TabsListCvaProps["variant"]>;
```

## tabs.types.ts — shared const enum

```ts
export const TabsActivationMode = {
  AUTOMATIC: "automatic",
  MANUAL: "manual"
} as const;
export type TabsActivationMode = (typeof TabsActivationMode)[keyof typeof TabsActivationMode];
```

## tabs-list.tsx — part wrapping a Radix primitive

```tsx
import { Tabs as TabsPrimitive } from "radix-ui";
import * as React from "react";

import { cn } from "~/utils";

import { tabsListVariants } from "./tabs-list.styles";
import { type TabsListVariantType } from "./tabs-list.types";

export type TabsListProps = React.ComponentProps<typeof TabsPrimitive.List> & {
  /**
   * Visual style of the list
   */
  variant?: TabsListVariantType;
};

export function TabsList({ className, variant = "default", ...props }: TabsListProps) {
  return (
    <TabsPrimitive.List
      className={cn(tabsListVariants({ variant }), className)}
      data-slot="tabs-list"
      data-variant={variant}
      {...props}
    />
  );
}
```

## slider.tsx — documenting forwarded primitive props

```tsx
type SliderRootProps = React.ComponentProps<typeof SliderPrimitive.Root>;

export type SliderProps = Omit<SliderRootProps, "min" | "step" | "disabled"> & {
  /**
   * The lowest value.
   * @default 0
   */
  min?: SliderRootProps["min"];
  /**
   * The interval between values.
   * @default 1
   */
  step?: SliderRootProps["step"];
  /**
   * Stops all interaction and dims the slider.
   * @default false
   */
  disabled?: SliderRootProps["disabled"];
};

export function Slider({ min = 0, step = 1, disabled = false, ...props }: SliderProps) {
  return <SliderPrimitive.Root disabled={disabled} min={min} step={step} {...props} />;
}
```

## button.tsx — element with `asChild`

```tsx
import { Slot } from "radix-ui";
import * as React from "react";

import { cn } from "~/utils";

import { buttonVariants } from "./button.styles";
import { type ButtonSizeType, type ButtonVariantType } from "./button.types";

export type ButtonProps = React.ComponentProps<"button"> & {
  variant?: ButtonVariantType;
  size?: ButtonSizeType;
  asChild?: boolean;
};

export function Button({ asChild = false, variant = "default", size = "default", className, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      className={cn(buttonVariants({ size, variant }), className)}
      data-size={size}
      data-slot="button"
      data-variant={variant}
      {...props}
    />
  );
}
```

## tabs.constants.ts

```ts
export const TABS_ROOT_NAME = "Tabs";
export const TABS_TRIGGER_NAME = "TabsTrigger";

export const MAP_KEY_TO_FOCUS_INTENT: Record<string, "prev" | "next" | "first" | "last"> = {
  ArrowDown: "next",
  ArrowLeft: "prev",
  ArrowRight: "next",
  ArrowUp: "prev",
  End: "last",
  Home: "first"
};
```

## tabs.utils.ts

```ts
export function getDataState(value: string | undefined, itemValue: string): "active" | "inactive" {
  return value === itemValue ? "active" : "inactive";
}
```

## tabs.context.tsx

```tsx
import * as React from "react";

import { TABS_ROOT_NAME } from "./tabs.constants";

export interface TabsContextValue {
  id: string;
  orientation: "horizontal" | "vertical";
  disabled: boolean;
}

export const TabsContext = React.createContext<TabsContextValue | null>(null);

export function useTabsContext(consumerName: string) {
  const context = React.useContext(TabsContext);

  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${TABS_ROOT_NAME}\``);
  }

  return context;
}
```

Provider side, in `tabs.tsx`:

```tsx
const contextValue = React.useMemo<TabsContextValue>(
  () => ({ disabled, id, orientation }),
  [disabled, id, orientation]
);

return <TabsContext.Provider value={contextValue}>{children}</TabsContext.Provider>;
```

## tabs.store.tsx

A factory `createStore(listenersRef, stateRef)` returning `subscribe`, `getState`, `setState`,
`notify`; a `StoreContext`; a `useStore(selector)` hook built on `React.useSyncExternalStore`.
Create it in the root so its identity never changes:

```tsx
const listenersRef = useLazyRef(() => new Set<() => void>());
const stateRef = useLazyRef<StoreState>(() => ({ items: new Map(), value: defaultValue }));
const store = React.useMemo(() => createStore(listenersRef, stateRef), [listenersRef, stateRef]);
```

`useLazyRef` comes from the project's shared hooks when it has one.

## tabs.stories.tsx

CSF 4 factories. Import the preview with the path the project's existing stories use.

```tsx
import { expect } from "storybook/test";
import preview from "~/.storybook/preview";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "./index";

const meta = preview.meta({
  component: Tabs,
  subcomponents: { TabsContent, TabsList, TabsTrigger },
  tags: ["new"],
  title: "Components/Tabs"
});

export const LineVariant = meta.story({
  render() {
    return (
      <Tabs defaultValue="overview">
        <TabsList variant="line">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">Overview content.</TabsContent>
        <TabsContent value="reports">Reports content.</TabsContent>
      </Tabs>
    );
  }
});

LineVariant.test("Clicking a trigger shows its panel", async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole("tab", { name: "Reports" }));
  await expect(canvas.getByText("Reports content.")).toBeVisible();
});
```

## tabs.utils.test.ts

Use the project's unit-test runner and its globals setting (check an existing `*.test.ts`).

```ts
import { getDataState } from "./tabs.utils";

describe("getDataState", () => {
  test("returns active when the value matches the item", () => {
    expect(getDataState("a", "a")).toBe("active");
  });

  test("returns inactive when no value is selected", () => {
    expect(getDataState(undefined, "a")).toBe("inactive");
  });
});
```
