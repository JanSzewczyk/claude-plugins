---
title: Replace a bad pattern in the function or component you change with a simpler one
summary: Improve the unit you already edit when the result is simpler and its behaviour stays the same; name it in the report.
impact: high
---

## Rule

When a function, class or component you have to change holds a bad pattern, replace it in the same change, provided the result is simpler, its behaviour and contract stay the same, and a test covers it or you add one. Name each improvement in the report with the reason, and stop at the edge of that unit. Otherwise, including when the fix would change behaviour or you cannot add the test, leave it and report it with its `path:line` and the simpler solution.

## Why

Code nobody improves while working in it only gets worse: every change is built around the weak pattern, and the next one costs more. The unit under edit is the cheapest place to fix it, because it is already read, tested and reviewed.

## Exceptions

Taste is not a bad pattern: name the concrete cost (repeated work, needless state or nesting, a cast that hides a type error). When the pattern belongs to a wider mechanism, return it as a follow-up.
