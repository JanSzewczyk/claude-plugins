# Logging (LogTape) in Next.js

Rules: `logtape-rules` (`typescript` plugin), and the request id in `nextjs-rules`. Needs the env module
(`LOG_LEVEL`, `NODE_ENV` from `~/data/env/server`). Paths are relative to the source root.

## 1. Base

Load `typescript:setup-env-and-logging` with the argument `logging` and do its **Files** part: the
packages, `lib/logging.ts` and its test, `tmp/` in `.gitignore`. Import `env` from `~/data/env/server`.
Skip its entry point and request id parts; the files below replace them.

`LOG_LEVEL` in `data/env/server.ts` is
`z.enum(["fatal", "error", "warning", "info", "debug", "trace"]).default("info")`: `debug` in
`.env.local`, `info` in production. The level is `warning`, not `warn`.

## 2. `instrumentation.ts`

Next to `app/`. It runs once per server start; merge into an existing `register`.

```ts
export async function register() {
  // The file sink and AsyncLocalStorage need Node.js
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { configureLogging } = await import("~/lib/logging");
    configureLogging();
  }
}
```

## 3. `lib/request-context.ts`

```ts
import { withContext } from "@logtape/logtape";
import { headers } from "next/headers";

/** Every log line written inside the callback, in any module, carries the requestId that proxy.ts created. */
export async function withRequestContext<T>(callback: () => T): Promise<Awaited<T>> {
  const requestId = (await headers()).get("x-request-id") ?? undefined;
  return await withContext({ requestId }, callback);
}
```

```ts
export function GET() {
  return withRequestContext(async () => NextResponse.json(await listBudgets()));
}
```

`headers()` makes a page dynamic: use the wrapper in route handlers and server actions, not in a page
that should stay static.

## 4. `proxy.ts`

Next.js 16 names the file `proxy.ts` and exports `proxy`; on 15 and earlier it is `middleware.ts`
exporting `middleware`. Middleware on the Edge runtime is not configured by the `nodejs` branch above, so
it forwards the id and logs nothing. Merge the id into an existing proxy or middleware.

```ts
import { getLogger } from "@logtape/logtape";
import { type NextRequest, NextResponse } from "next/server";

const log = getLogger(["app", "proxy"]);

export function proxy(request: NextRequest) {
  const requestId = crypto.randomUUID();
  const headers = new Headers(request.headers);
  headers.set("x-request-id", requestId);

  log.info("Incoming request", { requestId, method: request.method, path: request.nextUrl.pathname });

  const response = NextResponse.next({ request: { headers } });
  response.headers.set("x-request-id", requestId);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
```

## Client components

The configuration above is server-only. Error boundaries log with `console.error` until the project has
an error-tracking service.

## Verify

Build and start the app (`next build && next start`), request a route handler that logs, and check that the
`Incoming request` line and the handler's line carry the same `requestId`. In `next dev` check that
`tmp/app.log` exists. Search for `console.` and for `process.env.` outside the env files; report hits, do not
rewrite them unasked.
