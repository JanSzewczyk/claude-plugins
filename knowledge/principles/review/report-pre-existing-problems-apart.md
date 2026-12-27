---
title: Report problems that were there before the change apart from its findings
summary: They get their own list with a simpler solution and do not change the verdict.
impact: high
---

## Rule

Count as a finding only a problem the change causes or makes reachable. List a problem that was there before under its own heading, with its `path:line` and a simpler solution, and leave it out of the verdict. The same weakness in more than one place is a follow-up instead. For a bug fix, a cause or a sibling caller it leaves broken is a finding against the fix.

## Why

Mixed together, old problems block a change that did not cause them, or the author learns to dismiss the whole list.
