---
title: Take behaviour from existing code, and form from the rules and the simplest good solution
summary: Reuse helpers and contracts; do not copy the structure, idiom or defects of the file next door.
impact: high
---

## Rule

Use existing code to learn what the system does and promises, and call the helper, component, service or type that already does the job. Take structure, naming and idiom from the project's rules and from the simplest good way to do the job with the installed versions, which you check in the manifest or lockfile. Never write a line because it is done that way elsewhere.

## Why

Copying the nearby file spreads its weaknesses: the swallowed error, the cast instead of a guard and the query in a loop appear in one more place, and each copy makes the pattern look more like a convention.

## Exceptions

Where files go, public names and contracts follow the project's layout even when you would choose another; a better layout is a follow-up.
