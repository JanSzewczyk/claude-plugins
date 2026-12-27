---
title: Keep comments few and short: only a reason the code cannot show
summary: Code that explains itself gets no comment; rename or simplify unclear code first; one line is the norm.
impact: high
---

## Rule

Write no comment on code that explains itself. When code is unclear, first simplify it or give it a better name. Comment only what is still invisible, a hidden constraint, a subtle invariant or a workaround, in one line where possible. When you change a unit, delete the comments in it that only repeat the code.

## Why

Comments that narrate the code go stale at the next edit and then contradict it, and their volume hides the few that warn about something real.

## Incorrect

```ts
// Get the active users from the list of users
const activeUsers = users.filter((user) => user.isActive);
// Set the timeout for the parser. We use 30 seconds here because it was
// observed that the parser can take a long time and we want to be safe.
const timeoutMs = 30_000;
```

## Correct

```ts
const activeUsers = users.filter((user) => user.isActive);
/** The upstream parser aborts after 25 s. */
const timeoutMs = 30_000;
```

## Exceptions

Documentation the project's rules ask for (public API docs, docstrings), licence headers and tool directives stay; keep them as short as the convention allows.
