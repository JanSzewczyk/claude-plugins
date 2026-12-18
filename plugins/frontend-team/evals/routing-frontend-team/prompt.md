---
name: routing-frontend-team
description: A feature request for a Next.js app that asks for it to be planned, built, tested and reviewed, which the frontend-team flow should pick up.
tags: [routing, smoke]
plugins: ["../.."]
runs: 3
max_turns: 6
timeout_seconds: 300
allowed_tools: [Read, Glob, Grep, Skill]
---

Add a settings page to our Next.js App Router app where a signed-in user can change their display name and notification preferences. Plan where it goes first, then build it, have it tested independently and reviewed before I merge, and check the page in the browser.
