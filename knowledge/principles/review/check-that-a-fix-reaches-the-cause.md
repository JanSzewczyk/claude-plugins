---
title: Check that a bug fix repairs the cause and leaves no sibling caller broken
summary: Trace the wrong value to the line that produces it, then grep the other callers.
impact: high
---

## Rule

For a bug fix, trace the wrong value to the line that produces it and check that the fix is there, in the shared code. Grep the other callers and check that none still has the defect.

## Why

A fix in the caller from the bug report turns its test green while every other caller keeps returning the wrong value.
