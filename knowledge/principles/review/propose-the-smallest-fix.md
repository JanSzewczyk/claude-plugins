---
title: Propose the smallest fix that works, and prefer one that deletes code
summary: No new layer, abstraction or config key; name the callers a fix in shared code covers.
impact: high
---

## Rule

Propose the smallest fix that works, and prefer one that deletes code. Never ask for a new layer, framework, abstraction or config key the problem does not need. When the fix belongs in shared code, say so and name the callers it then covers.

## Why

The author usually builds what the review proposes, so an oversized fix turns one defect into a design nobody asked for.
