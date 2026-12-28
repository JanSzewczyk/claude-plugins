# python-team

Python API team — four agents for FastAPI services (an architect that decides how an API is structured, a developer that writes Python with its tests, a tester that tests an API from its contract, and a reviewer that checks the result against the rules) and the two flows that run them. The rules they apply come from [**python**](../python/) and [**engineering-rules**](../engineering-rules/), installed with this plugin.

## Contents

### Agents

| Agent                    | Description                                                                                                                                                  |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **python-developer**     | Writes and fixes Python code and its pytest tests under the team rules (preloads `implementation-rules`, `python-rules`, `python-project-rules`, `pytest-rules`; loads `fastapi-rules` for an API and `builder-rules` for test data), then runs Ruff, the type checker and the tests; replaces bad patterns in the functions and classes it edits and returns larger problems as follow-ups |
| **python-architect** | Read-only: places a Python API as domain modules or hexagonal modules, recommends the smallest step and returns a layout plus a hand-off for the developer |
| **python-tester**        | Writes black-box tests from the contract (an API, a module or a CLI): documented statuses, Schemathesis with no check excluded, parallel race tests proved by removing the guard, flakiness and branch coverage; reports defects as failing tests and fixes none |
| **python-reviewer**      | Read-only: runs the project's checks, reviews the code against the team rules, reproduces each finding and returns a verdict with a numbered findings table, pre-existing problems and follow-ups apart from it, and a hand-off per role (preloads `code-review-rules`, `python-rules`, `python-project-rules` and `pytest-rules`; loads `fastapi-rules`, `api-architecture-rules` and `builder-rules` when the code needs them) |

### Team flow

`/python-team` runs this sequence. Subagents cannot call each other, so the main session runs it
and passes each agent's hand-off to the next:

1. `python-architect` — layout and a checklist (cross-cutting pieces, error statuses, guards), shown as a plan for you to approve, edit or reject before anything is built.
2. `python-developer` — implements it with its own tests and ends with a hand-off.
3. `python-tester` — lists the cases from the contract first, then adds only the missing ones to the project's own tests and reports defects as failing tests.
4. `python-developer` — fixes the defects.
5. `python-reviewer` — runs the checks, reviews against the rules and returns a verdict.
6. `python-developer` — fixes the findings. At most two rounds of steps 5–6; open findings are
   reported, not looped on.

Each agent stays in its lane by instruction: the reviewer has no write tools, the tester writes
only in the project's test directory (it proves a guard on a copy of the code outside the project), and neither fixes
what it finds. Skip steps 1 and 3 for a small change inside an existing module. Each agent ends with a Proposals
section (a rule that seems wrong or missing, with evidence); the flow collects them for you to
decide, and nothing is applied automatically.

### Task flow

`/run-python-task` is the same sequence without the planning: the plan, the branch and the pull request
belong to the caller. It builds, tests (one pass), reviews and fixes once, does what the brief says
about commits, push and pull request, and reports files changed, test result, unmet criteria and the
link. It never asks a question, so it works as the implementation flow of an orchestrator such as
SDD, for example `implementation.projects.api: skill:python-team:run-python-task`. Both flows share the
rules in `references/` (prompts, gates, budgets, proposals).

### Extending an agent

Each agent works on its own, in any Python project, and the prompt you give it can add to that:

> "Use python-reviewer to review this branch. Also follow `docs/conventions.md`, and end with a line `Result: PASS` or `Result: FAIL`."

A brief can add acceptance criteria, rule files, commands, protected paths, a time budget, commit
instructions and report lines, or narrow the work. It cannot lift the agent's limits: the reviewer
still edits nothing. The agents know nothing about SDD; `run-python-task` passes the constitution and
the protected paths to them.

### Skills

| Skill                | Invoke with   | Description                                                                                                                  |
| -------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **python-team**      | `/python-team`      | Runs the four agents as one flow (full, lean, short or review) from the main session: hand-offs passed verbatim, stops for decisions, one fix round after review, and a table of the rules the agents propose to change |
| **run-python-task**  | `/run-python-task`  | Runs one already-planned task (a brief from an orchestrator such as SDD, or a task id) through developer, tester and reviewer with no planning and no questions: one tester pass, one fix round, git steps exactly as the brief says, and a short report |

## Installation

```bash
/plugin install python-team@szum-tech
```

Installs **python** and **engineering-rules** as dependencies.

## Migration

Moved from **python** (D33): `python:python-api-architect` is `python-team:python-architect`, `python:python-developer`, `python:python-tester` and `python:python-reviewer` are `python-team:…`, `python:python-api-team` is `python-team:python-team` and `python:run-python-task` is `python-team:run-python-task`. Update `specs/capabilities.yml` in SDD projects.

## Troubleshooting

| Problem | Solution |
| --- | --- |
| An agent reports a rule skill as not installed | Install **python** or **engineering-rules** (`/plugin install python@szum-tech`); both are dependencies and normally install themselves |

## Related Plugins

- [**engineering-rules**](../engineering-rules/) — how the developer approaches a change and how the reviewer judges one
- [**python**](../python/) — the rules these agents apply
- [**qa-team**](../qa-team/) — black-box QA of the running service
