---
title: Take the first of five options that fully does the job, writing new code last
summary: Not needed, already in the codebase, built in, in an installed dependency, and only then new code.
impact: high
---

## Rule

Go down this list and stop at the first step that fully works:

1. It does not need to exist: leave it out, and name what you left out.
2. The codebase already has it: call it.
3. The language, platform or framework does it in the installed version: use that, unless the project has its own, because a house component beats a native widget.
4. An installed dependency does it: use it.
5. Otherwise write the minimum that works, so a reader gets it at a glance.

## Why

Code written before looking duplicates a helper or a platform feature, and from then on both have to be fixed, tested and kept in step.
