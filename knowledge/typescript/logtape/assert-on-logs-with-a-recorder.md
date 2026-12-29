---
title: Leave LogTape unconfigured in tests; assert on logs with createLogRecorder
summary: No logger mock; a test that checks a log configures a recorder sink from @logtape/testing and resets it afterwards.
impact: medium
applies: [typescript, logtape, vitest]
sources: [https://logtape.org/manual/testing]
---

## Rule

Do not mock the logger or `@logtape/logtape`: unconfigured, LogTape writes nothing. A test that asserts on a log line configures a recorder from `@logtape/testing/recorder` in `beforeEach`, calls `resetSync()` in `afterEach`, and asserts on the recorded message, level and properties.

## Why

A mocked logger is one more module mock in every test file, breaks on each refactoring of the logging module, and accepts a call that the real logger would reject.

## Incorrect

```ts
vi.mock("~/lib/logging", () => ({ log: { error: vi.fn() } }));
```

## Correct

```ts
const recorder = createLogRecorder();

beforeEach(() => {
  recorder.clear();
  configureSync({ reset: true, sinks: { recorder: recorder.sink }, loggers: [{ category: "app", sinks: ["recorder"] }] });
});
afterEach(() => resetSync());

test("logs the failed save", async () => {
  await saveBudget(budget);
  expect(recorder.find({ level: "error", message: "Save budget failed" })?.properties).toMatchObject({ budgetId: "b1" });
});
```
