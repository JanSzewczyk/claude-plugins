---
title: Report comments the code does not need, with delete or shorten as the fix
summary: Flag narration of self-explanatory code and long comments; keep the ones that give a hidden reason.
impact: medium
---

## Rule

Report new or changed comments that repeat what the code says, and comments longer than the reason they carry. Give the fix: delete it, shorten it to the reason, or rename the code so the comment is not needed. Group them into one finding per file. Leave a comment that states a hidden constraint, an invariant or a workaround.

## Why

Superfluous comments pass review because they look harmless, then go stale and contradict the code they describe.

## Exceptions

Documentation the project's rules ask for, licence headers and tool directives are not findings.
