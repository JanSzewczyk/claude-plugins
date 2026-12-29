---
title: Pass a caught error as the error property, with a message that names the operation
summary: log.error("Save budget failed", { error, budgetId }); never error.message in the text and never log.error(error).
impact: high
applies: [typescript, logtape]
sources: [https://logtape.org/manual/levels, https://logtape.org/manual/struct]
---

## Rule

Log a caught value whole, as the property `error`, next to the ids of the operation, under a constant message that names what failed. Do not copy `error.message` or `String(error)` into the message or a property, and do not use the `log.error(error)` overload.

## Why

`error.message` alone loses the stack and the cause, and `log.error(error)` makes the error's own text the message, so the line cannot be found by the operation that failed.

## Incorrect

```ts
} catch (error) {
  log.error(`Save failed: ${(error as Error).message}`);
}
```

## Correct

```ts
} catch (error) {
  log.error("Save budget failed", { error, budgetId });
}
```
