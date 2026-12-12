# Node profile

> **Status: verified for npm.** The pnpm, Yarn and Bun commands below were run one by one on throwaway projects (npm 11.20, pnpm 12.29, Yarn 1.22, Yarn 4.19, Bun 1.4), but the whole flow has not been run end-to-end with them. **Never run:** workspaces with any manager, Yarn PnP or zero-install repos through type-check and build, `bun.lockb`, `npm-shrinkwrap.json`, a `packageManager` version that differs from the installed one, release-age gates, patched packages, pnpm 10 or older. If a command fails or behaves differently than described here, say so in the report instead of quietly working around it.

Covers npm, pnpm, Yarn 1 (classic), Yarn 2+ (Berry, with `node_modules` or Plug'n'Play) and Bun.

## Tool detection

The manifest is `package.json`. Decide the manager per project root, in this order:

1. **`packageManager`** in `package.json` (`"pnpm@10.4.1"`, `"yarn@4.6.0"`), or `devEngines.packageManager`. It names the manager and its version.
2. **The lockfile:**

   | Lockfile                                | Tool     |
   | --------------------------------------- | -------- |
   | `package-lock.json`, `npm-shrinkwrap.json` | npm   |
   | `pnpm-lock.yaml`                        | pnpm     |
   | `yarn.lock` starting `# yarn lockfile v1` | Yarn 1 |
   | `yarn.lock` with a `__metadata:` block, or `.yarnrc.yml` | Yarn Berry |
   | `bun.lock`, `bun.lockb`                 | Bun      |

3. **No lockfile and no `packageManager`:** ask which manager the project uses. Don't create a lockfile by guessing.

- **Several lockfiles at the root,** or a lockfile that contradicts `packageManager`: stop and ask which one is real. Never delete the other.
- **Run the pinned version.** Check `<tool> --version` against `packageManager`. A different major changes lockfile format and behaviour: say so and ask before continuing (Corepack, where installed, runs the pinned version; Node 25+ no longer ships it).
- **Yarn Berry:** `nodeLinker` in `.yarnrc.yml` decides the layout. Without it, or with `pnp`, there is no `node_modules`: run every binary through `yarn <bin>`. Committed `.yarn/cache` means zero-installs; its zip files are part of each change.
- **Bun:** `bun.lockb` is the binary lockfile of Bun before 1.2. Keep it; don't migrate it to `bun.lock` unasked.
- **Workspaces:** `workspaces` in `package.json` (npm, Yarn, Bun) or `packages` in `pnpm-workspace.yaml`.

| Tool       | Install from lockfile                    | Run a script / a binary          | Workspaces                                  |
| ---------- | ---------------------------------------- | -------------------------------- | ------------------------------------------- |
| npm        | `npm ci`                                 | `npm run <s>` / `npx <bin>`      | `--workspaces`, `-w <name>`                 |
| pnpm       | `pnpm install --frozen-lockfile`         | `pnpm run <s>` / `pnpm exec <bin>` | `-r`, `--filter <name>`                   |
| Yarn 1     | `yarn install --frozen-lockfile`         | `yarn run <s>` / `yarn <bin>`    | `yarn workspace <name> <cmd>`               |
| Yarn Berry | `yarn install --immutable`               | `yarn run <s>` / `yarn <bin>`    | `yarn workspaces foreach -A <cmd>`          |
| Bun        | `bun install --frozen-lockfile`          | `bun run <s>` / `bunx <bin>`     | `--filter <name>`, `-r` (`outdated`)        |

## Verification

Read the `"scripts"` block in `package.json` and map each check to what exists. Run them through the manager's `run`. Note the missing ones as "not available" in the report.

| Check      | Look for                                                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Type-check | `type-check`, `typecheck`, `tsc`, or fall back to `tsc --noEmit` through the manager's binary runner (table above)                                |
| Lint       | `lint`, `eslint`                                                                                                                                 |
| Build      | `build`                                                                                                                                          |
| Tests      | `test`, `test:ci`, `test:unit`. **Disable watch mode** or the run hangs: append `--run` (Vitest), `--watchAll=false` / `--ci` (Jest), or set `CI=true`. `bun test` doesn't watch unless asked |

## Outdated

Collect current, in-range and latest for every direct dependency. The commands differ in what they report:

| Tool       | Command                                   | Notes                                                                                                   |
| ---------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| npm        | `npm outdated --json`                     | `wanted` is the newest version in range. Exits 1 when anything is outdated                              |
| pnpm       | `pnpm outdated --format json`             | `wanted` is the **locked** version, not the newest in range: work that out from the registry. Exits 1   |
| Yarn 1     | `yarn outdated --json`                    | NDJSON: read the line with `"type":"table"`. Exits 1                                                    |
| Yarn Berry | no `outdated` command                     | Current: `yarn info --name-only --json`. Latest: `yarn npm info <pkg> --fields version --json`. In range: `--fields versions` |
| Bun        | `bun outdated`                            | Table only, no JSON. `Update` is the newest in range. Exits 0                                           |

