---
title: Keep every guard when code is moved, merged or rewritten
summary: Compare the old and new versions line by line for validation, error handling and permission checks.
impact: critical
---

## Rule

When code is moved, merged or rewritten, compare the old and the new version line by line for validation, error handling and permission checks. Every guard the old version had is in the new one, or its removal is stated with the reason.

## Why

A guard lost in a move raises no error: the code still works for good input, and the diff shows a deletion in one file and an addition in another that nobody compares.
