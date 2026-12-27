---
title: Between two solutions of the same size, take the one that is right on the edges
summary: Compare them on empty, zero, null, the last item, a duplicate, rounding and time zones.
impact: medium
---

## Rule

When two solutions are about equally small, choose by the edges: empty, zero, `null`, the last item, a duplicate, rounding, time zones.

## Why

Both options pass the happy path, so the difference shows up only in production, as a missing last row or a date that is one day off.
