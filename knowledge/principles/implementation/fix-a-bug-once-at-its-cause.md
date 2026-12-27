---
title: Fix a bug once, at its cause, in the shared code
summary: Cite the line that produces the wrong value, grep its callers, and repair it there instead of in one caller.
impact: high
---

## Rule

Find the line that produces the wrong value and cite it as `path:line`; a cause inferred from the symptom is a guess. Grep every caller of the function it is in, then fix the cause once in the shared code. A caller with the same defect is part of the fix. When the cause or such a caller lies outside your task or directories, report it as a question.

## Why

A guard added in the caller the report names leaves its siblings broken, so the same bug comes back from another screen.
