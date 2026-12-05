# Storybook Setup for CSF 4 + `.test()`

What a project needs before the stories this skill writes can run, how to check each piece, and the
fix for each gap. Verified against the Storybook 11 docs and `MIGRATION.md` (11.0.2). CSF 4
factories are the recommended format; `.test()` is still marked **experimental** upstream.

Minimum versions: Node 22.12, TypeScript 5.9 (6.x works), Vite 6.3, Vitest 4.0, React 18,
Next.js 15.

## Checklist

Run once per project. Each row: what to look at → what "OK" looks like.

| #   | Check                     | Where                                    | OK when                                                                                     |
| --- | ------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------- |
| 1   | Vite-based framework      | `package.json`, `.storybook/main.*`      | `@storybook/nextjs-vite` or `@storybook/react-vite`; `@storybook/nextjs` (webpack) is deprecated                      |
| 2   | CSF 4 main config         | `.storybook/main.*`                      | `export default defineMain({...})` imported from `@storybook/<framework>/node`              |
| 3   | `.test()` enabled         | `.storybook/main.*`                      | `features: { experimentalTestSyntax: true }`                                                |
| 4   | CSF 4 preview             | `.storybook/preview.*`                   | `export default definePreview({...})` imported from `@storybook/<framework>`                 |
| 5   | Vitest addon              | `package.json`, `.storybook/main.*`      | `@storybook/addon-vitest` installed and listed in `addons`                                  |
| 6   | Vitest project            | `vitest.config.*`                        | a `test.projects` entry using `storybookTest()` with browser mode (Playwright, Chromium)    |
| 7   | Test script               | `package.json` `scripts`                 | a script running `vitest --project=storybook` — note its name (`test-storybook`, `test:storybook`, …) |
| 8   | Preview import path       | existing `*.stories.tsx`                 | one consistent path to `.storybook/preview` — reuse it in new files                         |

Record the test command (#7) and the preview import path (#8) — the skill uses both later.

## Reference shapes

### `.storybook/main.ts`

```ts
import { defineMain } from "@storybook/nextjs-vite/node";

export default defineMain({
  framework: "@storybook/nextjs-vite",
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-vitest"],
  features: {
    experimentalTestSyntax: true, // enables Story.test()
  },
});
```

Swap `nextjs-vite` for `react-vite` outside Next.js. Keep the project's own `stories` globs.

### `.storybook/preview.tsx`

```tsx
import { definePreview } from "@storybook/nextjs-vite";
import addonA11y from "@storybook/addon-a11y";

export default definePreview({
  addons: [addonA11y()], // official addons: default import, called
  parameters: {
    nextjs: { appDirectory: true }, // App Router projects — needed for next/navigation
  },
  decorators: [
    /* global providers, e.g. (Story) => <ThemeProvider><Story /></ThemeProvider> */
  ],
});
```

- `definePreview` lives **only** here, never in a story file.
- Community addons are imported as a whole module (`import * as addonX from "..."`) and called.
- Global module mocks (`sb.mock(import(...), { spy: true })`) are registered in this file.

### Vitest project (`vitest.config.ts`)

Installed and wired by `npx storybook add @storybook/addon-vitest`. The shape it produces:

```ts
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  test: {
    projects: [
      {
        extends: true,
        plugins: [storybookTest({ configDir: path.join(dirname, ".storybook") })],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            provider: playwright({}),
            headless: true,
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
```

Do not hand-write this file when the addon command can generate it for the installed versions.
`test.workspace` / `vitest.workspace.*` files become `test.projects`.

Requirements: Vitest ≥ 4.0, Playwright Chromium binaries, MSW ≥ 2 if MSW is used. When the
project already has a unit-test project in the same config, add this one next to it — never replace
it.

**Setup file.** `addon-vitest` applies the preview and addon annotations itself, so the Storybook
project needs no setup file for them. In that project's setup file only, remove
`setProjectAnnotations` calls (11 throws `SB_ADDON_VITEST_0002`; a unit-test project that renders
portable stories without the addon still needs them) and `beforeAll(preview.composed.beforeAll)`; delete the file and its
`setupFiles` entry when nothing else is left. `npx storybook automigrate vitest-setup-file` handles
the `setProjectAnnotations` case. Module mocks and seeding stay in the setup file. If it seeds data
the preview also seeds at load, keep `import "<preview path>";` above the seeding.

### TypeScript and docgen

Server-side docgen is on by default: remove `typescript.reactDocgen` / `typescript.check` from
`main.ts` on Vite frameworks. It needs TypeScript 5.9 or 6; TypeScript 7.0 has no API for it. To keep
`tsc` 7, alias the packages in every workspace that shares the install, then check `npx tsc -v`:

```json
{
  "devDependencies": {
    "@typescript/native": "npm:typescript@^7.0.2",
    "typescript": "npm:@typescript/typescript6@^6.0.2"
  }
}
```

Native attributes that only have a default in the component can drop out of the args table; add them
back through `argTypes` when the Controls matter.

### Renamed options

| Old                                        | Storybook 11                    |
| ------------------------------------------ | ------------------------------- |
| `tags.<name>.excludeFromDocsStories`       | `tags.<name>.hideFromAutodocs`  |
| `tags.<name>.excludeFromSidebar`           | `tags.<name>.hideFromSidebar`   |
| `parameters.options.storySort` in preview  | `storySorts: [...]` in `main`   |

### Test script

```json
{
  "scripts": {
    "test-storybook": "vitest --project=storybook"
  }
}
```

Use the name the project already has. Scope a run to one file with
`npx vitest --project=storybook path/to/component.stories.tsx` (add `--run` to skip watch mode).

### Preview import path

Story files import the preview object, and the path must not break when files move. In order of
preference:

1. Whatever existing stories already use — consistency beats preference.
2. A `package.json` subpath import (Storybook's recommendation):
   ```json
   { "imports": { "#*": ["./*", "./*.ts", "./*.tsx"] } }
   ```
   → `import preview from "#.storybook/preview";`
3. A tsconfig / Vite alias already defined for the project root (e.g. `~/*`) →
   `import preview from "~/.storybook/preview";` (the form used in this skill's examples).

Never a deep relative path (`../../../.storybook/preview`).

## Fixing gaps

- Propose the exact diff for each failing check and apply it only after the user accepts. Running
  as a subagent: report the failing checks, do not edit.
- No Storybook at all → stop; the install (`npm create storybook@latest`) is the user's call.
- Storybook below 11 → `npx storybook@latest upgrade` (below 10, upgrade to 10 first). It is a
  project-wide change: propose it, never run it unasked. `@storybook/test-runner` is not supported
  on 11; use the Vitest addon.
- CSF 3 config (`StorybookConfig` / `Preview` types, `export default config`) → upgrade via
  `migration.md`; `npx storybook automigrate csf-factories` converts config and
  stories together.
- Missing Vitest addon → `npx storybook add @storybook/addon-vitest` (installs, registers, writes
  the Vitest project, offers to install Playwright).
- Missing flag → add `features.experimentalTestSyntax: true` to `defineMain`.
