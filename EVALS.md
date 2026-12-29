# Eval suites

Every plugin in this marketplace carries an `evals/` directory with cases that measure whether its
skills actually fire on natural requests. They are run with `claude plugin eval`, the native
harness — not a home-grown script.

A skill that never triggers is indistinguishable from a skill that does not exist. That is the
failure this suite is here to catch, and it is invisible to `claude plugin validate`, to
the `/marketplace-creator` audit, and to reading the Markdown.

## Status

`claude plugin eval` is in **early access**. The subcommand is compiled into current builds and
appears in `claude plugin --help`, but running it is gated per organization: when the gate is
closed both `eval` and `eval init` print `` `plugin eval` is currently in early access `` and exit
1.

The gate is open for this account: the `evals/nextjs-agents` cases ran on 2026-11-30 and
`routing-knowledge-ingest` on 2026-12-14 (3/3, Claude Code 2.1.309). Most other cases have not run
yet. Treat a case's first run as a shakedown of the case itself: expect to adjust prompts that turn
out to be ambiguous, and `max_turns` where a case runs out of room.

Enablement arrives automatically on first-party clients after `claude update` and a fresh session.
Clients that route through Bedrock, Vertex, an LLM gateway, or a custom `ANTHROPIC_BASE_URL` — and
any client with `DISABLE_TELEMETRY`, `DO_NOT_TRACK`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` or
`DISABLE_GROWTHBOOK` set — need an enablement environment variable instead, obtained through
early-access onboarding.

## Layout

```
plugins/<plugin>/evals/
  routing-<skill>/
    prompt.md                     the request, phrased as a user would actually phrase it
    graders/routes-to-<skill>.md  a tool_used grader asserting the Skill call happened
  <outcome-case>/
    case.yaml                     everything, including context.scaffold_script
    fixture.sh                    builds the sandbox state the case needs
```

Two kinds of case:

- **Routing cases** — one per skill, in every plugin, except `user-invocable: false` knowledge
  skills (`implementation-rules`, `code-review-rules`, `ui-test-rules`, `storybook-rules`, `builder-rules-ts`,
  `builder-rules`): agents preload them and no user
  request should route to them, so there is nothing to route. The prompt never names the skill, never
  quotes its description, and never says "use the X skill": it is the request a user would type
  before knowing the skill exists. The single grader is deterministic and free (`tool_used` on
  `Skill`), so a full routing sweep costs agent runs and no judge calls.
- **Outcome cases** — fewer, and only where the artifact is worth grading. They scaffold a fixture,
  let the skill work, then grade what it produced. `plugins/plugin-dev/evals/marketplace-creator-reports-drift/`
  is the worked example: a mini-marketplace with four planted defects, graded on whether the
  report names all four. `plugins/skill-dev/evals/skill-audit-reports-authoring-defects/` is the second: a deliberately
  badly-authored skill with six planted defects, graded on whether the report names all six **and**
  on whether the audited skill is still untouched afterwards — the audit proposes edits, it does
  not make them, and that is asserted rather than assumed. `plugins/react/evals/create-stories-portal-dialog/`
  grades a story file for a component whose dialog renders through a portal against the rules
  `create-stories` receives from `knowledge/`; run it before and after changing those rules.
`plugins/design/evals/quality/` and `quality-no-lint/` build eight screens with `@szum-tech/design-system`, one of
them a trap that asks for a component the system lacks; `verify-runs.mjs` adds the `tsc`, `ds:check` and
consistency checks the harness cannot run. How to run them: `plugins/design/evals/QUALITY.md`.

Every case is tagged `routing` or `outcome`; roughly a third are additionally tagged `smoke` — the
cheap subset CI runs.

## Running them

```bash
# every case in one plugin
claude plugin eval plugins/nextjs

# the cheap subset, one run each, no baseline arm — a pilot
claude plugin eval plugins/nextjs --tag smoke --runs 1 --ablation none

# one case, while you are iterating on its prompt
claude plugin eval plugins/typescript --case routing-devlogs
```

Results land in `plugins/<plugin>/evals/results/<timestamp>/` (`aggregate-result.json` plus an
HTML report). Add `--no-publish` to keep the report local.

**The outcome cases need two extra grants**, because their fixtures write files and the skills
shell out to node:

```bash
claude plugin eval plugins/plugin-dev \
  --case marketplace-creator-reports-drift \
  --scaffold \
  --allow-tools Write "Bash(node:*)" "Bash(bash:*)"
