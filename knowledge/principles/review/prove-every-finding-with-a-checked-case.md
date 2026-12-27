---
title: Prove every finding with a concrete case you checked
summary: This input leads to this wrong result at this line, confirmed by re-reading the code. No case, no finding.
impact: critical
---

## Rule

State each finding as a case: this input or situation leads to this wrong result, at the `file:line` that mishandles it. Before you report, re-read those lines and confirm what the finding rests on: the caller exists, the value can really be empty, the branch is reachable.

## Why

A finding built on an assumption sends the author after a bug that cannot happen, and after two of those the real one is ignored too.

## Exceptions

A line that breaks a written rule, the project's or one of the team rules you loaded (these included), needs no failing case: the quoted rule is its evidence.
