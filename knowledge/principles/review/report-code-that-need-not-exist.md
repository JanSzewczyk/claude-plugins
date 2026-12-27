---
title: Report new code that need not exist, and say which kind it is
summary: Unneeded, dead, already there, built in, speculative, near-copies or several jobs in one unit.
impact: high
---

## Rule

Check whether new code has to exist, and name which of these it is:

- **unneeded**: a feature, option, flag or config key the task did not ask for;
- **dead**: nothing reaches it, shown by a grep of the whole tree with tests, config and dynamic references;
- **already there**: the repository has it; give the path;
- **built in**: the language, platform, framework or an installed dependency does it in the installed version, or a new dependency replaces a few lines;
- **speculative**: an interface with one implementation, a factory with one product, a wrapper that only passes calls through;
- **near-copies**: blocks that must change together and will drift;
- **several jobs**: one unit doing unrelated things, judged by job and never by line count.

## Why

Every line that passes review is maintained from then on, and code that works but was never needed is the kind reviewers let through most easily.

## Exceptions

A bad pattern replaced inside a unit the author had to change is not unneeded, and a boundary the project's architecture rules require, such as a port with one adapter, is not speculative. A specialist in one area (security, data, performance, accessibility, tests) leaves this check to the general reviewer, so one problem is not raised twice.
