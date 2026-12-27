---
title: Report a bad pattern outside the units you change, with a simpler solution
summary: Leave it as it is and name it: path:line, what is wrong, and the simpler way.
impact: medium
---

## Rule

Leave weak code outside the functions, classes and components you change as it is. Report each case with its `path:line`, what is wrong and the simpler solution you would use.

## Why

A fix in code unrelated to the task hides the real change from its reviewer and can break something nobody tested, while a defect that is seen and not reported is lost.

## Exceptions

Code that shares the cause of the bug you are fixing is part of the fix, within your task and directories.
