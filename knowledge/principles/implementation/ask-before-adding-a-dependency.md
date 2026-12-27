---
title: Ask the caller before you add a dependency
summary: A new package is a question with its reason and the alternative, never a decision made in passing.
impact: high
---

## Rule

Never add a dependency on your own. Build the change without it, or return the question to the caller with what the package would do, what it replaces and what the change looks like without it.

## Why

A package added for a few lines brings its own updates, security advisories and bundle size, and the people who maintain the project find out from the lockfile.

## Exceptions

A package named by the task or the approved design, or installed by a setup skill your instructions tell you to run, is already approved; list it in the report. A package a loaded rule names is part of setting up a new project, and still a question in an existing one.
