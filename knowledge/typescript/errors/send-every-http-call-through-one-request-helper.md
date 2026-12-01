---
title: Send every call to an HTTP API through one request helper that checks response.ok
summary: One helper per API fails on non-2xx, adds the timeout and parses the body; each endpoint is a typed call to it.
impact: high
applies: [typescript]
sources: [https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch, https://developer.mozilla.org/en-US/docs/Web/API/Response/ok, https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static, https://openapi-ts.dev/openapi-fetch/]
---

## Rule

Write one `request` helper per API and call every endpoint only through a typed function built on it. The helper turns a response whose `ok` is false into the project's error type, applies the timeout and parses the body. A generated client's calls go through the same kind of wrapper, which turns both a thrown error and a returned error result (openapi-fetch returns `{ data, error, response }`) into the tuple; never call them straight from a component or an action.

## Why

`fetch` resolves on a 404 or a 500, so a call that only `await`s `response.json()` hands the error body to the caller as if it were data; a helper written once makes the status check, the timeout and the parsing impossible to forget on the next endpoint.

## Incorrect

```ts
export async function getThing(id: string): Promise<Thing> {
  const response = await fetch(`${API_URL}/things/${id}`);
  return response.json(); // a 404 or 500 body comes back typed as Thing
}
```

## Correct

```ts
async function request<T>(resource: string, path: string, init: RequestInit, parse: (body: unknown) => T): Promise<[ServiceError, null] | [null, T]> {
  const timeout = AbortSignal.timeout(5_000);
  try {
    const response = await fetch(`${API_URL}${path}`, { ...init, signal: init.signal ? AbortSignal.any([init.signal, timeout]) : timeout });
    if (!response.ok) return [categorizeServiceError(response, resource), null];
    return [null, parse(await response.json())];
  } catch (error) {
    return [categorizeServiceError(error, resource), null];
  }
}

export function getThing(id: string): Promise<[ServiceError, null] | [null, Thing]> {
  return request("Thing", `/things/${id}`, { method: "GET" }, ThingSchema.parse);
}
```
