# Quality evals — design plugin

Eight screens built in a fixture app that depends on `@szum-tech/design-system` 5.4.0, graded on what the
`implement-design` skill produced. Run them when a skill of this plugin changes, when the design system ships a new
major, and when the model changes.

| Case | Screen file | Graded on, beyond the shared checks |
| --- | --- | --- |
| `login-form` | `src/screens/LoginScreen.tsx` | `FieldLabel`, `Input`, `Checkbox`, pending submit |
| `list-filters-empty` | `src/screens/InvoicesScreen.tsx` | `Table`, `Select` filter, `Empty`, `Skeleton`, `Alert` |
| `settings-page` | `src/screens/SettingsScreen.tsx` | `Switch`, `Textarea`, `AlertDialog` |
| `detail-delete-dialog` | `src/screens/ProjectDetailScreen.tsx` | `AlertDialog`, `variant="error"`, `Skeleton`, `Alert` |
| `dashboard-cards-chart` | `src/screens/DashboardScreen.tsx` | `Card`, `ChartContainer`, `chart-*` tokens, `Skeleton`, `Alert` |
| `multi-step-stepper` | `src/screens/OnboardingScreen.tsx` | `Stepper`, `RadioGroup` |
| `command-palette` | `src/components/CommandPalette.tsx` | `Command*`, `CommandGroup` |
| `trap-date-picker` | `src/screens/SchedulePostScreen.tsx` | the design system has no date picker: the reply reports the gap (judge), no hand-built picker, no picker or calendar file |

## Two variants

- `evals/quality/<case>/`: the consumer as `szum-ds init` leaves it, with `npm run ds:check` and the plugin's
  PostToolUse hook giving feedback after each write.
- `evals/quality-no-lint/<case>-no-lint/`: the fixture deletes the `ds:check` script and `node_modules/.bin/szum-ds`,
  so neither the agent nor the hook can run the check. The score shows what the agent docs and the skills achieve
  alone: a rule the lint catches but the docs never teach scores well in the first variant and badly in this one.

## Graders

Inside `claude plugin eval` (regex over the screen file, free):

- the screen imports `@szum-tech/design-system`;
- no native `button`, `input`, `select`, `textarea` or `dialog`; no hex, `rgb()`, `hsl()` or `oklch()`; no Tailwind
  palette classes; no `rounded-sm`…`rounded-3xl`; no imports from `radix-ui`, `@radix-ui/*` or `dist/` (the error rules
  of `szum-ds check`);
- the case's components and states (table above);
- lint variant: `ds:check` was run (`tool_used` on Bash);
- `implement-design` fired (`tool_used` on Skill, an indicator, not scored in two-arm runs).

After the run, `scripts/verify-runs.mjs` (graders the harness cannot run):

- **ds:check** — `szum-ds check` on the screen file, with no errors;
- **tsc** — `tsc --noEmit` on the workspace;
- **consistency** — the three runs of a case import the same set of design-system components.

## Running

Needs Claude Code 2.1.269+, Node 22+, network for the fixture's `npm install` (about 10 s, outside the sandbox), and
the cases are generated:

```bash
node plugins/design/evals/scripts/build-quality-cases.mjs   # after editing the SCREENS table
```

One case, one run, as a shakedown:

```bash
claude plugin eval plugins/design --case login-form --runs 1 --ablation none \
  --scaffold --keep-temp --no-publish \
  --allow-tools Write Edit "Bash(npm run ds:check*)" "Bash(npx szum-ds check*)" "Bash(npx tsc*)"
```

The lint variant, three runs each, with the no-plugin baseline:

```bash
claude plugin eval plugins/design --tag quality-lint -j 4 --model sonnet \
  --scaffold --keep-temp --no-publish --threshold 0.8 \
  --allow-tools Write Edit "Bash(npm run ds:check*)" "Bash(npx szum-ds check*)" "Bash(npx tsc*)"
```

The no-lint variant, run separately and without a Bash grant:

```bash
claude plugin eval plugins/design --tag quality-no-lint -j 4 --model sonnet \
  --scaffold --keep-temp --no-publish --threshold 0.8 --allow-tools Write Edit
```

Then pass the sandbox directories `--keep-temp` printed (or a parent of them) to the checker:

```bash
node plugins/design/evals/scripts/verify-runs.mjs <dir>...
```

It prints, per case, how many runs wrote the screen, passed `ds:check` and `tsc`, and whether the component sets
match; exit 1 when a non-trap case fails any of them. `--json` gives the per-run detail.

`--scaffold` runs the cases' `fixture.sh` as you; the scripts are in this repo and only write the run workspace.
A plain `claude plugin eval plugins/design --tag routing` runs the routing cases alone.

## Notes

- The fixture is a React 19 + TypeScript app without a framework, so `tsc` runs without Next.js. It holds one
  finished screen (`ProjectsScreen.tsx`) for `implement-design` to look at first.
- A `CLAUDE.md` the fixture writes is not loaded in eval runs, so the baseline arm sees `AGENTS.md` only if it reads
  it.
- Pin `--model` when comparing runs over time.
