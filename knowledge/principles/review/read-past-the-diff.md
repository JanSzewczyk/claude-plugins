---
title: Read past the diff: whole files, the users of what changed, what it calls, its tests
summary: A change can break code it does not touch; open the callers and trace the data before judging.
impact: high
---

## Rule

Read the diff, then each changed file whole. For every function, component, export, type or endpoint whose signature, return value or behaviour changed, grep its users and open them. Read what the changed code calls and the tests that cover it, and trace where the data comes in, what is stored and what goes out.

## Why

The bug is often in a file the diff does not show: a caller that relied on the old return value, or a guard three lines above the hunk.
