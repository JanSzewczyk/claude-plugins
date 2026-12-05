---
name: routing-knowledge-ingest
description: Turning an outside source into guidelines for the knowledge base should reach knowledge-author, phrased the way a user would ask.
tags: [routing]
plugins: ["../.."]
runs: 3
max_turns: 6
timeout_seconds: 300
allowed_tools: [Read, Glob, Grep, Skill]
---

Make guidelines for our knowledge base from the article in docs/retry-strategies.md.
