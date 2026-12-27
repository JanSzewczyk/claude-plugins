---
title: Cover new risky logic with a test that fails when it breaks
summary: Branches, parsers, money, permission checks, data writes and bug fixes are not finished without one.
impact: high
---

## Rule

Give new risky logic a test that fails when the logic breaks: a branch that changes what a user gets, a parser, a calculation with money, a permission check, a data write or a bug fix. When your task does not let you write tests, name the behaviour in your report so whoever owns the tests covers it.

## Why

Untested risky logic breaks silently in a later change, and the report that called it done gave nobody a reason to look.

## Exceptions

A fix for a bug that costs users little, in a place that is expensive to test, may ship without a test; say so in the report.
