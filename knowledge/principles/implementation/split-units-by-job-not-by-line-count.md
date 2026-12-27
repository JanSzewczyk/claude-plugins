---
title: Split a function or component by job, never by line count
summary: One job per unit; no helper whose only purpose is to make another function shorter.
impact: medium
---

## Rule

Give each function or component one job, and split it when it does two unrelated ones. Never split to reach a line count, and never extract a helper that exists only to make another function shorter.

## Why

A function cut up by length makes the reader jump through helpers that mean nothing on their own, while one with several jobs cannot be tested or changed without touching all of them.
