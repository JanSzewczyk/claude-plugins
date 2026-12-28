# frontend-team

TypeScript and JavaScript team, from scripts and services to React and Next.js apps — five agents (an architect, a developer, a tester, a reviewer and a performance analyzer) and the two flows that run them. The architect, developer, tester and reviewer preload `typescript-rules`, the developer also `implementation-rules` and the reviewer `code-review-rules` from [**engineering-rules**](../engineering-rules/). The agents load the React, Next.js, test, design and Firestore rules from the technology plugins when the project and the task need them, listing them under **Rules loaded**.

Neither the agents nor the flows are tied to one framework: each decides from the project's `package.json` and
files, and the Next.js and React rules apply only to projects that use them. The plugin keeps the name
`frontend-team`, so existing configuration still works.

## Contents

### Agents

| Agent | Description |
| --- | --- |
| **frontend-architect** | Read-only: places a feature, module or tool in any TypeScript or JavaScript project — folders, interfaces, data flow and data model, in Next.js also pages and the server/client split — and returns a layout, a checklist, a criteria-to-layer map and the open decisions with a recommendation |
| **frontend-developer** | Implements any TypeScript or JavaScript change — scripts, CLIs, libraries, Node services, React and Next.js apps — with its tests and stories, then runs the project's checks. Loads the stack rules from `package.json` and the task rules from what it writes. Replaces bad patterns in the functions and components it edits and returns larger problems as follow-ups |
| **frontend-tester** | Writes independent tests from the acceptance criteria, or for existing code, at the cheapest layer that proves each case (Vitest, React Testing Library, Storybook, Playwright); reports defects as failing tests and fixes none |
| **frontend-reviewer** | Read-only: runs the project's checks, reviews the diff against the rules it loads for the stack and the touched files, reproduces each finding and returns a verdict (*Approve* or *Changes requested*), a findings table, and pre-existing problems and follow-ups apart from it |
| **performance-analyzer** | Read-only: measures a web app (bundle, rendering, data fetching, Web Vitals), a service, a script or a library, and returns a baseline and a fix plan ranked by measured impact |

### Skills

| Skill | Invoke with | Description |
| --- | --- | --- |
| **frontend-team** | `/frontend-team` | Runs the team as one flow (full, short or review): architect with a plan you approve, developer, tester, reviewer with one fix round, and a QA step (`qa-team` agents) on the running app, command or library; ends with the verdict, QA result, decisions and rule proposals |
| **run-frontend-task** | `/run-frontend-task` | Runs one planned task (for example handed over by SDD `/sdd:implement`) through developer, tester and reviewer, with no questions. Set `skill:frontend-team:run-frontend-task` in `specs/capabilities.yml` |

Both flows share `references/` (prompts, gates, budgets, proposals, agents side by side). The
developer writes the tests that go with its code and never reviews its own work: the reviewer starts
from an empty context, has no write tools and reproduces each finding.

## Installation

```bash
/plugin install frontend-team@szum-tech
```

Installs **engineering-rules**, **nextjs**, **react**, **typescript**, **testing**, **design** and **qa-team**. For Firestore rules install **firebase** too; the agents load them when the project depends on `firebase`.

## Usage

**With SDD** — in `specs/capabilities.yml`:

```yaml
implementation:
  projects:
    "@my-org/web": skill:frontend-team:run-frontend-task
review:
  projects:
    "@my-org/web": agent:frontend-team:frontend-reviewer
```

The agents know nothing about SDD. `run-frontend-task` passes the constitution and the protected
paths to them; with `agent:frontend-team:frontend-reviewer` as the review agent, put what SDD expects
back (such as a machine-readable verdict line) and the rule files to follow into the brief.

**Extending an agent** — each agent works on its own, and the prompt you give it can add to that:

> "Use frontend-reviewer to review this branch. Also follow `docs/conventions.md`, and end with a line `Result: PASS` or `Result: FAIL`."

A brief can add acceptance criteria, rule files, commands, protected paths, a time budget, commit
instructions and report lines, or narrow the work. It cannot lift the agent's limits: the reviewer
still edits nothing.

**Whole feature** — `/frontend-team add a settings page where users change their display name`, or
`/frontend-team add a --json output flag to our CLI`

**Single step:**

> "Use frontend-architect to plan where the invoice export goes"
> "Use frontend-developer to create a server action for updating user settings"
> "Use frontend-tester to test the checkout flow against these acceptance criteria"
> "Use frontend-tester to write stories for components/Button.tsx"
> "Use frontend-reviewer to review the changes in features/checkout/"
> "Use performance-analyzer to check the bundle size after adding the chart library"

## Migration

Moved and merged by D33:

| Before | Now |
| --- | --- |
| `typescript:typescript-developer` | `frontend-team:frontend-developer` |
| `typescript:unit-tester`, `react:storybook-tester`, `nextjs:nextjs-tester` | `frontend-team:frontend-tester` |
| `nextjs:code-reviewer` | `frontend-team:frontend-reviewer` |
| `nextjs:performance-analyzer` | `frontend-team:performance-analyzer` |
| `nextjs:run-nextjs-task` | `frontend-team:run-frontend-task` |
| `firebase:database-architect` | `frontend-team:frontend-architect` (loads `firebase-firestore`) |
| `typescript:library-updater` | `code-quality:update-deps` with the package name |

## Troubleshooting

| Problem | Solution |
| --- | --- |
| **Rules loaded** misses `nextjs-rules` in a Next.js app | The agent read the wrong `package.json`; name the app's folder in the prompt |
| An agent reports a rule skill as not installed | Install the technology plugin it names (`nextjs`, `react`, `firebase`), or `engineering-rules` |
| The QA step is `skipped` | Nothing to run was found, or the app's port is taken; give the start command and URL, or the command |
| performance-analyzer shows wrong bundle sizes | Run `npm run build` first to generate fresh build output |

## Related Plugins

- [**engineering-rules**](../engineering-rules/) — how the developer approaches a change and how the reviewer judges one
- [**nextjs**](../nextjs/), [**react**](../react/), [**typescript**](../typescript/), [**design**](../design/) — the rules and procedures these agents load
- [**qa-team**](../qa-team/) — `qa-engineer` and `ui-qa-engineer`, the QA step of the flow
- [**firebase**](../firebase/) — Firestore rules, loaded when the project uses Firestore
