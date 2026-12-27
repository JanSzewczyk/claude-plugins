---
title: List everything a change reaches before you write it
summary: Grep the users of every signature, type, prop, URL or setting you will change; that list is the scope.
impact: high
---

## Rule

Read every file the change goes into whole. For each function, component, export, type, prop, URL or setting whose signature or behaviour will change, grep the repository for its users and open them. Write down the callers, types, exports, config, translations, tests and fixtures that depend on it, and for each one what breaks for a user if you get it wrong. That list is the scope of the change.

## Why

A caller nobody looked for stops working after the merge, because the type checker does not see a URL, a translation key, a config value or a changed meaning behind the same signature.
