---
title: Never drop a safeguard to make a change smaller
summary: Input validation, errors that lose data, auth and tenant scoping, accessibility and what the task asks for all stay.
impact: critical
---

## Rule

Keep each of these however small the change should be:

- validation of input at a trust boundary: a request, a file, a URL, another service's response;
- error handling that prevents lost or half-written data;
- authentication, authorization and tenant scoping;
- accessibility of what a user sees and operates;
- everything the task or the design asks for.

## Why

A missing safeguard passes the tests and the demo, and shows up as corrupted data, another tenant's records or a screen some users cannot operate.
