---
title: Branch on a ServiceError's kind flags, never on its message
summary: Decide what to do from isNotFound, isAlreadyExists, isPermissionDenied and isRetryable; messages are for people.
impact: high
applies: [typescript]
---

## Rule

Choose the response to a `ServiceError` from its boolean flags (or its `code`), most specific first, and fall through to one generic branch for everything else.

## Why

A branch on message text breaks silently when someone rewords the message, and one generic branch for every error shows "Something went wrong" for a duplicate name the user could have fixed.

## Incorrect

```ts
const [error, thing] = await createThing(input);
if (error) {
  // log it once here, with the error and the operation's ids
  if (error.message.includes("temporarily")) return showError("Try again");
  return showError("Something went wrong");
}
```

## Correct

```ts
const [error, thing] = await createThing(input);
if (error) {
  // log it once here, with the error and the operation's ids
  if (error.isAlreadyExists) return showError("A thing with this name exists");
  if (error.isRetryable) return showError("Please try again in a moment");
  return showError("Could not create the thing");
}
```
