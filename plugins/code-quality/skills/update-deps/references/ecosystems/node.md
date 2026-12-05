# Node profile

> **Status: verified.**

Covers npm, pnpm, yarn and bun.

## Tool detection

The manifest is `package.json`. Pick the package manager from the lockfile and use it consistently:

| Lockfile                 | Tool |
| ------------------------ | ---- |
| `package-lock.json`      | npm  |
| `pnpm-lock.yaml`         | pnpm |
| `yarn.lock`              | yarn |
| `bun.lock`, `bun.lockb`  | bun  |

## Verification

Read the `"scripts"` block in `package.json` and map each check to what exists. Note the missing ones as "not available" in the report.

| Check      | Look for                                                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Type-check | `type-check`, `typecheck`, `tsc`, or fall back to `npx tsc --noEmit`                                                                             |
| Lint       | `lint`, `eslint`                                                                                                                                 |
| Build      | `build`                                                                                                                                          |
| Tests      | `test`, `test:ci`, `test:unit`. **Disable watch mode** or the run hangs: append `--run` (Vitest), `--watchAll=false` / `--ci` (Jest), or set `CI=true` |

## Outdated

Run the manager's outdated command in JSON form, e.g. `npm outdated --json`. It exits non-zero when anything is outdated, so capture the output anyway. Parse current, wanted and latest for every dependency.

## Apply

Preserve each entry's semver range operator (`^`, `~`, or exact) and its dependency section. One install command for the whole group is fine, **without any section flag**:

```bash
npm install <pkg>@<range> <pkg>@<range>
```

npm keeps each existing package in the section it is already in. `--save-dev` (`-D`) applies to every package in the command and silently moves runtime dependencies to `devDependencies`. With pnpm, yarn or bun, if a flagless command doesn't keep the sections, run one command per section.

Then, before verifying, compare each section's package names with `HEAD`. This must print nothing (repeat for every `package.json` the group touched):

```bash
node -e 'const fs=require("fs");const a=JSON.parse(require("child_process").execSync("git show HEAD:package.json")),b=JSON.parse(fs.readFileSync("package.json"));for(const s of ["dependencies","devDependencies","peerDependencies","optionalDependencies"]){const x=Object.keys(a[s]||{}).sort().join(),y=Object.keys(b[s]||{}).sort().join();if(x!==y)console.log("section changed:",s)}'
```

A printed section means a package moved: roll the group back and re-apply. Type-check, build and tests don't catch this, because a local install includes `devDependencies`. A package that a migration deliberately adds or removes is the only expected difference.

## Rollback

```bash
git checkout -- package.json <lockfile>
```

Then reinstall to restore the tree. In a workspace, restore every `package.json` the group touched.

## Audit

| Tool | Audit                 | Non-breaking auto-fix |
| ---- | --------------------- | --------------------- |
| npm  | `npm audit --json`    | `npm audit fix`       |
| pnpm | `pnpm audit --json`   | `pnpm audit --fix`    |
| yarn | `yarn npm audit --json` | `yarn npm audit fix`, where available |

The auto-fix only moves packages within existing semver ranges, so it needs no confirmation. Anything that needs `--force` goes through the breaking path in SKILL.md.

## Manifest cleanup

Commit subject: `chore(deps): clean up package.json`.

### Dependency sections

For every direct dependency, find who uses it: imports (`git grep -nE "['\"]<pkg>(/[^'\"]*)?['\"]"`), config files and
`scripts`.

| Used by                                                                                       | Section                               |
| --------------------------------------------------------------------------------------------- | ------------------------------------- |
| Code that runs in production, or a build step run where `devDependencies` are not installed   | `dependencies`                        |
| Only tests, stories, linting, formatting, type declarations, release or local tooling         | `devDependencies`                     |
| A library's published code, where the consumer must supply the instance (`react`, a framework) | `peerDependencies` (and dev to build) |

- An app and a published library differ: in a library, `dependencies` is only what the published output imports.
- Check the deploy config (Dockerfile, CI, hosting settings) before moving a build tool out of `dependencies`.
- No import found doesn't mean unused (config strings, CLIs, plugins, peers). Never remove a package here; list
  suspected unused ones in the report.
