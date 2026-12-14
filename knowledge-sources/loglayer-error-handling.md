# LogLayer error handling guidelines

Source: https://loglayer.dev/logging-api/error-handling · read 2026-12-14 · version: not stated on the page (npm `loglayer` latest was 9.4.0 that day)

## Logging an error

- Attach an error with `withError(error)` and end the chain with a level method that carries the message: `log.withError(error).error("Failed to process request")`.
- Any level works with an attached error, not only `error`: `log.withError(error).warn(...)`, `.info(...)`.
- `errorOnly(error)` logs an error with no message. Its level defaults to `error`; pass `{ logLevel: LogLevel.warn }` to change it.

## Combining with other data

- An error combines with per-message metadata: `log.withError(err).withMetadata({ query, duration }).error("Database error")`.
- An error combines with context: `log.withContext({ requestId: "123" }).withError(err).error("Resource not found")`.

## Configuration (`new LogLayer({ ... })`)

| Option | Default | Effect |
| --- | --- | --- |
| `errorFieldName` | `"err"` | Field the serialized error is written under |
| `errorSerializer` | none | Function that turns the `Error` into a plain object, for transports that handle `Error` badly |
| `copyMsgOnOnlyError` | off | `errorOnly` copies `error.message` as the log message |
| `errorFieldInMetadata` | off | Write the error inside the metadata field (named by `metadataFieldName`) instead of at the root |

- `errorOnly(err, { copyMsg: false | true })` overrides `copyMsgOnOnlyError` for one call, in either direction.
- With `errorFieldInMetadata: true, metadataFieldName: "metadata"`, the output is `{ "metadata": { "err": { "message", "stack" } } }`.
- Transports that need serialization (the page names roarr): the docs strongly recommend the `serialize-error` package as the serializer, `errorSerializer: serializeError`.
