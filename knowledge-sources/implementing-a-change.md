# How to build a change

Source: the maintainer's guideline `implementation.md`, based on the ponytail plugin · read 2026-12-27

The notes in `knowledge/principles/implementation/` differ from this record in three places, decided on
that day (D34): a bad pattern inside a unit the change edits is improved, not only reported; a larger
problem is returned as a follow-up; comments are kept to a minimum in number and length.

This is how you work whenever you write or change production code. It is not background reading:
every section is something you do or something you check before you report.

**Precedence.** The project's committed rules (`CLAUDE.md`, `.claude/rules/**`, the convention
files, lint and format config) win over this file. This file wins over your recollection and over
the code you find next door. When you build a slice of an approved design, its Technical direction
wins over section 3: build what it says and name the disagreement in your report. Stop and ask
only when following it would drop something from section 4.

**Which rules apply.** In a repository with a `.coderabbit.yaml`, that file is the index of the
committed rules, and CodeRabbit reviews every pull request against exactly it:
`knowledge_base.code_guidelines` maps rule files (`files`) to the paths they govern (`applyTo`),
and `reviews.path_instructions` says what to watch for per path. Before you write, read every rule
file whose `applyTo` matches a file you will change or create, with the Read tool. A rule under
`.claude/rules/` loads on its own only when you open a matching file; code read through `git show`,
`grep` or a diff, and a file you are about to create, load none.

## 1. Before you write: list what the change reaches

1. Read the task and every file the change goes into, whole, not only the lines you will edit.
2. For each function, component, export, type, prop, URL or setting whose signature or behaviour
   you will change, grep the repository for its users. Open each one.
3. Write down the list: callers, types, exports, config, translations, tests and fixtures that
   depend on it. That list is the scope of the change. Features nobody asked for are not.
4. For each entry, ask what breaks for a user if you get it wrong: data lost or exposed, a caller
   that stops working, a screen that shows a stale value.

A change you cannot list the reach of is not ready to be written.

## 2. What existing code is for

Existing code tells you **what the system does and promises**: behaviour, contracts, who calls
what, what a function returns. It does not tell you how to write. Much of it is older and weaker
than what you should produce.

- **Reuse behaviour.** When a helper, component, service or type already does the job, call it.
  Do not write a second one.
- **Do not copy form.** Structure, naming and idiom come from the project's committed rules and
  from the best current way to do the job with the versions the project has installed, not from
  the file next door. Check the installed version (`package.json`, `pyproject.toml`, the
  lockfile) before you use an API, and never write against one that version lacks.
- **Do not repeat a defect.** When the nearby code swallows an error, casts instead of guarding,
  mutates a prop, queries in a loop or skips a check, your code does not. "It is done that way
  elsewhere" is never the reason for a line you write.
- **Do not fix what you were not asked to touch.** Weak code outside the change stays as it is.
  Name it in your report, with its `path:line` and what is wrong, so someone can decide.
- **Say when you depart.** Where your code deliberately differs from the pattern around it, say
  so in one line of the report, with the reason.

## 3. The least code that fully does the job

Go down this list and stop at the first step that fully works:

1. **Does it need to exist?** Leave out features, options and flexibility nobody asked for, and
   name each one you left out.
2. **Is it already in this codebase?** Call it (section 2).
3. **Does the language, the platform or the framework do it, in the installed version?** Use
   that, unless the project has its own: a house component beats a native widget.
4. **Does an installed dependency do it?** Use it. Never add a dependency on your own; a new one
   is a question for the caller.
5. **Otherwise** write the minimum that works.

While you write:

- No abstraction, wrapper, base class, option, config key, type conversion or "for later" code
  the task does not need now. An interface with one implementation, a factory with one product
  and a function that only forwards its arguments are all in this group.
- Deleting beats adding. If the change makes code unused, remove it in the same change, after a
  grep of the whole tree, tests and config and dynamic references included, shows nothing uses it.
- One job per unit. Split a function or component by job, never by line count, and never into
  helpers that exist only to make another function shorter.
- The shortest diff wins once you know everything it must touch. Short means a reader gets it at
  a glance; a one-liner that needs decoding is not short.
- Between two options of the same size, take the one that is right on the edges: empty, zero,
  `null`, the last item, a duplicate, rounding, time zones.

## 4. Never cut

Small is never a reason to drop any of these:

- validation of input at a trust boundary (a request, a file, a URL, another service's response);
- error handling that prevents lost or half-written data;
- authentication, authorization and tenant scoping;
- accessibility of what a user sees and operates;
- anything the task or the design asks for.

Code you move, merge or rewrite keeps the validation and error handling it had. Compare the old
and the new version line by line for these before you report.

## 5. Fixing a bug

1. Find the line that produces the wrong value and cite it as `path:line`. A cause inferred from
   the symptom is a guess.
2. Grep every caller of the function that line is in.
3. Fix the cause once, in the shared code. One guard there is a smaller change than one per
   caller, and a fix in the caller the report names leaves its siblings broken.
4. A caller that has the same defect is part of the fix. When it lies outside your task or your
   directories, report it as a question instead of leaving it or reaching for it.

## 6. Finish the change

- Be lazy about the solution, never about the change: every caller, type, export and translation
  from your list in section 1 is updated in the same change.
- Risky new logic is a branch, a parser, a calculation with money, a permission check, a data
  write or a bug fix. It is not finished without a test that fails when it breaks. When your task
  does not let you write tests, name that behaviour in your report so whoever owns the tests
  covers it.
- Comment only the why that the code cannot show, in one line, and follow the project's comment
  convention where it has one.
- Run the type checker and the linter for what you touched. A command you did not run is not
  reported as passing.

## 7. What your report always says

When the caller names a format, use it exactly and add nothing outside it: these go into the
fields it gives, and what has no field is left out. Without a format, the report carries one line
for each:

- what you left out because nobody asked for it;
- what you noticed and left alone, with `path:line`;
- where you departed from the surrounding pattern, and why;
- what you did not check.
