---
title: Store points in time as timestamptz, not timestamp without time zone
summary: timestamp drops the zone, so an instant written or read in another time zone comes back shifted by the offset.
impact: high
applies: [postgres]
expects: [typescript]
sources: [https://wiki.postgresql.org/wiki/Don%27t_Do_This, https://www.postgresql.org/docs/current/datatype-datetime.html]
---

## Rule

Declare every column that records when something happened (created, updated, sent, due) as `timestamptz`.

## Why

A `timestamp` column stores a wall-clock reading with no zone, so the same instant saved by a server or client in another time zone, or compared across a daylight-saving change, comes back hours off. `timestamptz` stores the instant and converts it on the way in and out.

## Exceptions

An abstract wall-clock value that the app only stores and reads back, with no arithmetic or comparison across zones, may stay `timestamp`.
