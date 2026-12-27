# engineering-rules

Rules for changing and reviewing production code, in any language or framework. The developer and
reviewer agents of [**frontend-team**](../frontend-team/) and [**python-team**](../python-team/) preload
them; the technology plugins hold what the code itself should look like.

## Contents

### Skills

| Skill | Invoke with | Description |
| --- | --- | --- |
| **implementation-rules** | — (preloaded) | Generated background knowledge for an agent that writes code: list what the change reaches, reuse before writing, take the simplest option that fully works, improve bad patterns in the unit you edit, return larger problems as follow-ups, keep safeguards, fix a bug at its cause, keep comments to a minimum |
| **code-review-rules** | — (preloaded) | Generated background knowledge for an agent that reviews code: read past the diff, prove each finding, judge code by its defect and not by its neighbours, report code and comments that need not exist, keep pre-existing problems and follow-ups apart, propose the smallest fix |

Both are generated from `knowledge/principles/` at the repo root (`conventions/`, `implementation/`,
`review/`). Edit the notes there and run the `knowledge-dev` build; never edit the generated files.

## Installation

```bash
/plugin install engineering-rules@szum-tech
```

**frontend-team** and **python-team** install it on their own.

## Usage

In an agent of your own, preload the skill that fits its role and make this plugin a dependency:

```yaml
skills: implementation-rules
```

## Troubleshooting

| Problem | Solution |
| --- | --- |
| An agent works without these rules | Check that the plugin is installed and enabled (`claude plugin list`), then run `/reload-plugins` |
| A project convention differs from a rule | The project's committed rules win; write the convention in `CLAUDE.md` or `.claude/rules/` |

## Related Plugins

- [**frontend-team**](../frontend-team/) and [**python-team**](../python-team/) — the agents that preload these rules
- [**knowledge-dev**](../knowledge-dev/) — how the notes behind them are written and built
