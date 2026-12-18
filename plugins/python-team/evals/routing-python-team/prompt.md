---
name: routing-python-team
description: A request to build a FastAPI endpoint and have it independently tested and reviewed, which the python-team flow should pick up.
tags: [routing, smoke]
plugins: ["../.."]
runs: 3
max_turns: 6
timeout_seconds: 300
allowed_tools: [Read, Glob, Grep, Skill]
---

Our FastAPI service needs a POST /orders endpoint that rejects an order when the product is out of stock. Build it, then have it tested independently and reviewed before I merge.