```

The second one lives in a different plugin, so swap both halves — it takes the same grants:

```bash
claude plugin eval plugins/skill-dev \n  --case skill-audit-reports-authoring-defects \n  --scaffold \n  --allow-tools Write "Bash(node:*)" "Bash(bash:*)"
```

`--scaffold` runs author-supplied bash as you. It is off by default for good reason — only pass it
for cases in this repo, which you can read.

## Agent knowledge cases

`evals/nextjs-agents/` at the repo root holds cases that hand a task to `frontend-team:frontend-developer` and
grade the files it writes against the team rules (env, server actions, logging, and in `agent-detail-page`
a page with a client component). They measure what
an agent's preloaded and on-demand knowledge skills change (D30), so they live outside any plugin:
a case can load only plugins inside the directory the eval runs against, and nextjs needs react,
typescript, testing and design loaded too. Run from `plugins/nextjs`, a case loads nextjs alone and
the plugin fails with `dependency-unsatisfied` (seen 2026-11-30 on Claude Code 2.1.309), which also
affects the routing cases there. Run them against the repo,
on Sonnet, and compare two commits by running each from its own worktree:

```bash
claude plugin eval . --eval-dir evals/nextjs-agents --runs 3 -j 3 --model sonnet \
  --scaffold --ablation none --allow-tools Write Edit --no-publish
```

The trace shows the subagent's tool calls too, including each `Skill` it loads.

`agent-ui-tests` hands `frontend-team:frontend-tester` one component and grades a story file and a
component test, the two layers that `ui-test-rules` is shared by. Read it per grader, not by the mean:
`story-dialog-never-through-canvas` is a test that always passes. On 2026-12-27 (Sonnet, n=15 each
side of the `ui-test-rules` split, D24) the mean was 0.98 both times and neither side had that defect.

`agent-detail-page` grades decisions that only `nextjs-rules` and `react-rules` hold, so its score drops
when the agent does not load them. To see what a missed load costs, run a control with the Skill tool
removed:

```bash
claude plugin eval . --eval-dir evals/nextjs-agents --case agent-detail-page --runs 3 -j 3 \
  --model sonnet --scaffold --ablation none --no-publish --allow-tools Write Edit --disallow-tools Skill
```

On 2026-12-26 (Sonnet, Claude Code 2.1.309) the code graders scored 1.00 with the rules (n=5) and 0.30
in the control (n=3). Its two `loaded-*` graders count attempted `Skill` calls, so they pass in the control
too, where every call returns an error; read them only in a normal run.

## The baseline arm

Naming a plugin (rather than a path) turns on `--ablation with-without` by default: each case runs
twice, once with the plugin and once with nothing loaded, and the report shows the delta.

For routing cases the delta is the entire point — but note the harness's rule: a `tool_used` grader
on `Skill` with no explicit `arm` is treated as a plugin-fired indicator and is **excluded from the
score in both arms**. Since routing cases have exactly one grader and it is that grader, the
"every grader is with-only" exception applies and they are scored normally. If you add a second
grader to a routing case, re-read that rule before trusting the number.

## Writing a new case

1. `claude plugin eval init` from the plugin root runs an interview and writes the files. With the
   gate closed, copy an existing case instead — they are four lines of frontmatter and a sentence.
2. **Write the prompt as a user, not as an author.** If the prompt contains the skill's name, its
   trigger words, or a phrase lifted from its `description`, the case proves nothing.
3. Keep `runs: 3`. A single run against a non-deterministic agent is noise, not a measurement.
4. Prefer deterministic graders. Use `llm` only for bounded output, and write the rubric as
   concrete checkable claims — the judge is a small fast model by default.
5. Grade the outcome *and* the mechanism: what the skill produced, plus a `tool_used` assertion
   that it was the skill that produced it.

## CI

`.github/workflows/validate.yml` has an `evals` job, one matrix leg per plugin with an `evals/`
folder (the `eval-plugins` job lists them at run time, so a new plugin joins on its own), running
the `smoke` tag with pinned models. It is `workflow_dispatch`-only: the harness is gated and each run costs
real API spend, so it is not wired to push or pull_request. Once early access opens for this
account, switching the trigger is a one-line change.

Routing evals are the one check that needs a model. Whether a plugin loads, installs and fits its
always-on token budget is checked on every push by the `cli` job instead (CLAUDE.md → Validation &
testing); a description cut to fit that budget is exactly the change a routing eval should then
confirm still fires.

Pin `--model` whenever comparing runs over time — otherwise a model rollout looks exactly like a
plugin regression.