Capture the output even when the exit code is non-zero. With workspaces add the recursive flag (`pnpm outdated -r`, `bun outdated -r`, `npm outdated --workspaces`).

**Release-age gate:** with a minimum release age (`minimumReleaseAge` in `pnpm-workspace.yaml` or `bunfig.toml`, `npmMinimalAgeGate` in `.yarnrc.yml`), the target is the newest version the gate allows. Yarn 4.19 applies a one-day gate even when unset (`yarn config get npmMinimalAgeGate` prints `1440`). Never pass a flag that bypasses it, such as `yarn up --no-time-gate`.

## Apply

Preserve each entry's semver range operator (`^`, `~`, or exact) and its dependency section. One command for the whole group, with an explicit range per package and **without any section flag**:

| Tool       | Command                                  |
| ---------- | ---------------------------------------- |
| npm        | `npm install <pkg>@<range> …`            |
| pnpm       | `pnpm update <pkg>@<range> …`            |
| Yarn 1     | `yarn upgrade <pkg>@<range> …`           |
| Yarn Berry | `yarn up <pkg>@<range> …`                |
| Bun        | `bun add <pkg>@<range> …`                |

Each of these keeps a package in the section it is already in. A section flag (`-D`, `--save-dev`, `--dev`) applies to every package in the command and moves runtime dependencies to `devDependencies`. Bun reorders the keys of the section it touches; that diff is noise, not a move.

Don't rewrite these specifiers; update their source instead:

| Specifier                                  | What to do                                                                                                        |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `catalog:`, `catalog:<name>`               | pnpm: `pnpm update` writes the catalog in `pnpm-workspace.yaml`, while `pnpm add` replaces `catalog:` with a plain range. Yarn Berry: `yarn up` **replaces `catalog:` with a plain range**, so edit `catalog` in `.yarnrc.yml` and run `yarn install`. Bun: `bun update` leaves the catalog unchanged, so edit `workspaces.catalog` in `package.json` and run `bun install` |
| `workspace:`, `link:`, `file:`, git URLs   | Leave them. They are not registry versions                                                                        |
| `npm:<name>@<range>` aliases               | Keep the alias and change only its range: `<alias>@npm:<name>@<range>`                                            |
| `patch:` (Yarn), entries in `patchedDependencies` (pnpm, Bun) | A bump can break the patch: see Edge cases                                    |

Then, before verifying, compare each section's package names with `HEAD`. This must print nothing (repeat for every `package.json` the group touched):

```bash
node -e 'const fs=require("fs");const a=JSON.parse(require("child_process").execSync("git show HEAD:./package.json")),b=JSON.parse(fs.readFileSync("package.json"));for(const s of ["dependencies","devDependencies","peerDependencies","optionalDependencies"]){const x=Object.keys(a[s]||{}).sort().join(),y=Object.keys(b[s]||{}).sort().join();if(x!==y)console.log("section changed:",s)}'
```

A printed section means a package moved: roll the group back and re-apply. Type-check, build and tests don't catch this, because a local install includes `devDependencies`. A package that a migration deliberately adds or removes is the only expected difference.

## Rollback

Restore every file the group touched, then reinstall from the lockfile (Tool detection table):

```bash
git checkout -- package.json <lockfile>
```

Also restore, where they exist: `pnpm-workspace.yaml` (pnpm catalogs and overrides), `.yarnrc.yml`, `.pnp.cjs` and `.pnp.loader.mjs` (Yarn PnP), and `.yarn/cache` with `git clean -fd -- .yarn/cache` for zips the group added (zero-installs). In a workspace, every `package.json` the group touched.

## Audit

| Tool       | Audit                                      | Exit code                         | Non-breaking auto-fix                                                       |
| ---------- | ------------------------------------------ | --------------------------------- | --------------------------------------------------------------------------- |
| npm        | `npm audit --json`                         | 1 on findings                     | `npm audit fix`                                                             |
| pnpm       | `pnpm audit --json`                        | 1 on findings                     | `pnpm audit --fix update`                                                   |
| Yarn 1     | `yarn audit --json` (NDJSON)               | bitmask of severities, non-zero on findings | none                                                              |
| Yarn Berry | `yarn npm audit --all --recursive --json` (NDJSON) | 1 on findings             | none                                                                        |
| Bun        | `bun audit --json`                         | 1 on findings                     | `bun audit fix` (preview with `--dry-run`)                                  |

