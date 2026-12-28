---
name: frontend-team
description: "Run the frontend team as one flow: architect, developer, tester, reviewer and QA in turn, ending with a verdict, open decisions and rule proposals. Use when a feature or change in a TypeScript or JavaScript project (React or Next.js app, Node service, CLI, library or script) should be planned, built and verified end to end, when existing code should be tested and reviewed, or the user wants a change delivered with independent tests and a review before merge, even without mentioning agents: 'build this feature with the team', 'run the full flow', 'zbuduj to z zespołem', 'zrób pełny flow', 'build it, test it and review it'. Wins over frontend-developer when the request covers building and verifying. NOT for a task whose plan is already approved and handed over by an orchestrator such as SDD (use run-frontend-task), a single step (call that agent) or Python (use python-team)."
allowed-tools: Agent(frontend-team:frontend-architect, frontend-team:frontend-developer, frontend-team:frontend-tester, frontend-team:frontend-reviewer, qa-team:qa-engineer, qa-team:ui-qa-engineer), Read, Glob, Grep, Bash(npm run:*), Bash(npm test:*), Bash(node:*), Bash(npx:*), Bash(pnpm:*), Bash(yarn:*), Bash(lsof:*), Bash(git worktree:*), Bash(git rev-parse:*), TodoWrite, AskUserQuestion, EnterPlanMode, ExitPlanMode
argument-hint: "[feature description | path of existing code to test and review]"
---

# Frontend team flow

Run the architect, developer, tester, reviewer and QA in turn from the main session: subagents
cannot call each other and each starts with an empty context, so what you put in its prompt is
everything it knows. For a one-line fix skip the flow and call `frontend-developer` directly.

**Your first tool call in this skill creates the task list**, before any agent call. Use the
session's task-list tool (`mcp__ccd_turn__update_plan`, otherwise `TaskCreate` and `TaskUpdate`, or
`TodoWrite`); with none, print the list and reprint it after each step:

```
0 variant   → one of full / short / review, named, with the reason
1 plan      → architect: layout, checklist, criteria map, approved by the user (full)
2 build     → developer: code, tests, commit                        (full, short)
3 test      → tester: independent tests, defects as red tests
4 fix       → developer: the defects, in order                      (when any are red)
5 review    → reviewer: verdict and findings table
6 fix again → developer fixes, reviewer re-reviews the changes      (when Changes requested; once)
7 qa        → qa-engineer flows, ui-qa-engineer look and WCAG       (when it can be run)
8 report    → verdict, QA result, open decisions, proposals, not checked
```

One item in progress at a time. A step the variant skips stays on the list as `skipped`, with the
reason; a step waiting for the user says so. After step 3 replace `4 fix` with one item per defect,
after step 5 replace `6 fix again` with one item per finding number.

## 0. Pick the variant

- **full**: a new feature, module, command or page, or a change across features. Steps 0–8.
- **short**: a small change inside an existing feature with a layout to follow. Steps 0, 2, 3, 5, 6,
  7, 8; add 4 when the tester reports defects.
- **review**: existing code to be tested and reviewed as it stands. Steps 0, 3, 4 (when any are
  red), 5, 6, 7, 8; the developer fixes only what the tester and reviewer report.

An open structural decision means full. When unclear, choose full: a skipped architect costs more
than an extra plan step. The variant is never "skip the reviewer".

## The steps

Prompt every agent as in [agent-prompts.md](../../references/agent-prompts.md): the task, the
project path, the previous hand-off verbatim, a time budget, "end with your hand-off and a Proposals
section", and for the tester and the reviewer which pass it is. Gates are in
[step-gates.md](../../references/step-gates.md), limits in [budgets.md](../../references/budgets.md).

1. **Plan.** Enter plan mode (`EnterPlanMode`, unless already in it). Give `frontend-architect` the
   task and project path. When its hand-off lists open decisions, ask them with `AskUserQuestion`
   (up to four per call, the architect's recommendation first, marked "(Recommended)") before the
   plan is shown; rerun the architect once when an answer changes the layout. Write the layout,
   checklist, criteria map and decided decisions into the plan file in full and show it with
   `ExitPlanMode`. Approved: it goes into steps 2 and 3. Rejected: ask what to change, rerun the
   architect once; a second rejection ends the flow. Gate: Plan.
2. **Build.** The task and the approved plan to `frontend-developer`. One run builds and commits.
   Gate: Build.
3. **Test.** The criteria (with the architect's criteria map in full) and the developer's hand-off
   to `frontend-tester`. Gate: Test.
4. **Fix.** The tester's defects table, in order, to the developer. Run the tester's green commands
   yourself. Gate: Fix.
5. **Review.** The developer's latest hand-off, the tester's files and green commands, the diff base,
   first pass, to `frontend-reviewer`. Gate: Review.
6. **Fix again.** Only 🔴 and 🟡 findings; then the reviewer sees what changed, second pass. 🔵
   findings go to the report. Gate: Fix again.
7. **QA.** Check the result from outside, the way it is used: a web app or service (start it once,
   from its dev or start script on a free port, and give the URL), a CLI or script (the command), a
   library (its public entry point). Give `qa-engineer` that and the criteria; it runs them as flows.
   When screens changed, run `ui-qa-engineer` beside it, on the same app and with its own port range
   (see [parallel-agents.md](../../references/parallel-agents.md)), to check them against the design
   and WCAG 2.2 AA. Their failures go to the developer once, as in step 4; then report. When nothing
   can be run, the step is `skipped` with the reason. Gate: QA.
8. **Report.** Open with the reviewer's last verdict, quoted, and the QA results. Then defects and
   findings fixed and open, decisions taken and waiting for the user, follow-ups (collected as in
   [step-gates.md](../../references/step-gates.md)), proposals (below), and what
   was not checked, from every hand-off.

A failed gate is resent once with what is missing; if it fails again, ask the user and do not run the
next step.

## Stop and ask the user

Use `AskUserQuestion`, with the options, when the criteria and a team rule disagree, a step needs a
new runtime dependency, a runtime, language or framework version change or a CI edit, two agents give
opposite findings on the same code, or the second review still has a 🔴 or 🟡.

## Proposals

Agents report rules they find wrong, missing or contradicted under Proposals. Collect them at step 8
as in [proposals.md](../../references/proposals.md): merge duplicates, drop any without evidence,
show one table, change nothing yourself.
