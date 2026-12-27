---
title: Update every caller, type, export and translation in the same change
summary: Work through the list of what the change reaches until nothing on it is out of date.
impact: high
---

## Rule

Finish the change: every caller, type, export, config value, translation, test and fixture on your list of what it reaches is updated in the same change, or named in the report as not done with the reason.

## Why

A half-finished change compiles and ships a missing translation, a stale fixture or a caller that still passes the old value.
