---
title: Remove code your change leaves unused, after a grep of the whole tree
summary: Search tests, config and dynamic references too, then delete it in the same change.
impact: medium
---

## Rule

When your change leaves code without a user, delete it in the same change. First grep the whole tree, including tests, config and string or dynamic references, to show that nothing uses it. A use only in its own tests does not count: remove those tests with it.

## Why

Orphaned code looks alive to the next reader, who keeps it compiling, updates it and copies from it.

## Exceptions

A public name or an endpoint with users outside the repository is deprecated first.
