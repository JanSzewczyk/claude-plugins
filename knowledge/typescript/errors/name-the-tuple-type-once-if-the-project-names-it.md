---
title: Name the [error, data] tuple with one generic alias in the error module, if at all
summary: Optional: one type Result<T, E> = [E, null] | [null, T] beside ServiceError; never a per-file alias or a wrapper class.
impact: low
applies: [typescript]
sources: [https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#type-aliases]
---

## Rule

The plain tuple union `[ServiceError, null] | [null, T]` is the default. A project that wants a name for it declares one generic alias, `type Result<T, E extends ServiceError = ServiceError> = [E, null] | [null, T]`, in the module that defines `ServiceError`, and imports it everywhere; the alias stays a plain tuple type, with no class or methods around it.

## Why

Aliases declared per file drift apart (`ServiceResult`, `ApiResult`, a different error default), and a wrapper class with methods stops `const [error, data] = …` from destructuring and narrowing.

## Incorrect

```ts
// features/invoices/server/permissions.ts
type ServiceResult<T> = [ServiceError, null] | [null, T]; // one more local name for the same tuple
```

## Correct

```ts
// lib/service-error.ts
export type Result<T, E extends ServiceError = ServiceError> = [E, null] | [null, T];

// features/invoices/server/permissions.ts
import type { Result } from "~/lib/service-error";
export async function canCreateInvoice(ownerId: string): Promise<Result<undefined>> { … }
```
