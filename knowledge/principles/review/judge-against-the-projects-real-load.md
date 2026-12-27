---
title: Judge performance and concurrency against the load the project runs under, and state it
summary: Take data sizes, users and processes from the project's rules; say which load you assumed.
impact: medium
---

## Rule

Find the load the code runs under: the data sizes and the number of users and processes the project's rules or docs name. Judge against that, and state the load you assumed when nothing names one.

## Why

Without a stated load a review either demands scaling an internal tool will never need or passes a query that loads a table with millions of rows.
