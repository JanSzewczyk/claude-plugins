# qa-team

QA team for any stack — two agents that test the running application from the outside. `qa-engineer` runs flows (web, HTTP API, CLI, library) and reports pass or fail per flow; `ui-qa-engineer` checks screens against the design, at mobile, tablet and desktop widths, and against WCAG 2.2 AA. Neither fixes what it finds. The skills they use (`playwright-cli`, `accessibility-audit`) come from [**testing**](../testing/), installed with this plugin.

## Contents

### Agents

| Agent              | Description |
| ------------------ | ----------- |
| **qa-engineer**    | Runs a given list of flows and checks — or builds one from the spec — against the running app (web, API, CLI, library) and reports pass/fail per flow with what to fix |
| **ui-qa-engineer** | Screenshots each changed screen and state at 375, 768 and 1280 px, compares them with the mockup, design file or design system, and runs a WCAG 2.2 AA pass (axe, keyboard, focus, labels, contrast, target size, zoom, reduced motion); each finding cites the reference or a success criterion |

## Installation

```bash
/plugin install qa-team@szum-tech
```

Installs **testing** as a dependency. **frontend-team** depends on this plugin and runs both agents as the QA step of its flow.

## Usage

> "Use qa-engineer to test the invoice export" — it finds the spec, picks the most important flows, runs them and reports each one
> "Use qa-engineer to run the checklist in `docs/qa/checkout.md` against http://localhost:3000" — it runs exactly those flows
> "Use ui-qa-engineer to compare the new settings page with the mockup in `docs/design/settings.png`" — screenshots, differences and WCAG findings per screen

### qa-engineer

**Input:** the flows and checks, or a path or link to where they are (test plan, acceptance criteria, issue, PR), or just the feature to test with how to start it. With no flows given it builds a short list of the most important ones from the spec, OpenAPI, README or the app itself, and names its source.

**Surfaces:** web through `playwright-cli`, API through `curl`, CLI through its command line, library through a throwaway script. Every artifact (snapshots, screenshots, scripts, logs) goes to a temp directory, never into the repository; tests are written into the project only when asked.

**Report:** first line `Result: PASS | FAIL | SKIPPED`, then a table of every flow (pass, fail, flaky, not run) with evidence, a "To fix" list with reproduction steps, and what was not checked. `SKIPPED` means the app or the tools were unavailable, so some or all flows could not be judged; a run with no failure but unrun flows is also `SKIPPED`, never `PASS`.

#### Use in SDD

The agent knows nothing about SDD; it fits the extra-check contract of `/sdd:review` (an agent returning `PASS | FAIL | SKIPPED`). In `specs/capabilities.yml`:

```yaml
review:
  checks: [agent:qa-team:qa-engineer]
```

- `/sdd:review` briefs the check with the spec's acceptance criteria, the touched projects and how to start the app — these are the flows to run.
- Each project needs a `dev` command in the constitution's §2 table, otherwise the app cannot be started and the check returns `SKIPPED`.
- Install `qa-team@szum-tech` in the project. `FAIL` blocks READY and cannot be accepted; `SKIPPED` never blocks.

### ui-qa-engineer

**Input:** the app's URL (or how to start it), the screens or changed routes, and the reference: a mockup, a design link, screenshots or the spec's UI section. With no reference, the design system and the rest of the app are the baseline.

**Report:** first line `Result: PASS | FAIL | SKIPPED`, then a table per screen, state and width with the visual and accessibility result and a screenshot path, and numbered findings (🔴 a WCAG A/AA failure or broken layout, 🟡 differs from the reference, 🔵 polish). It never edits the application. It fits `/sdd:review` the same way: `checks: [agent:qa-team:ui-qa-engineer]`.

## Migration

`testing:qa-engineer` is now `qa-team:qa-engineer` (D33). Update `review.checks` in `specs/capabilities.yml`.

## Troubleshooting

| Problem | Solution |
| --- | --- |
| An agent returns `SKIPPED` | The app did not start or `playwright-cli` is missing — give it the start command and URL, or run `playwright-cli install-browser` |

## Related Plugins

- [**testing**](../testing/) — `playwright-cli` and `accessibility-audit`, which these agents use
- [**frontend-team**](../frontend-team/) — runs both agents as the QA step of its flow
