# product-management

Product management — standard PRD and TDD document formats and the rules for turning them into a task breakdown for the team agents.

## Contents

### Skills

| Skill        | Invoke with | Description                                                                                      |
| ------------ | ----------- | ------------------------------------------------------------------------------------------------ |
| **prd-spec** | `/prd-spec` | Standard PRD and TDD document formats, agent mapping rules, task priority ordering, and examples |

## Installation

```bash
/plugin install product-management@szum-tech
```

## Usage

> `/prd-spec` — "break docs/prd-budget-tracker.md into tasks"

The skill reads the documents and returns a breakdown table (task / agent / dependencies / priority).
Run the tasks with the team flows: `/frontend-team` or `/python-team`, or one task at a time with the
agent the table names. The `product-owner` agent was removed in D33: a subagent cannot call another
agent, so the main session and the team flows route the work.

### PRD/TDD templates

- `skills/prd-spec/prd-template.md` — copy and fill in for a new feature PRD
- `skills/prd-spec/tdd-template.md` — copy and fill in for a technical design

### Agent mapping

| Signal                                           | Agent                                |
| ------------------------------------------------ | ------------------------------------ |
| Feature structure, data model, migrations        | `frontend-team:frontend-architect`   |
| UI, forms, styling, Server Actions, API, scripts | `frontend-team:frontend-developer`   |
| Tests from the criteria, stories, E2E            | `frontend-team:frontend-tester`      |
| Performance, bundle analysis                     | `frontend-team:performance-analyzer` |
| Code review checkpoint                           | `frontend-team:frontend-reviewer`    |
| Flows against the running app                    | `qa-team:qa-engineer`                |
| Look, responsive layout, WCAG 2.2 AA             | `qa-team:ui-qa-engineer`             |
| Python (FastAPI) services                        | the `python-team` agents             |

## Related Plugins

- [**frontend-team**](../frontend-team/) — frontend agents and flows
- [**python-team**](../python-team/) — Python API agents and flows
- [**qa-team**](../qa-team/) — QA agents
