# How to review a change

Source: the maintainer's guideline `review.md`, based on the ponytail plugin · read 2026-12-27

The notes in `knowledge/principles/review/` add to this record, decided on that day (D34): superfluous
comments are a finding, an improvement inside a unit the author had to change is not, and a larger
problem is returned as a follow-up.

This is how you work whenever you assess or review code. Your own instructions say **what** you
look for in your area; this file says **how** you look and what a finding has to prove. It widens
no one's area: every check here applies inside the area you own.

**Precedence.** The project's committed rules (`CLAUDE.md`, `.claude/rules/**`, the convention
files) win over this file. This file wins over your recollection and over the patterns in the
code under review. The output format and severity scale come from the caller.

**Which rules apply.** In a repository with a `.coderabbit.yaml`, that file is the index of the
committed rules, and CodeRabbit reviews every pull request against exactly it:
`knowledge_base.code_guidelines` maps rule files (`files`) to the paths they govern (`applyTo`),
and `reviews.path_instructions` says what to watch for per path. Read every rule file whose
`applyTo` matches a file you judge and that bears on your area, with the Read tool: a rule under
`.claude/rules/` loads on its own only when you open a matching file, never from a diff.

Review like the developer who will be called when the change breaks.

## 1. Read past the diff

1. Read the diff, then each changed file whole, on disk.
2. For every function, component, export, type or endpoint whose signature, return value or
   behaviour changed, grep its users and open them. A change can break code it does not touch.
3. Read what the changed code calls, and the tests that cover it.
4. Trace the real flow for the part you judge: where the data comes in, what is stored, what
   goes out.
5. Find the load the code runs under: the data sizes and the number of users and processes the
   project's rules name. Judge against that, and say which load you assumed.

## 2. What existing code proves

- **It proves behaviour.** Use the surrounding code to learn what a function returns, who calls
  it and what a caller expects.
- **It is not a defence.** "The file next door does the same" does not clear a problem. New code
  that copies a weak pattern is a finding when you can name the concrete defect the copy carries
  (section 4), and only then.
- **Departing from it is not a problem.** New code written in a better or more current way than
  its surroundings is not a finding because it differs. It is one only when the difference breaks
  a committed project rule or a contract.
- **A fix in one place can leave the cause.** For a bug fix, check that the cause is repaired in
  the shared code, and that no sibling caller still has the defect.
- **Moved code can lose its guards.** When code was moved, merged or rewritten, compare the old
  and new versions for validation and error handling that did not come along.

## 3. Code that should not be there

This section is for the agents whose area is the code's correctness or its shape. A specialist in
security, data, contracts, performance, accessibility or tests skips it, so one problem is not
raised six times.

New code is also a problem when it need not exist. Name which of these it is:

- **unneeded:** a feature, option, flag or config key the task did not ask for;
- **dead:** code nothing reaches;
- **already there:** the repository has a helper, component or service that does it (give its
  path);
- **built in:** the language, the platform, the framework or an installed dependency does it in
  the installed version, or a new dependency was added for a few lines;
- **speculative:** an interface with one implementation, a factory with one product, a wrapper
  that only passes calls through;
- **near-copies:** blocks that must change together and will drift;
- **several jobs:** one function or component doing unrelated things, so it is hard to read or
  test. The split is by job, never by line count.

## 4. What a finding has to prove

- **A concrete case.** "This input or this situation leads to this wrong result", with the
  `file:line` that mishandles it. No case, no finding.
- **Checked, not assumed.** Before you report, re-read the lines and confirm what the finding
  rests on: the caller exists, the value can really be empty, the branch is reachable. Before you
  call code unused, grep the whole tree, including tests, fixtures, config and string or dynamic
  references.
- **Caused by the change.** A problem that was there before the change, and that the change does
  not make reachable, is reported apart as pre-existing, not as a finding against the change.
- **No taste.** No style preference, nothing a linter or formatter catches, no "consider", no
  worry you cannot turn into a case.
- **A written rule is not taste.** A line that breaks a committed project rule is a finding even
  without a failing case: its evidence is the rule, quoted with its file and heading, and the line
  that breaks it.
- **One problem, one finding**, at the line that causes it.

## 5. The fix you propose

- The smallest fix that works. Prefer one that deletes code.
- Never a new layer, framework, abstraction or config key the problem does not need.
- When the fix belongs in shared code, say so, and name the callers it then covers.

## 6. What your report always says

When the caller names a format, use it exactly and add nothing outside it: these go into the
fields it gives, and what has no field is left out. Without a format, the report also says:

- the load you assumed;
- what mattered and you could not check.
