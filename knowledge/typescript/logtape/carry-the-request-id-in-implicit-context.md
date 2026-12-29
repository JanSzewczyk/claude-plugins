---
title: Put the request or job id on every line with withContext at the server's entry point
summary: Middleware runs each request in withContext({ requestId }, next); no function takes an id or logger for logging.
impact: high
applies: [typescript, logtape]
sources: [https://logtape.org/manual/contexts, https://logtape.org/manual/integrations]
---

## Rule

On a server, set `contextLocalStorage: new AsyncLocalStorage()` in the configuration and run each request, queue message or scheduled job inside `withContext({ requestId }, callback)` at the one place it enters: a middleware, the consumer, the job runner. Take the id from an incoming `x-request-id` header, or create it there. Do not pass a request id or a logger through function arguments. The LogTape packages for Express, Hono, Koa and Elysia do this with `context: true`.

## Why

An id that each function must receive and attach is missing from the lines nobody thought about, such as the database layer's error, so the logs of one failed request cannot be put together.

## Incorrect

```ts
app.post("/budgets", async (req, res) => {
  const requestId = crypto.randomUUID();
  log.info("Creating budget", { requestId });
  res.json(await createBudget(req.body, requestId));
});
```

## Correct

```ts
app.use((req, res, next) => {
  const requestId = req.get("x-request-id") ?? crypto.randomUUID();
  res.set("x-request-id", requestId);
  withContext({ requestId }, next);
});

app.post("/budgets", async (req, res) => {
  res.json(await createBudget(req.body)); // every line inside carries requestId
});
```

## Exceptions

A browser has no `AsyncLocalStorage`: there, put shared fields on a logger with `log.with({ ... })`.
