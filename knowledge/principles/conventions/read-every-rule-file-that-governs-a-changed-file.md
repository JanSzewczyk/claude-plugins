---
title: Read every rule file that governs a file you change or judge
summary: Match the changed paths against the project's rule index, .coderabbit.yaml included, and open each match with Read.
impact: high
---

## Rule

Before you write or judge code, list the files involved, new ones included, and open with the Read tool every rule file that governs them. When the repository has a `.coderabbit.yaml`, use it as the index: `knowledge_base.code_guidelines` maps rule files (`files`) to paths (`applyTo`), and `reviews.path_instructions` says what to watch for per path. Without it, a rule file governs a file when its `paths` match it, when it has no `paths`, or when `CLAUDE.md` points to it for that kind of change.

## Why

A rule under `.claude/rules/` loads on its own only when you open a matching file, so code read through a diff, `grep` or `git show`, and a file you are about to create, leave you working without its rules. The pull-request reviewer then applies the same rules you never saw.