- If the evidence doesn't settle the section, leave the package and report it.

Move by editing `package.json`, then run the install so the lockfile follows. Resolved versions must not change.

### Overrides

Covers `overrides` (npm, bun), `pnpm.overrides` or `pnpm-workspace.yaml`, and `resolutions` (yarn). Test each entry
**alone**, in a copy, never in the working tree:

```bash
D=$(mktemp -d); git archive HEAD | tar -x -C "$D"; cd "$D"
npm pkg delete 'overrides.<key>'
# delete every lockfile entry ending in node_modules/<overridden package>, or the old resolution stays
node -e 'const fs=require("fs"),l=require("./package-lock.json");for(const k of Object.keys(l.packages))if(k.endsWith("node_modules/<pkg>"))delete l.packages[k];fs.writeFileSync("package-lock.json",JSON.stringify(l,null,2))'
npm install --no-audit --no-fund && npm ls <pkg>; npm audit --json
```

| Result without the entry                                             | Action                                    |
| -------------------------------------------------------------------- | ----------------------------------------- |
| Same resolved versions                                               | Remove                                    |
| Different versions, no new advisory, all checks pass                 | Remove                                    |
| A new advisory, a peer conflict, or type-check/build/tests fail      | Keep, and report why and what unblocks it |

- Copy any untracked env files the build needs into the copy, and run the same checks there on the unchanged copy first.
- Adding or tightening an override has the same lockfile trap: delete the old entry, then confirm with `npm ls`.
- Other managers: the same test with their own lockfile.

## Families

Match by package-name pattern, not a fixed list: new packages join these families over time. Detect others by the same logic (shared scope, shared release cadence, peer-dependency links).

| Theme label          | Packages that move together (patterns)                                                                                                              |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Storybook**        | `storybook`, `@storybook/*`, `eslint-plugin-storybook`, framework addons (`@chromatic-com/storybook`, etc.)                                         |
| **Next.js**          | `next`, `eslint-config-next`, `@next/*` (e.g. `@next/bundle-analyzer`, `@next/mdx`)                                                                 |
| **React**            | `react`, `react-dom`, `@types/react`, `@types/react-dom`: keep all four on the same major                                                           |
| **Vitest**           | `vitest`, `@vitest/*` (`@vitest/coverage-v8`, `@vitest/ui`, `@vitest/browser`)                                                                      |
| **Jest**             | `jest`, `@types/jest`, `ts-jest`, `babel-jest`, `jest-environment-*`                                                                                |
| **Testing Library**  | `@testing-library/*` (`react`, `dom`, `user-event`, `jest-dom`)                                                                                     |
| **Playwright**       | `@playwright/test`, `playwright`, `playwright-core`                                                                                                 |
| **ESLint**           | `eslint`, `@eslint/*`, `eslint-plugin-*`, `eslint-config-*` (except `eslint-config-next` → Next group), `typescript-eslint`, `@typescript-eslint/*` |
| **TypeScript types** | `typescript` + standalone `@types/*` that don't belong to another family (`@types/node`, `@types/lodash`, …)                                        |
| **Tailwind**         | `tailwindcss`, `@tailwindcss/*`, `postcss`, `autoprefixer`                                                                                          |
| **tRPC**             | `@trpc/*`                                                                                                                                           |
| **Prisma**           | `prisma`, `@prisma/*`                                                                                                                               |
| **Firebase**         | `firebase`, `firebase-admin`, `@firebase/*`                                                                                                         |

- `@types/react` and `@types/react-dom` belong to **React**, not generic types: they are version-locked to the React major.
- `eslint-config-next` belongs to **Next.js**, not ESLint: it tracks the Next version.
- A standalone `@types/x` whose runtime package isn't being updated can go in **TypeScript types** on its own.

Lowest-risk groups here are `@types/*` and tooling (types, lint, Tailwind tooling).

## Edge cases

- **Workspaces**: update a dependency consistently across packages and respect the workspace tool.
- **`patch-package` or other patches**: don't clobber custom patches; flag it if a bump invalidates one.
- **Peer-dependency warnings after install**: investigate before verifying. They usually mean a sibling package needs to move into the same group.
