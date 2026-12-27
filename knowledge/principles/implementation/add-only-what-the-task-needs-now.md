---
title: Add no option, abstraction or feature the task does not need now
summary: No interface with one implementation, factory with one product, pass-through wrapper, unused option or for-later code.
impact: high
---

## Rule

Write no abstraction, wrapper, base class, option, config key or type conversion the task does not use now. An interface with one implementation, a factory with one product and a function that only forwards its arguments all belong here. List what you left out because nobody asked for it.

## Why

Flexibility for a case that never comes is read, tested and worked around in every later change, and when the real second case arrives it usually needs a different shape.

## Exceptions

A boundary or a test builder that the project's or a loaded rule requires, such as a port with one adapter, is needed now.
