---
title: Create the request id in proxy.ts, forward it and restore it with withRequestContext
summary: proxy.ts forwards x-request-id on the request; each handler and action runs in withRequestContext, which reads it.
impact: medium
applies: [typescript, react, nextjs, logtape]
sources: [https://nextjs.org/docs/app/api-reference/file-conventions/proxy, https://logtape.org/manual/contexts]
---

## Rule

In `proxy.ts`, create one `requestId` per request, log the incoming request once, and forward the id as `x-request-id` through `NextResponse.next({ request: { headers } })`, echoing it on the response. Wrap the body of every route handler and server action that logs in `withRequestContext` (`lib/request-context.ts`), which reads the header and calls LogTape's `withContext`. Handlers never create an id.

## Why

LogTape's implicit context does not cross from the proxy into the handler, and a header set only on the response never reaches it, so handler lines have no id or a fresh one and cannot be joined to the request. A "request completed" line with a duration from `proxy.ts` measures nothing, because the proxy returns before the route runs.

## Incorrect

```ts
export function proxy(request: NextRequest) {
  const response = NextResponse.next();
  response.headers.set("x-request-id", crypto.randomUUID());
  return response;
}
```

## Correct

```ts
// proxy.ts
export function proxy(request: NextRequest) {
  const requestId = crypto.randomUUID();
  const headers = new Headers(request.headers);
  headers.set("x-request-id", requestId);
  log.info("Incoming request", { requestId, method: request.method, path: request.nextUrl.pathname });
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("x-request-id", requestId);
  return response;
}

// app/api/budgets/route.ts
export function GET() {
  return withRequestContext(async () => NextResponse.json(await listBudgets()));
}
```
