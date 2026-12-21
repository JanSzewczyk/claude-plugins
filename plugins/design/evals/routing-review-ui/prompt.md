---
name: routing-review-ui
description: A natural request that review-ui should pick up, phrased the way a user would actually ask.
tags: [routing]
plugins: ["../.."]
runs: 3
max_turns: 6
timeout_seconds: 300
allowed_tools: [Read, Glob, Grep, Skill]
---

The new invoices screen is done. Before I open the PR, go over its UI and tell me what's off: buttons, states, labels.
