---
title: Add a layer's own error codes in a ServiceError subclass, never a separate error type
summary: The base keeps code, isRetryable and kind flags; a layer needing more subclasses it with its codes and factories.
impact: high
applies: [typescript]
---

## Rule

Keep one `ServiceError` base whose `code`, `isRetryable`, `retryAfterMs`, `cause` and kind flags (`isNotFound`, `isAlreadyExists`, `isPermissionDenied`) every error type shares, with the shared codes in its `ServiceErrorCode` object. A layer that needs a failure the shared codes cannot name (an API client, a payment adapter) subclasses it in its own file, adding its codes as its own `as const` object passed as the type parameter, and its own factories, and never changes or drops a base member.

## Why

A layer that defines its own error class has no `isRetryable` or kind flags, so the retry helper and every caller that branches on flags silently treat its failures as generic; adding its codes to the base instead fills the shared list with codes only one layer uses.

## Incorrect

```ts
export class PaymentError extends Error {
  code = "card-declined"; // no isRetryable, no flags: withRetry and flag branches miss it
}
```

## Correct

```ts
// in the payment layer's own file
export const PaymentErrorCode = { CARD_DECLINED: "card-declined" } as const;
export type PaymentErrorCode = (typeof PaymentErrorCode)[keyof typeof PaymentErrorCode];

export class PaymentError extends ServiceError<PaymentErrorCode> {
  static cardDeclined() {
    return new PaymentError(PaymentErrorCode.CARD_DECLINED, "Your card was declined");
  }
}

export async function charge(input: ChargeInput): Promise<[PaymentError | ServiceError, null] | [null, Charge]> { … }
```