- `npm audit fix` and `bun audit fix` stay within existing ranges, so they need no confirmation. `bun audit fix` does edit `package.json` when an exact pin has to move: treat that entry as a breaking bump.
- `pnpm audit --fix` **without** `update` writes `overrides` into `pnpm-workspace.yaml`; don't use it as the safe fix. `--fix update` re-resolves the lockfile and also raises lower bounds in `package.json` (`^4.17.0` → `^4.18.1`, same major) and reformats it: show that diff in the report.
- Yarn has no auto-fix. Fix a vulnerable transitive package by updating its direct parent, or treat it as a breaking change.
- Anything that needs `npm audit fix --force`, `bun audit fix --latest` or a new override goes through the breaking path in SKILL.md.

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

| Tool       | Where overrides live                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------ |
| npm        | `overrides` in `package.json`                                                                          |
| pnpm       | `overrides` in `pnpm-workspace.yaml`. pnpm 11+ ignores the `pnpm` field of `package.json`, so a leftover `pnpm.overrides` is dead config: report it and move it to `pnpm-workspace.yaml` in this commit |
| Yarn 1, Berry | `resolutions` in `package.json`                                                                     |
| Bun        | `overrides` or `resolutions` in `package.json`                                                         |

Test each entry **alone**, in a copy, never in the working tree:

```bash
D=$(mktemp -d); git archive HEAD | tar -x -C "$D"; cd "$D"
# remove the one entry, then make the lockfile forget the old resolution (table below)
<install>; <list where the package resolves>; <audit>
```

Removing the entry is not enough for npm, Yarn 1 and Bun: they keep the overridden version in the lockfile. Delete its lockfile entries first:

| Tool       | Make the lockfile re-resolve                                                                                                    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------- |
| npm        | `node -e 'const fs=require("fs"),l=require("./package-lock.json");for(const k of Object.keys(l.packages))if(k.endsWith("node_modules/<pkg>"))delete l.packages[k];fs.writeFileSync("package-lock.json",JSON.stringify(l,null,2))'` |
| Yarn 1     | `node -e 'const fs=require("fs"),p=process.argv[1],t=fs.readFileSync("yarn.lock","utf8");fs.writeFileSync("yarn.lock",t.split(/\n\n/).filter(b=>!b.split("\n").some(l=>l.replace(/^"/,"").startsWith(p+"@"))).join("\n\n"))' <pkg>` |
| Bun        | `node -e 'const fs=require("fs"),p=process.argv[1],t=fs.readFileSync("bun.lock","utf8");fs.writeFileSync("bun.lock",t.split("\n").filter(l=>!l.includes("\": [\""+p+"@")).join("\n"))' <pkg>` (text `bun.lock` only) |
| pnpm, Yarn Berry | Nothing: removing the entry re-resolves                                                                                   |

List where it resolves with `npm ls <pkg>`, `pnpm why <pkg>`, `yarn why <pkg>` or `bun pm ls --all | grep <pkg>`.

| Result without the entry                                             | Action                                    |
| -------------------------------------------------------------------- | ----------------------------------------- |
| Same resolved versions                                               | Remove                                    |
| Different versions, no new advisory, all checks pass                 | Remove                                    |
| A new advisory, a peer conflict, or type-check/build/tests fail      | Keep, and report why and what unblocks it |

- Copy any untracked env files the build needs into the copy, and run the same checks there on the unchanged copy first.
- Adding or tightening an override has the same lockfile trap: delete the old entry, then confirm where it resolves.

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
| **Bun types**        | `@types/bun`, `bun-types`: move with the Bun version the project runs                                                                               |

- `@types/react` and `@types/react-dom` belong to **React**, not generic types: they are version-locked to the React major.
- `eslint-config-next` belongs to **Next.js**, not ESLint: it tracks the Next version.
- A standalone `@types/x` whose runtime package isn't being updated can go in **TypeScript types** on its own.

Lowest-risk groups here are `@types/*` and tooling (types, lint, Tailwind tooling).

## Edge cases

- **Workspaces**: update a dependency consistently across packages, with the manager's workspace flag (Tool detection table). A shared version in a catalog moves once, for every package.
- **Patched packages** (`patch-package`, `patchedDependencies` in pnpm or Bun, Yarn `patch:`): don't clobber the patch. If a bump changes the patched package's version, the patch must be regenerated for it: flag it and treat the group as needing a decision.
- **Peer-dependency warnings after install**: investigate before verifying. They usually mean a sibling package needs to move into the same group.
- **The manager itself** (`packageManager`, `engines`): not a dependency. Leave it unless the user asks.
- **Lifecycle scripts**: pnpm 10+ and Bun skip dependency install scripts unless allowed (pnpm `allowBuilds`, `onlyBuiltDependencies` before 11; Bun `trustedDependencies`). A new package that needs its script fails at runtime, not at install: report it, never allow it unasked.
