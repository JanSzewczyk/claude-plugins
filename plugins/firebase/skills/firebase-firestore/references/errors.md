# Firestore errors: mapping onto ServiceError

The error contract is not defined here. `ServiceError`, `Result<T>` and `categorizeServiceError` come from
the project's `lib/service-error.ts` (copied by `setup-app-infrastructure`); the rules are in `typescript-rules`
(error tuples, the ServiceError template). This file only fills the Firestore part of `categorizeServiceError`.

## Map Firestore codes

The Admin SDK throws errors whose `code` is a gRPC status name (`not-found`) or number (`5`). Add these checks to
the "string `code`" branch of `categorizeServiceError`:

| Firestore code | Number | ServiceError | Retryable |
| --- | --- | --- | --- |
| `not-found` | 5 | `ServiceError.notFound(resource)` | no |
| `already-exists` | 6 | `ServiceError.alreadyExists(resource)` | no |
| `permission-denied`, `unauthenticated` | 7, 16 | `ServiceError.permissionDenied(resource)` | no |
| `invalid-argument`, `failed-precondition` | 3, 9 | `ServiceError.validation(...)` | no |
| `unavailable`, `aborted` | 14, 10 | `new ServiceError(ServiceErrorCode.UNAVAILABLE, …, true, { cause })` | yes |
| `deadline-exceeded` | 4 | `new ServiceError(ServiceErrorCode.TIMEOUT, …, true, { cause })` | yes |
| `resource-exhausted` | 8 | `new ServiceError(ServiceErrorCode.RATE_LIMITED, …, true, { cause })` | yes |
| anything else | | `ServiceError.internal(resource, error)` | no |

```ts
const FIRESTORE_CODES: Record<string, ServiceErrorCode> = {
  "not-found": ServiceErrorCode.NOT_FOUND, "5": ServiceErrorCode.NOT_FOUND,
  "already-exists": ServiceErrorCode.ALREADY_EXISTS, "6": ServiceErrorCode.ALREADY_EXISTS,
  "permission-denied": ServiceErrorCode.PERMISSION_DENIED, "7": ServiceErrorCode.PERMISSION_DENIED, "unauthenticated": ServiceErrorCode.PERMISSION_DENIED, "16": ServiceErrorCode.PERMISSION_DENIED,
  "invalid-argument": ServiceErrorCode.VALIDATION, "3": ServiceErrorCode.VALIDATION, "failed-precondition": ServiceErrorCode.VALIDATION, "9": ServiceErrorCode.VALIDATION,
  "unavailable": ServiceErrorCode.UNAVAILABLE, "14": ServiceErrorCode.UNAVAILABLE, "aborted": ServiceErrorCode.UNAVAILABLE, "10": ServiceErrorCode.UNAVAILABLE,
  "deadline-exceeded": ServiceErrorCode.TIMEOUT, "4": ServiceErrorCode.TIMEOUT,
  "resource-exhausted": ServiceErrorCode.RATE_LIMITED, "8": ServiceErrorCode.RATE_LIMITED,
};
const RETRYABLE: ReadonlyArray<ServiceErrorCode> = [ServiceErrorCode.UNAVAILABLE, ServiceErrorCode.TIMEOUT, ServiceErrorCode.RATE_LIMITED];

// inside categorizeServiceError, in the string `code` branch:
const mapped = FIRESTORE_CODES[String(code)];
if (mapped) return new ServiceError(mapped, `${resource} request failed`, RETRYABLE.includes(mapped), cause);
```

Write the user-facing message in the factories when the generic one is not good enough
(`ServiceError.notFound("Budget")` reads "Budget not found").

## A document that fails its schema

A document that exists but does not parse into the application type is `ServiceError.dataCorruption(resource)`,
returned from the transform, not thrown.
