---
name: routing-szum-tech-design-system
description: A natural request that szum-tech-design-system should pick up, phrased the way a user would actually ask.
tags: [routing]
plugins: ["../.."]
runs: 3
max_turns: 6
timeout_seconds: 300
allowed_tools: [Read, Glob, Grep, Skill]
---

Which component from our UI library should I use for a slide-out panel with filters, and what props does it take?
