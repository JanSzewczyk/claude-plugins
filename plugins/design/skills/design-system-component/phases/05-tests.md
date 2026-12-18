# Phase 5 — Tests

**Exit:** `05-tests.md` lists each test and the behaviour it proves, or `05-tests.skipped` says why the
component has no behaviour to test. A ported component that renders can still have lost its keyboard
handling or ARIA state in the split; these tests are what shows it did not.

**Input:** `00-context.md`, `01-source.md` (§ Accessibility, § Data attributes), the component's files
and stories.

## What to test

List the component's behaviour first:

- **Keyboard** — every row of the source's keyboard table (arrows, Home/End, Enter/Space, Escape,
  Tab order, RTL).
- **ARIA and data state** — `aria-selected`/`aria-expanded`/`aria-checked`/`aria-invalid`,
  `data-state`, `data-disabled` changing with interaction.
- **Callbacks and control** — `onValueChange` called with the right value; a controlled story's
  visible state following it.
- **Disabled** — a disabled part does not respond (assert the disabled state, do not click it).
- **Branches** — conditional rendering (empty state, overflow, loading).
- **Pure logic** — functions in `*.utils.ts`.

A component that only renders its props (a badge, a card) has none of this: write
`05-tests.skipped` with that reason and move on. Do not invent tests that re-read the story's text.

## Where tests go

- **Behaviour → story tests**, in the style `00-context.md` recorded (e.g. `Story.test("…", async
  ({ canvas, userEvent }) => …)`). Attach each test to the story that shows that state. Name tests as
  sentences ("Arrow Right moves focus to the next tab"). `userEvent` from the test context, portal
  content through `screen`, every interaction and assertion awaited:

  ```tsx
  LineVariant.test("Clicking a trigger shows its panel", async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("tab", { name: "Reports" }));
    await expect(canvas.getByText("Reports content.")).toBeVisible();
  });
  ```

- **Pure functions → unit tests** in `<component>.utils.test.ts` beside the utils, with the project's
  unit runner and its globals setting (check an existing `*.test.ts`).
- No component unit tests (React Testing Library) unless the project already writes them for
  components.

Run nothing here; phase 06 runs every check.

## The artifact — `05-tests.md`

```markdown
# Tests — <component>

| Test | Story / file | Proves |
| --- | --- | --- |
| Arrow Right moves focus to the next tab | Horizontal | keyboard row 1 of the docs table |
| getDataState returns inactive with no value | tabs.utils.test.ts | utils branch |

Not covered: <behaviour> — <why>
```
