---
title: Return a larger problem or a needed refactoring as a follow-up instead of starting it
summary: Problem, evidence, effect, direction and reach go to the caller; the task stays its own size.
impact: high
---

## Rule

When you meet weak code, in what you change or in a file you opened for it, grep for the same weakness elsewhere. It is a larger problem when it sits in more than one place, belongs to a mechanism several places share, or needs a refactoring to repair. Except for the cause of the bug you are fixing, do not start on it and do not hide it behind a local patch. Finish the task and return one follow-up for it: the problem, its `path:line` evidence, what it costs, the direction you propose and what it would reach. When the task cannot be done well without it, open the report with that.

## Why

A refactoring begun inside a small task ends half done or arrives as a diff nobody can review, and one that is only worked around stays invisible until it causes the next bug.
