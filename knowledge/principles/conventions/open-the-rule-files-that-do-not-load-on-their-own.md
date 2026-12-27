---
title: Open the rule files that do not load on their own
summary: Read the rules of code you only saw in a diff or grep, and the files .coderabbit.yaml or CLAUDE.md point to.
impact: high
---

## Rule

`CLAUDE.md` and `.claude/rules/` files without `paths` load on their own. Open with the Read tool the rule files that do not:

- a `.claude/rules/` file whose `paths` match code you only saw through a diff, `grep` or `git show`;
- a rule file that `.coderabbit.yaml` maps to a changed path (`knowledge_base.code_guidelines`, `reviews.path_instructions`), or that `CLAUDE.md` names for this kind of change.

## Why

A rule with `paths` loads only when a matching file is read, written or edited, and nothing loads the files listed in `.coderabbit.yaml`. Code judged from a diff is then judged without its rules, while the pull-request reviewer applies them.
