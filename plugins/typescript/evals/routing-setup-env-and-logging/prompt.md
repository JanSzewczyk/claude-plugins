---
name: routing-setup-env-and-logging
description: A request to put validated env vars and structured logs into a plain Node service, phrased the way a user would ask, that setup-env-and-logging should pick up.
tags: [routing, smoke]
plugins: ["../.."]
runs: 3
max_turns: 6
timeout_seconds: 300
allowed_tools: [Read, Glob, Grep, Skill]
---

This is a small Node worker in TypeScript that only uses console.log. Give it proper structured logs I can search in production, and check its environment variables at start.
