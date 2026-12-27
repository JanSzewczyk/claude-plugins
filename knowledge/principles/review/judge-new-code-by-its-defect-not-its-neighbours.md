---
title: Judge new code by the defect it carries, not by whether it matches its neighbours
summary: A copied weak pattern is still a finding, and a better way than next door is not one.
impact: high
---

## Rule

Use surrounding code to learn what a function returns and what its callers expect, never as a defence: new code that copies a weak pattern is a finding when you can name the concrete defect it carries. New code written in a simpler or more current way than its surroundings is not a finding, unless it breaks a committed rule or a contract. The same holds for a bad pattern the author replaced inside a unit they had to change.

## Why

A review that rewards similarity freezes the codebase at its weakest file: bad patterns pass because they are common, and improvements are sent back.
