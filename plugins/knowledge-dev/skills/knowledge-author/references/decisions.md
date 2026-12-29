# Design decisions: shared knowledge base

Why the knowledge base works the way it does. Each entry records the decision, the evidence behind
it, what was rejected, and what would make it worth revisiting. Read the entry before changing the
behaviour it covers. A change that reverses a decision updates the entry here, with a dated
"Superseded" line, in the same change.

Decided 2026-10-27, from research, a PoC and an A/B run. The plan, the PoC and the A/B harness
(`poc/ab/…` below) stayed in the design workspace when the system moved into this repository on
2026-10-27; the numbers quoted here are their results. At that time `storybook-testing` was the
Storybook skill; it has since become `create-stories`.

## Contents

- [D1 Plain files, not RAG](#d1-plain-files-not-rag)
- [D2 Knowledge, procedures and roles are separate things](#d2-knowledge-procedures-and-roles-are-separate-things)
- [D3 One source in knowledge/, delivered as generated copies](#d3-one-source-in-knowledge-delivered-as-generated-copies)
- [D4 One decision per file; the path is the id; the folder is the type](#d4-one-decision-per-file-the-path-is-the-id-the-folder-is-the-type)
- [D5 Principles and rules, linked by implements and expects](#d5-principles-and-rules-linked-by-implements-and-expects)
- [D6 Layers in folders, applicability in one applies list](#d6-layers-in-folders-applicability-in-one-applies-list)
- [D7 Every frontmatter key has a consumer](#d7-every-frontmatter-key-has-a-consumer)
- [D8 The repo's flat frontmatter dialect, no YAML dependency](#d8-the-repos-flat-frontmatter-dialect-no-yaml-dependency)
- [D9 Notes hold decisions, not API facts](#d9-notes-hold-decisions-not-api-facts)
- [D10 Fixed sections; the failure goes in the first sentence of Why](#d10-fixed-sections-the-failure-goes-in-the-first-sentence-of-why)
- [D11 Impact decides what an agent always has in context](#d11-impact-decides-what-an-agent-always-has-in-context)
- [D12 One central targets.json](#d12-one-central-targetsjson)
- [D13 Nothing the model does not use is rendered](#d13-nothing-the-model-does-not-use-is-rendered)
- [D14 One rules.md per skill, indexed from SKILL.md](#d14-one-rulesmd-per-skill-indexed-from-skillmd)
- [D15 Agents get knowledge passively, through preloaded knowledge skills](#d15-agents-get-knowledge-passively-through-preloaded-knowledge-skills)
- [D16 Profile full is the default](#d16-profile-full-is-the-default)
- [D17 check rebuilds and byte-compares; stamps tell stale from hand-edited](#d17-check-rebuilds-and-byte-compares-stamps-tell-stale-from-hand-edited)
- [D18 Unfinished notes are blocked by {{TODO}}, not by the word TODO](#d18-unfinished-notes-are-blocked-by-todo-not-by-the-word-todo)
- [D19 Extraction is the main way to write notes](#d19-extraction-is-the-main-way-to-write-notes)
- [D20 Languages: one skill per workflow, one knowledge skill per language](#d20-languages-one-skill-per-workflow-one-knowledge-skill-per-language)
- [D21 The tooling is a skill in knowledge-dev, zero dependencies](#d21-the-tooling-is-a-skill-in-knowledge-dev-zero-dependencies)
- [D22 An agent preloads the procedure it runs and the knowledge it applies](#d22-an-agent-preloads-the-procedure-it-runs-and-the-knowledge-it-applies)
- [D23 Plugins by technology, layered, with an agnostic testing core](#d23-plugins-by-technology-layered-with-an-agnostic-testing-core)
- [D24 React Testing Library rules stay apart from Storybook rules](#d24-react-testing-library-rules-stay-apart-from-storybook-rules)
- [D25 Cross-note checks are a deterministic lint; judgement stays with a reviewer](#d25-cross-note-checks-are-a-deterministic-lint-judgement-stays-with-a-reviewer)
- [D26 Semantic review is a read-only agent fed by a lexical shortlist](#d26-semantic-review-is-a-read-only-agent-fed-by-a-lexical-shortlist)
- [D27 Guides: the long form, beside the one-decision notes](#d27-guides-the-long-form-beside-the-one-decision-notes)
- [D28 Rules files for .claude/rules are a third rendering](#d28-rules-files-for-clauderules-are-a-third-rendering)
- [D29 Folders by technology, then concern; a generated map](#d29-folders-by-technology-then-concern-a-generated-map)
- [D30 Large knowledge skills split by topic; rare topics load on demand](#d30-large-knowledge-skills-split-by-topic-rare-topics-load-on-demand)
- [D31 An outside source becomes a reviewed guideline first, then notes](#d31-an-outside-source-becomes-a-reviewed-guideline-first-then-notes)
- [D32 One developer agent per language; stack rules load on demand](#d32-one-developer-agent-per-language-stack-rules-load-on-demand)
- [D33 Team plugins hold the roles; technology plugins hold knowledge](#d33-team-plugins-hold-the-roles-technology-plugins-hold-knowledge)
- [D34 How to change and review code is its own plugin, preloaded by role](#d34-how-to-change-and-review-code-is-its-own-plugin-preloaded-by-role)
- [Open questions](#open-questions)

## D1 Plain files, not RAG

**Decision.** Knowledge is curated Markdown in the repo. No embeddings, no vector store, no
retrieval server.

**Why.** Every skill or agent needs a few to a few dozen rules, far below the ~200k tokens below
which Anthropic says a knowledge base can simply be put in context. Claude Code itself finds code
by agentic search (glob, grep) and treats folder structure and file names as the index. A vector
index is a second copy of the knowledge that drifts from the files, and drift is the problem this
system exists to solve. Files also work unchanged in Codex, Cursor and Gemini CLI.

**Evidence.** Anthropic, [Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval)
(the 200k threshold); [Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
(just-in-time retrieval, structure as signal); Cline,
[Why Cline doesn't index your codebase](https://cline.bot/blog/why-cline-doesnt-index-your-codebase-and-why-thats-a-good-thing).
The counter-evidence, [Cursor's semantic search](https://cursor.com/blog/semsearch), applies to
codebases of 1,000+ files, not curated rules.

**Rejected.** A RAG server over MCP: hosting, an index to keep in sync, no portability.

**Revisit when** the base has to absorb thousands of pages of external documentation. For library
docs, use Context7 or `llms.txt` first ([D9](#d9-notes-hold-decisions-not-api-facts)).

## D2 Knowledge, procedures and roles are separate things

**Decision.** A note says what is true ("query portal content through `screen`"). A skill says how
to do a task step by step. An agent says who does it and within which limits. Skills and agents
point at notes; they never restate them.

**Why.** Rules restated in several places drift. Before this system, one agent told the model to
call `.build()` / `.buildMany()` on a builder while the skill and another agent said `.one()` /
`.many()`.

**Evidence.** Anthropic, [Skills explained](https://claude.com/blog/skills-explained): when several
agents need the same expertise, put it in a skill rather than in each agent. Next.js keeps framework
knowledge in bundled docs and uses skills only for workflows
([AI agents guide](https://nextjs.org/docs/app/guides/ai-agents)).

## D3 One source in knowledge/, delivered as generated copies

**Decision.** Notes live once, in `knowledge/` at the repo root. `knowledge.mjs build` writes the
copies each skill needs inside that skill's own folder.

**Why.** An installed plugin is copied into `~/.claude/plugins/cache/…`; files outside the plugin
are not copied, and component paths that escape the plugin root are rejected. A link to
`../../knowledge/x.md` therefore works in the repo and breaks for everyone who installs from
GitHub. Generated copies keep every skill self-contained, as the Agent Skills spec expects, which
also makes skills portable to other tools.

**Evidence.** Claude Code docs, [plugin loading](https://code.claude.com/docs/en/plugins/loading.md)
and [host-marketplace](https://code.claude.com/docs/en/plugins/host-marketplace.md);
[Agent Skills specification](https://agentskills.io/specification). Same pattern as Prisma
`skills sync` (one source, stamped copies) and Vercel `react-best-practices` (rules compiled by a
build).

**Rejected.**
- *Relative links out of the plugin*: broken after install.
- *Symlinks*: Claude Code dereferences symlinks within one marketplace when it caches a plugin, so
  they would work, but they give no per-skill subsets, no index and no rendering, and other tools
  do not understand them.
- *Plugin `dependencies` alone*: they install another plugin, but give no way to read its files.

## D4 One decision per file; the path is the id; the folder is the type

**Decision.** One note = one decision = one file. The path under `knowledge/` without `.md` is its
id. A `principles` segment in the path makes it a principle; anything else is a rule.

**Why.** Small files give readable diffs, obvious duplicates, per-note selection by language and
framework, and `implements` links. An `id` or `type` key would only repeat what the path already
says, and a repeated value can disagree.

**Rejected.** One big file per domain: it cannot be filtered per language or per skill. The
model never sees the small files anyway ([D14](#d14-one-rulesmd-per-skill-indexed-from-skillmd)).

## D5 Principles and rules, linked by implements and expects

**Decision.** A principle holds in every language and framework; a rule is concrete code in one
stack. A rule that carries out a principle names it in `implements`. A principle lists in
`expects` the languages or frameworks that should each have an implementation, and `coverage`
reports the gaps.

**Why.** It lets one decision ("set every value the test asserts on explicitly") reach TypeScript
and Python alike, and makes missing implementations visible as a to-do list instead of a surprise.

## D6 Layers in folders, applicability in one applies list

**Decision.** Folders go from general to specific: `domain/[concept]/[language]/[library]/[framework]`,
only as deep as a note needs. What a note applies to is one `applies` list of languages,
frameworks and libraries, resolved against the controlled, disjoint vocabulary in
`knowledge.config.json`. Empty means "any".

**Why.** The folder says where a note lives; `applies` says where it is valid. Without the split,
a note valid for React and Vue would have to live in two folders. A controlled vocabulary stops
`ts` / `typescript` / `TS` from splitting the base. The vocabularies must not overlap, so a single
list can still be resolved into languages, frameworks and libraries.

**Rejected.** Three separate keys (`languages`, `frameworks`, `libraries`): more keys, same
information.

**Superseded in part 2026-11-30** by [D29](#d29-folders-by-technology-then-concern-a-generated-map): the
folder order is now technology first, then concern. `applies` and its vocabulary stay as decided here.

## D7 Every frontmatter key has a consumer

**Decision.** Keys: `title`, `summary`, `impact`, `applies`, `implements`, `expects`, `sources`.
Nothing else.

| Key | Read by |
| --- | --- |
| `title`, `summary` | renderings and index rows |
| `impact` | ordering and what agents get inline ([D11](#d11-impact-decides-what-an-agent-always-has-in-context)) |
| `applies` | target selection |
| `implements`, `expects` | `coverage` |
| `sources` | the author re-checking a note; never rendered |

**Dropped.** `id` and `type` (the path says it, [D4](#d4-one-decision-per-file-the-path-is-the-id-the-folder-is-the-type)),
`tags` (nothing read them; search the text), `verified` (nothing acted on it).

**Revisit `verified`** when a `stale` command exists that lists notes to re-check after a library's
major release. Until then, git history shows when a note changed, though not when it was last
re-checked without a change.

## D8 The repo's flat frontmatter dialect, no YAML dependency

**Decision.** `key: value` lines, lists inline as `[a, b]`, nothing nested. The parser rejects
anything else rather than guessing.

**Why.** The repo's other scripts (`check-skill.mjs`, `check-marketplace.mjs`) read the same
dialect without dependencies. One dialect in the repo, and no `package.json` to add for a YAML
parser.

## D9 Notes hold decisions, not API facts

**Decision.** A note records a convention or a judgement. Signatures, options and other API facts
come from the library's docs through Context7, `llms.txt` or docs bundled with the package.

**Why.** API facts go stale on the next major release; decisions don't. The old
`storybook-testing/references/api-reference.md` (375 lines of vendor API) is exactly the kind of
content that rots.

## D10 Fixed sections; the failure goes in the first sentence of Why

**Decision.** `## Rule` (one to three imperative sentences), `## Why` (the failure a reader would
recognise, in the first sentence), `## Incorrect` and `## Correct` (the smallest code showing the
difference, same scenario in both), optional `## Exceptions`. Principles may omit the code
sections. No other sections: the renderer knows only these.

**Why.** Anthropic's prompting guidance: explaining why an instruction matters lets Claude
generalise from the explanation, and the `skill-creator` skill treats bare ALWAYS/NEVER as a
warning sign. Measured cost: Why is about 55 tokens per note. The A/B
([D16](#d16-profile-full-is-the-default)) found no gain from cutting it.

**Evidence.** [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
("Claude can generalize from the explanation").

## D11 Impact decides what an agent always has in context

**Decision.** `critical`: breaking it produces wrong results silently. `high`: a common mistake
that costs real time. `medium`: readability or consistency. `low`: style. Knowledge skills inline
`critical` and `high` (configurable with `inline`); the rest sit one file away.

**Why.** Agents preload a knowledge skill whole, so its size is a budget. Fixed definitions keep
the level from being a matter of taste.

## D12 One central targets.json

**Decision.** `knowledge/targets.json` lists every consumer: which skill, which notes (globs plus
`where` facets), which kind, layout and profile.

**Why.** A manifest per skill folder would be a stray file that `skill-audit` flags as an orphan,
and nobody could see in one place which skills a note reaches.

**Rejected.** A `knowledge.yaml` next to each SKILL.md.

## D13 Nothing the model does not use is rendered

**Decision.** Renderings carry no frontmatter and no sources: a heading with the title, one line
`impact · applies`, then the sections as labelled paragraphs.

**Why.** In the first PoC, copied frontmatter was about 25% of the tokens the model received, more
than the whole Why section, and the model did nothing with it.

## D14 One rules.md per skill, indexed from SKILL.md

**Decision.** Layout `single` (default): one `references/rules.md` per skill with a table of
contents. A `skill-index` target also writes a one-line-per-rule index into the hand-written
SKILL.md, between `<!-- BEGIN:knowledge -->` and `<!-- END:knowledge -->`. Layout `per-rule` is for
large sets read rarely. Missing markers are an error, never a silent append.

**Why.** Same quality for a third of the work. A layout A/B (`poc/ab/layout.mjs`, 2026-10-27)
gave headless Sonnet the `storybook-testing` skill the way Claude Code delivers an invoked skill
(SKILL.md body plus its base directory) and counted every file it read:

| | per-rule (11 files) | single (`rules.md`) |
| --- | --- | --- |
| Score | 11/11 in 6 of 6 runs | 11/11 in 6 of 6 runs |
| Runs that read references | 6/6 | 6/6 |
| Reference reads per run | 10.3 | 1 |
| Share of the rule text read | 96% | 100% |
| Turns per run | 16.5 | 6.3 |
| Time per run | 29.3 s | 19.5 s |
| Output tokens per run | 4115 | 2666 |
| Cost per run | $0.118 | $0.096 |

With one file per note the model opened nearly every file anyway, one tool call each, so it paid
ten extra turns for the same text. It skipped only notes it judged irrelevant (the builder reset
rule in 3 of 6 runs), which might matter for a much larger set; that is what `per-rule` is kept for.
Context consumed per session was about the same in both (~150k, mostly the harness's own prompt).
Links from SKILL.md stay one level deep, as the skill authoring best practices ask, and a table of
contents covers files over 100 lines. The marker block is the same pattern Next.js uses for its
managed section in `AGENTS.md`.

**Corrected 2026-10-27.** The first version of this entry gave two reasons the A/B does not
support. "Models often skip on-demand reads": here both layouts read their references in every
run. "23% fewer tokens (3798 → 2923)": that drop came almost entirely from removing frontmatter
([D13](#d13-nothing-the-model-does-not-use-is-rendered)), measured in the same change, not from
merging files.

**Evidence.** The layout A/B above (results in `poc/ab/results-layout/`);
[skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices);
Vercel `react-best-practices` compiles its rule files into one document.

**Revisit when** a skill has far more notes than it needs per task; then selective reading in
`per-rule` may beat reading one long file.

## D15 Agents get knowledge passively, through preloaded knowledge skills

**Decision.** For each domain and language there is a generated knowledge skill with
`user-invocable: false` (`storybook-rules`, `builder-rules-ts`, `builder-rules` in python). Agents preload
it with `skills:` instead of preloading full procedure skills. Its SKILL.md has a line budget
(`maxLines`, default 300) and a description limit of 1024 characters.

**Why.** Vercel's eval: a docs index always in context scored 100%, a skill the agent had to
decide to invoke 53% (it never invoked it in 56% of cases). `skills:` injects the full skill at
startup, so it is the Claude Code form of always-in-context knowledge, and it is why the size must
be capped. In our own A/B, preloaded knowledge took Sonnet from 3.67/11 to 10.3 to 11 out of 11.

**Evidence.** [Vercel, AGENTS.md outperforms skills](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals)
(vendor eval, no variance reported); Claude Code docs,
[sub-agents](https://code.claude.com/docs/en/sub-agents.md) and
[skills](https://code.claude.com/docs/en/skills.md) (`user-invocable: false` is the documented
background-knowledge pattern).

**Consequences.** The repo's SKILL.md contract allows an optional `user-invocable` (done
2026-10-27, a major bump of `plugin-dev`). Agents that preload skills from another plugin declare it
in `dependencies`. Which skills an agent preloads besides the knowledge skills: D22.

## D16 Profile full is the default

**Decision.** `full` renders Rule, Why, Incorrect and Correct. `lean` drops Incorrect unless the
note is critical. `compact` additionally keeps only the first sentence of Why. The default is
`full` everywhere; use the others only when `maxLines` binds.

**Why.** A/B with headless Sonnet (`poc/ab`), one component with a portalled dialog, 11 regex
checks, one per note:

| Profile | Runs | Mean | Knowledge tokens |
| --- | --- | --- | --- |
| none | 3 | 3.67/11 | 0 |
| full | 9 | 11/11 | 3045 |
| lean | 6 | 10.83/11 | 2769 |
| compact | 9 | 10.3 to 11/11 | 2470 |

Every miss (3 in 15 trimmed runs, 0 in 9 full runs) was the same subtle defect: asserting a dialog
is absent with `canvas.queryByRole("dialog")`, which always passes because `canvas` never sees the
portal. That is the case the note's Incorrect example shows; `lean` kept the whole Why and still
missed once. The difference is not significant at this sample size, but `full` costs only about
575 more tokens and was the only profile without a miss.

**Revisit when** a broader A/B (more components, more runs, `skill-ab-optimizer`) shows the
trimmed profiles hold up, or when budgets bind.

## D17 check rebuilds and byte-compares; stamps tell stale from hand-edited

**Decision.** `check` builds in memory and compares every generated file byte for byte. Each
generated file carries a stamp: a hash of its notes and its target. Equal stamps with different
text mean "edited by hand"; different stamps mean "stale". Files the build owns but no longer
produces are "left behind". Invalid notes are reported apart from drift. Output is deterministic:
sorted, no dates.

**Why.** Drift is the failure this system exists to prevent, so CI must catch it, and the message
must say whether to rebuild or to move an edit back into a note.

## D18 Unfinished notes are blocked by {{TODO}}, not by the word TODO

**Decision.** The template's placeholders are `{{TODO}}`; `validate` rejects them. The plain word
TODO is allowed.

**Why.** The first version rejected the word TODO, which would have blocked legitimate notes whose
examples contain `// TODO:`.

## D19 Extraction is the main way to write notes

**Decision.** Notes are mostly extracted from existing SKILL.md and agent files, not written from a
blank page. Extraction merges into existing notes and stops on a contradiction, such as
`.build()` versus `.one()`, until the user says which is right.

**Why.** The rules already exist as prose in the skills; the risk is duplicating them or
silently picking one side of a conflict.

## D20 Languages: one skill per workflow, one knowledge skill per language

**Decision.**
- A concept whose workflow is the same in every language stays one skill that detects the stack
  (`builder-factory` reads `package.json` or `pyproject.toml`, then only that language's rules).
  Not built yet: as of 2026-10-27 `builder-factory` covers TypeScript and `mimicry-js` only.
- A different workflow gets its own skill, named after the tool (`vitest-unit-testing`,
  `pytest-testing`), so routing never has two candidates for "unit test".
- Agents preload one knowledge skill per language (`builder-rules-ts`, `builder-rules` in python),
  generated from the same notes with different filters; principles reach both.
- ~~The `testing` plugin stays one plugin for both languages until routing evals start confusing
  them or skill descriptions from the other language cost too much (about 100 tokens each per
  session).~~ Superseded 2026-10-27 by D23: language-specific skills live in the language's plugin
  (`builder-rules-ts` in `typescript`, `builder-rules` in `python`); a skill moves to the
  technology-agnostic `testing` core only once it really serves every stack (`builder-factory` is
  TypeScript-only today, so it lives in `typescript`).

**Why.** Copying a skill per language would copy the drift problem; a filter is free.

## D21 The tooling is a skill in knowledge-dev, zero dependencies

**Decision.** `knowledge.mjs` lives in `plugins/knowledge-dev/skills/knowledge-author/scripts/`,
takes the repo root as `--root`, and uses only Node built-ins (Node 22+; CI runs Node 26).

**Why.** It mirrors how `marketplace-creator` (then `marketplace-doctor`) ships its script, so moving the PoC into the repo is a
copy, and the repo needs no `package.json`.

**Consequences.** The tests run against `tests/fixture/`, a frozen copy of the PoC notes, targets
and the two hand-written skills they fill, not against the repository's own notes: assertions about
specific notes (the coverage gaps, which files a build writes) would otherwise break every time a
rule is added. The fixture holds inputs only; a test that needs generated files builds them first.
One test checks that the repository's own renderings are current.

## D22 An agent preloads the procedure it runs and the knowledge it applies

**Decision.** An agent's `skills:` lists the procedure skill it executes end to end (for
`storybook-tester`, `create-stories`) plus the knowledge skills whose rules it must always apply
(`storybook-rules`, `builder-rules-ts`). A full procedure skill the agent only consults, such as
`builder-factory` for an agent that uses builders but is not asked to design them, is replaced by
its knowledge skill.

**Why.** Plugin agents get no `Skill` tool in their `tools:`, so a procedure they must follow can
only reach them as a preload, and dropping it would leave the agent without its steps. Knowledge,
on the other hand, has to be passive (D15), and a full skill preloaded only for its rules costs its
whole workflow in context.

**Cost.** The procedure skill's own index block and the knowledge skill's inlined rules overlap:
for `storybook-tester`, about 18 index rows on top of the inlined critical and high rules. Revisit
if a preload budget binds; the fix would be a target option that renders the index without the
rules a preloaded knowledge skill already carries.

## D23 Plugins by technology, layered, with an agnostic testing core

**Decision.** Plugins group skills and agents by technology, not by domain. Technology plugins are
named from the `knowledge.config.json` vocabulary and form layers that depend only downward:
`testing` (technology-agnostic core) ← `typescript` ← `react` ← `nextjs` ← `firebase`, with `design`
(no agents, so no dependencies) under `react` and `nextjs`, and `python` standalone.
- A skill lives in the most general plugin whose stack it needs: Vitest in `typescript`, Storybook in
  `react`, route handler tests in `nextjs`, Playwright in `testing`. A skill counts as
  agnostic only for what it does today, not what a decision plans for it: `builder-factory` is in
  `typescript` because it covers only TypeScript.
- An agent lives in the lowest plugin from which every preload points into its own plugin or down.
  A preload that would point up is dropped (D22) or the agent moves up a layer: `frontend-expert`
  and `library-updater` dropped theirs; `code-reviewer`, `performance-analyzer` and
  `testing-strategist` moved to `nextjs`. Superseded for agents by D33: agents now live in team
  plugins above their stack.
- Plugins that serve any stack (`code-quality`, `git-workflow`, `plugin-dev`, `skill-dev`,
  `knowledge-dev`, `shared-rules`, `product-management`, `ai-tools`, `github`, `writing`) stay grouped
  by purpose.

**Why.** Grouping by domain assumed one stack: `testing` mixed Vitest, Storybook, a Next.js route
tester and a Python knowledge skill, and a Python user had to install all of it. With layers, a new
technology is a new plugin, and installing one pulls in exactly the layers under it. The ban on
mutual plugin dependencies already forces a direction; tying it to the technology stack makes the
direction predictable.

**Rejected.** Dissolving `testing` completely: Playwright would land in `typescript`, which a
Python project would then have to install. Keeping `testing` whole (the old
D20 bullet): it is the plugin a second language breaks first.

**Cost.** Namespaces changed (`testing:unit-tester` is now `typescript:unit-tester`), a breaking
change for anything that names agents with their plugin prefix. The root README carries the
old-to-new table.

## D24 React Testing Library rules stay apart from Storybook rules

**Decision.** Rules for React Testing Library live in `testing/testing-library/react/`, and the
Storybook targets exclude that folder. They reach agents through a separate knowledge skill,
`component-test-rules`, together with `testing/strategy/`, `testing/msw/` and `testing/vitest/`.
The same holds for three other choices taken from the Kent C. Dodds guideline (2026-10-07):

- One long test per user flow, flat files without nested `describe`, and hooks tested through a
  component apply to component tests only. `unit-testing` keeps nested `describe` and `renderHook`,
  and Storybook keeps one `.test()` per behaviour.
- `testing/vitest/` does not reach `unit-testing`, whose `beforeEach` reset stays its convention.
- Percentage coverage targets are gone everywhere: `cover-use-cases-not-lines` replaces them.

Strategy principles sit in `testing/strategy/principles/` rather than `testing/principles/`, because
`storybook-rules` preloads whole and had 32 lines left of its budget.

**Superseded in part 2026-12-27.** The two targets shared 13 notes and stood at 298 and 296 of 300
lines. The principles every UI test follows (`principles/testing/*`) moved to a third knowledge skill,
`ui-test-rules`, loaded together with either of them, and `component-test-rules` went from `compact`
back to `lean`. `typescript/testing-library/**` stays in both: in `ui-test-rules` its
`canvas.queryByRole(...)` example sat apart from the portal rule, and stories asserted a dialog absent
through `canvas`, which always passes (0 of 15 runs before the split, 3 of 15 with the note in the
core, 0 of 15 with it back; `evals/nextjs-agents/agent-ui-tests`, Sonnet). Only `frontend-tester` was
measured, not the developer or the reviewer. Lines after: `ui-test-rules` 93, `storybook-rules` 223,
`component-test-rules` 243.

**Why.** `screen` and `userEvent.setup()` are correct in React Testing Library and wrong in a story, where
`canvas` and the `userEvent` parameter are the rule. Delivered together, the notes contradict each other.

**Rejected.** Dropping the React Testing Library rules because the repo routes component tests to
Storybook: projects that use it would get no guidance, and the strategy and mocking rules apply to them
as well.

## D25 Cross-note checks are a deterministic lint; judgement stays with a reviewer

**Decision.** `lint` reports what `validate` cannot see because it looks across notes: a note no
target receives, two notes whose titles or summaries overlap by 70% or more, a principle that
lists `expects` and has no implementing rule, and a knowledge skill at 90% of its line budget.
`--links` also probes every `sources` URL. Findings are warnings and exit 0; `--strict` fails.
A PostToolUse hook in `plugins/knowledge-dev/hooks/` runs `validate` and `lint` after Claude writes
a file under `knowledge/` and returns only what concerns that note: a contract violation blocks
(exit 2), a lint finding comes back as context.

**Why.** Duplicates, orphans and drift toward a budget are found by comparing text and the target
globs, which a script does in milliseconds, offline and the same way every time, so it can run
after every edit. Word overlap is enough at 100 notes; embeddings would be a second copy of the
knowledge that drifts from the files ([D1](#d1-plain-files-not-rag)). A model is for what overlap
cannot decide: whether two differently worded notes contradict each other, or a fact slipped in
as a decision ([D9](#d9-notes-hold-decisions-not-api-facts)). That is a separate, on-demand
reviewer, not part of the hook.

**Tuned on the repository's own notes.** First run flagged a Python and a TypeScript note about
the same decision as duplicates (the same decision in two languages is a parallel, so notes whose
`languages` do not intersect are skipped), about twenty reporting and testing principles with no rule
(those without `expects` may stand alone), and dozens of titles and summaries within 10% of their limit
(`validate` already fails them over the limit, so warning is noise). What remains is two
knowledge skills near 300 lines.

**Rejected.** Sources checked by default: it needs the network, so a hook and CI would flake.
Lint findings as errors: each is a judgement call, and a check that fails on a judgement call
is disabled. A hook that runs a model on every edit: slow, costly, and it would judge notes
that are still half-written.

**Revisit when** the base outgrows word overlap (hundreds of notes with paraphrased duplicates),
or when a reviewer exists and its findings show which lint checks never catch anything.

## D26 Semantic review is a read-only agent fed by a lexical shortlist

**Decision.** Three layers, cheapest first. (1) Before writing, `new <path> --about "<sentence>"`
and `similar` rank the existing notes by word overlap and list the folder's siblings, so a
duplicate is spotted before it exists. (2) `lint` (D25) stays the offline check after each edit.
(3) After notes are added or changed, `neighbors --changed` builds per note the reading list
(similar, same folder, linked), and one `librarian` agent per note judges what overlap
cannot: a paraphrased duplicate, a contradiction, a fact posing as a decision, placement, and
whether `sources` support the Rule. Reviewers run in parallel, are read-only (no Edit, Write) and
report findings with quoted evidence; the author fixes. This is the on-demand reviewer D25 deferred.

**Why.** The failures that matter (two notes that disagree, a duplicate in other words) are not
visible to word overlap, and cannot be found by reading only the new note. Narrowing 120 notes to a
shortlist keeps each reviewer's context small, so one agent per note scales and runs in parallel.
Lexical shortlisting is still not a second copy of the knowledge that can drift (D1); it is
computed from the files each time. Reviewers cannot edit, so a model never changes a rule on its
own judgement.

**Rejected.** Embeddings (D1, D25). A model call inside the hook: slow, costly, and it would judge
half-written notes. One agent reviewing the whole base: its context fills and findings thin out
(note count grows with every rule). Letting the reviewer fix: a wrong merge silently deletes a rule.

**Cost.** A review is minutes and tokens per note, so it is a step the author runs (and CI cannot),
not a gate. `neighbors` shortlists by overlap, so a paraphrase with no shared words is only found
if the reviewer's own `grep` hits it.

**Revisit when** reviewers' findings show the shortlist misses real neighbours (then widen it or
add stemming), or when a CI-runnable reviewer exists.

## D27 Guides: the long form, beside the one-decision notes

**Decision.** A third note type, the guide, lives in a `guides/` folder (`architecture/python/guides/api-structure`).
It explains a choice that does not fit one decision: the options and their costs, the shapes they
produce (directory trees), and when to move from one to the next. Fixed sections: `## Decision`
(the verdict in a few sentences), `## Options`, `## Layouts` (optional), `## Evolution`. A
guide carries `decides`, a list of the principles and rules it produced, and `validate` fails
a guide with none, a path that does not exist, or a rule that lists `decides`. The verdict lives
twice on purpose: as atomic rules that agents apply and `check` verifies, and as the guide's
Decision. A target says how much of a guide it receives with `guides`, a list of sections:
the default is `["Decision"]`, rendered inline like a rule. Asking for more writes the other sections
to `references/guides/<id>.md`, and the entry names that file. Procedure skills and architecture
agents ask for everything; the `*-rules` knowledge skills keep the default, so their budgets do not move.

**Why.** The notes' one-decision format (D4, D10) is right for rules and wrong for an explanation:
a comparison of four architectures with trees and exit criteria has no "Incorrect" snippet and cannot
be cut into one decision per file without losing the reasoning that connects them. Without a long
form that reasoning ends up in a hand-written reference nobody builds, checks or keeps in step
with the rules. A guide keeps it in `knowledge/`, so it gets the same validation, the same
drift check and the same delivery to several consumers (D3, D12).

**Rejected.** Longer notes with free sections: every consumer would pay for text it does not need,
and `validate` could no longer say what a note is for (D10). A `guides/` folder per skill: the same
reasoning would be written twice. Rendering the whole guide everywhere: it would blow the
300-line budget of a knowledge skill for text that matters only when designing, not when writing a line.
Putting learning material (exercises, reading order) in the guide: D13, the model does not use it;
it stays in whatever document teaches people.

**Cost.** Two places say the verdict (the guide's Decision and the rules), and nothing but the
`librarian` can tell when they drift; `decides` at least makes the pair visible to `neighbors`.
A guide is read whole, so it must stay short enough to be worth it: aim for under 150 lines.
An agent reads the long sections from `references/guides/` of a preloaded skill, which depends on
the unresolved preload question under Open questions; the Decision, inlined, does not.

**Revisit when** guides outnumber the rules they decide (then the rules are too thin), or when two
guides repeat the same options table (then it is a principle).

## D28 Rules files for .claude/rules are a third rendering

**Decision.** A `rules-file` target (2026-11-16) writes one file into
`plugins/shared-rules/skills/sync-rules/rules/`, which `sync-rules` copies into a project's
`.claude/rules/`. The target names `file` and `paths` (globs, written as the file's `paths:`
frontmatter) instead of `skill`, and takes `title`, `intro`, `include`, `exclude`, `where`, `profile`,
`maxLines` and `guides`. It refuses `skill`, `layout`, `inline` and `description`. The file is
self-contained: frontmatter, then the stamp, then every selected note in place, with no index and no
links, and a guide's extra sections follow its Decision instead of going to `references/guides/`. The
budget is `budgets.rulesFileLines` (400). The build owns only the files its targets name, so
hand-written rules (`db-patterns.md`) and the folder's README stay where they are.

**Why.** The TypeScript, React and Next.js conventions lived three times: in `shared-rules`, in
rule-shaped procedure skills, and in agent prompts, and the copies in a project (FormLens) had already
drifted from the source. Agents read the `*-rules` knowledge skills; in-session work and people read
`.claude/rules`. Both now come from the same notes. `sync-rules` hashes whole files, so a rebuilt
file reaches a project as `update`, never as a silent change.

**Rejected.** `sync-rules` reading `knowledge/` itself: an installed plugin cannot see files outside
its own directory (D3). Links into `references/`: a project receives one file, not a skill folder.
Generating the README's table of rules: it also lists hand-written files. The stamp before the
frontmatter: `paths:` is honoured only on the first line.

**Cost.** Any edit to a note a rules file carries shows as `update` in every project that synced
it. A project that needs different rules keeps them in its own files or constitution, not in the
synced copy. The `paths` are fixed at the source, so they are written broadly (`**/app/**`) to
match monorepos.

**Revisit when** projects need their own `paths` for the same rules, or a rules file outgrows its
budget at every profile (then split it by `paths`).

**Retired 2026-12-29.** `shared-rules` is deprecated and its files are frozen, so `targets.json` has no
`rules-file` target any more and `build` does not touch that folder. The kind stays in the script. The
agents no longer skip a skill when a project has the stamped file ([D32](#d32-one-developer-agent-per-language-stack-rules-load-on-demand)):
the copy ages, the skill does not. In a project that still has the files both load, until it deletes them.

## D29 Folders by technology, then concern; a generated map

**Decision.** Folders go from the broadest technology to the narrowest, then name the concern:
`typescript/errors/`, `typescript/logtape/`, `typescript/react/style/`,
`typescript/react/nextjs/server-actions/`, `python/fastapi/api/`, `claude-code/marketplace/`.
Each level holds only what is true at that level: a TypeScript rule lives in `typescript/`, a rule
that needs React in `typescript/react/`, one that needs Next.js in `typescript/react/nextjs/`.
Libraries are folders at the level of the stack they need (`typescript/logtape/`,
`typescript/react/testing-library/`). Decisions that hold in every language live under
`principles/<concern>/`. There is no `javascript/` level until a note applies to JavaScript and
not to TypeScript. Three checks keep it honest:

- `validate` fails a note whose path names a language, framework or library that its `applies`
  does not list.
- `move <from> <to>` moves a note or a folder, rewrites `implements`, `decides`, ids quoted in
  note bodies and the globs in `targets.json`, and refuses to write anything if a target would
  gain or lose a note.
- With `"map": true` in `targets.json`, `build` writes `knowledge/MAP.md`: the folder tree with
  note counts, every target with the size of what it loads, the agents that preload each skill
  (read from `skills:` in `plugins/*/agents/*.md`) and a Mermaid graph of folder → target → agent.
  `check` keeps it current, so an agent preload change without a rebuild fails CI.

**Why.** The unit an agent pays for is the preloaded skill, and a skill is cut by technology
(`nextjs-rules`, `python-rules`), while the old folders were cut by concern
(`errors/typescript/nextjs/`, `logging/typescript/loglayer/`). `nextjs-rules` needed seven globs
across five domains and `python-rules` ten, so neither the folder nor the target showed what a skill
holds. With the technology first, a target is one or two globs and the folder tree reads like the
list of skills. Splitting a large skill by topic, which the 2026-11-30 research recommends
(Synapsidian dossier "How Claude Code agents load knowledge on demand": the preload is the cost, a
`nextjs-developer` starts at about 41k tokens), becomes a glob per concern folder. The map makes the
cost visible: before it, nobody could see that `database-architect` preloads `nextjs-rules`.

**Rejected.** A virtual technology view over the old folders (computed from `applies`): no churn, but
folders and skills would still disagree, and every new target would keep needing many globs. A
`javascript/` root now: no note targets JavaScript alone, and D6 keeps folders only as deep as a note
needs. `layout: per-rule` as part of the same change: D14 measured one file per note at the same
score for about 2.5 times the turns, and the 2026-11-30 runs never opened `references/` at all, so
there is nothing to save yet.

**Cost.** One move of every note: the ids in stamps, `implements` and `decides` change, so every
generated file is rewritten once and every receiving plugin needs a version bump. The note order
inside an impact group follows the new ids. A Next.js note now also lists `react` in `applies`.

**Revisit when** a JavaScript-only note appears (add the language and a `javascript/` level), or a
library spans stacks so often that its folder sits at the wrong level.

## D30 Large knowledge skills split by topic; rare topics load on demand

**Decision.** A knowledge skill that mixes topics an agent needs on different tasks is split by
topic folder. `nextjs-rules` (73 notes, 30 KB) became `nextjs-rules` (routing, architecture, errors),
`nextjs-server-action-rules`, `loglayer-rules` and `env-rules`. An agent preloads only the topics
most of its tasks touch (`nextjs-developer` and `code-reviewer`: the core and server actions;
`nextjs-tester`: the core) and loads the others with the Skill tool, which its `tools` must list.
Its body names each on-demand skill and the trigger for loading it. Small topic skills inline every
`high` rule; the core keeps `inline: critical`. Agents whose job does not match a skill stop
preloading it: `database-architect` no longer preloads `nextjs-rules`, and `frontend-expert`
preloads `typescript-rules`, `react-rules` and `tailwind-css-4` instead of nine skills.

**Why.** The preload is all or nothing per skill and is paid on every run (D15), and the 2026-11-30
runs showed agents work from the inlined rules and the index lines, not from `references/`. So the
lever is which skills are preloaded, not how references are laid out. Startup preload of generated
skills, from `MAP.md`: `nextjs-tester` 70.5 → 56.3 KB, `database-architect` 44.8 → 22.2 KB,
`nextjs-developer` and `code-reviewer` 91.8 → 87.5 KB with all `high` server action rules now inline;
`frontend-expert` drops about 60 KB of procedure skills it used on a minority of tasks.

**Rejected.** Preloading every topic skill: the size would not drop. Leaving everything to the Skill
tool: Vercel's eval found a skill the agent must decide to invoke used in about half the cases (D15),
so the topics most tasks touch stay preloaded.

**Evidence.** Paired `claude plugin eval` runs of `evals/nextjs-agents/` (2026-11-30, Sonnet,
three cases × three runs, `nextjs:nextjs-developer` writing the file) on the commit before the split
and after it: overall score 0.97 → 0.99. Server action 0.92 → 0.96 (`z.coerce` for the limit 1/3 →
2/3, every other check 3/3 in both); env and logging 1.0 in both, so those two cases do not yet tell
the layouts apart. Run cost $1.80 → $1.94: loading a skill on demand adds a turn, so a short task
does not get cheaper; the saving is the smaller start for tasks that do not touch logging or env.
In a smoke run the developer loaded `loglayer-rules` with the Skill tool unprompted. n=3 per case,
so read it as "no regression", not as a gain.

**Changed 2026-12-29** by [D36](#d36-logtape-is-the-logging-standard-env-and-logging-belong-to-typescript): `loglayer-rules`
is `logtape-rules`, and it and `env-rules` are in the `typescript` plugin.

**Added 2026-12-27:** `ui-test-rules`, the topic the two test skills share ([D24](#d24-react-testing-library-rules-stay-apart-from-storybook-rules)).
The tester loaded it in every run that had it (30 of 30).

**Revisit when** the evals show an on-demand skill skipped on tasks that need it (preload it again),
or another knowledge skill passes about 20 KB.

**Superseded in part 2026-12-17** by [D32](#d32-one-developer-agent-per-language-stack-rules-load-on-demand):
`nextjs-developer` and `frontend-expert` are gone; their successor preloads only `typescript-rules`
and loads the Next.js core on demand too.

## D31 An outside source becomes a reviewed guideline first, then notes

**Decision.** `ingest` is a mode of `knowledge-author` (2026-12-05). It reads a source, drafts one
guideline document that the user reviews in plan mode, saves it to `knowledge-sources/<slug>.md`,
then plans the split into notes, which the user reviews in plan mode before anything under
`knowledge/` changes. The guideline is concise but complete, with no line limit. The split plan
names every guideline item once: a new note, a merge, or a drop with its reason (API fact per D9,
already covered). The notes are the source of truth; the saved guideline is a record of the source
at the date it was read, and nothing reads or builds from it.

**Why.** A reader can judge whether the knowledge was understood and complete only while it is one
document; cut into notes, an omission is invisible. Plan mode lets the user comment on single items.
A source holds mechanics and configuration that D9 keeps out of notes, so filtering shows up in the
second review as explicit drops, not as silent loss.

**Rejected.** A separate ingest skill: the same commands and extraction steps, two descriptions
matching the same requests, and more always-on tokens. Saving the document as a guide (D27): its
fixed sections and required `decides` fit a choice, not a summary of a source. Keeping it only in the
plan file: the user wants to open it later. A line limit: a source covering several tools would lose
configuration to meet it.

**Cost.** Two approvals per run. A second copy of the knowledge that no check keeps in step with the
notes (the drift D1 and D3 avoid elsewhere), bounded by treating it as a dated record.

**Revisit when** the saved guidelines are never opened again, or one is mistaken for current rules.

## D32 One developer agent per language; stack rules load on demand

**Decision.** One implementation agent per language: `typescript:typescript-developer` replaces
`react:frontend-expert` and `nextjs:nextjs-developer`, and `python:python-developer` stays. Each
preloads only the rules every change in its language follows (`typescript-rules`; `python-rules`,
`python-project-rules`, `pytest-rules`) and loads the rest with the Skill tool in two passes: the
stack, from the dependencies (`next` → `nextjs:nextjs-rules` and `react:react-rules`; FastAPI →
`python:fastapi-rules`), then the task (server actions, logging, env, stories, test data). Its first
tool call reads `package.json`, and its report opens with **Rules loaded**. Test data rules
(`builder-rules-ts`, `builder-rules`) load only for a test that needs them. A stamped
`.claude/rules` file in the project replaces the skill with the same notes (until 2026-12-29, see
[D28](#d28-rules-files-for-clauderules-are-a-third-rendering)).

**Why.** The two TypeScript agents wrote the same React code, and neither covered scripts, CLIs or
libraries. D23 keeps an agent below every plugin it preloads from, so a single agent in `typescript`
cannot preload React or Next.js rules; loading them is the only way one agent serves every stack
without making a plain TypeScript project install Next.js. Probes on 2026-12-17 (Claude Code 2.1.309)
settled the two delivery questions it depends on: a preloaded skill's `references/` is readable (Open
questions), and a subagent receives a path-scoped `.claude/rules` file when it reads a matching
file, so a project after `sync-rules` would otherwise get the same notes twice.

**Evidence.** `evals/nextjs-agents`, Sonnet, three cases × three runs, each commit in its own worktree:

| | Overall | env | logging | server action | `coerces-the-limit` | `nextjs-rules` loaded |
| --- | --- | --- | --- | --- | --- | --- |
| `nextjs-developer`, all preloaded (HEAD `071c5c6`) | 0.903 | 1.0 | 0.833 | 0.875 | 0/3 | preloaded |
| `typescript-developer`, on demand | 0.954 | 1.0 | 0.944 | 0.917 | 1/3 | 5/9 runs |

No grader scored below its baseline. Without the first-call rule the agent skipped reading the
project and loaded only the topic skill (0/9 runs loaded `nextjs-rules`); with it, 9/9 read
`package.json` and 5/9 loaded the core. Cost per suite fell from $2.15 to about $1.50. n=3 per case:
read it as no regression. The cases grade topic rules only, so a missed `nextjs-rules` costs nothing
here and something in real work.

**Rejected.** Placing the agent in `nextjs` and preloading everything: every TypeScript script pays
about 23k tokens and needs the `nextjs` plugin. Keeping `nextjs-developer` beside a new agent: two
agents for the same React work.

**Revisit when** a case that grades a `nextjs-rules` or `react-rules` decision shows the on-demand
load missing it, or the platform lets an agent preload from a plugin above it.

## D33 Team plugins hold the roles; technology plugins hold knowledge

**Decision.** Agents and the flows that run them live in team plugins on top of their stack:
`frontend-team` (over `nextjs`), `python-team` (over `python`) and `qa-team` (over `testing`).
Technology plugins keep only skills: knowledge and procedures (D2). One agent per role and stack:
architect, developer, tester, reviewer; QA has a functional and a visual agent.
- `frontend-team`: `frontend-architect`, `frontend-developer` (was `typescript:typescript-developer`),
  `frontend-tester` (replaces `typescript:unit-tester`, `react:storybook-tester` and
  `nextjs:nextjs-tester`), `frontend-reviewer` (was `nextjs:code-reviewer`), `performance-analyzer`;
  flows `frontend-team` and `run-frontend-task` (was `nextjs:run-nextjs-task`).
- `python-team`: `python-architect` (was `python-api-architect`), `python-developer`,
  `python-tester`, `python-reviewer`; flows `python-team` (was `python-api-team`) and `run-python-task`.
- `qa-team`: `qa-engineer` (flows against the running app) and `ui-qa-engineer` (look, layout,
  WCAG 2.2 AA). `accessibility-audit` moved from `react` to `testing`, so `qa-team` needs no React.
- Removed: `library-updater` (`code-quality:update-deps` covers one package too), `product-owner`
  (SDD and the team flows split and route work; a subagent cannot call another), and
  `database-architect` (`frontend-architect` loads `firebase-firestore` when the project uses it).
- Each agent preloads only the rules every run applies and loads the rest from a trigger table
  (D32 extended to every role); the developer writes its own tests and never reviews its own work.
  The body follows one contract, kept in `plugin-creator` (`references/components.md`): role and
  boundaries, first step, knowledge, procedure with a budget, hand-off.

**Why.** D23 forced an agent into the lowest plugin it could preload from, so one stack's roles were
spread over four plugins (`typescript`, `react`, `nextjs`, `firebase`) and three agents tested the
same React code at different layers. A team plugin sits above every plugin its agents read from, so
the layering still points down and a Python user still installs no TypeScript. Grouping by team
is grouping by purpose, which D23 already allows for plugins that serve any stack.

**Rejected.** Teams as flow skills inside the technology plugins: the roles stay scattered and an
agent still cannot reach a skill above its plugin. A Firestore agent in `frontend-team`: every
frontend project would install Firestore.

**Cost.** Every agent and both task flows got a new namespace (`nextjs:code-reviewer` is
`frontend-team:frontend-reviewer`): a breaking change for SDD `capabilities.yml` files and anything
else that names an agent. The root README carries the old-to-new table. A TypeScript script with no
React is handled by `frontend-developer`, so such a project installs the whole frontend stack.

**Revisit when** the on-demand load misses a rule a case grades (D32), or a stack gets a second team.

## D34 How to change and review code is its own plugin, preloaded by role

**Decision.** The rules on how to approach a change and how to judge one are principles in
`principles/implementation/` and `principles/review/`, with `principles/conventions/` shared by both
(2026-12-27). `engineering-rules` renders them as `implementation-rules` and `code-review-rules`. Every
developer agent preloads the first and every code reviewer the second; `frontend-team` and `python-team`
depend on the plugin. Both skills set `inline: medium`, so every rule is in the SKILL.md. Report
formats stay in the agent bodies.

The source, two guidelines of the maintainer based on the ponytail plugin, is kept in
`knowledge-sources/`. The notes depart from it on the maintainer's word:
- a bad pattern inside a function or component the change edits is replaced when the result is simpler and
  behaves the same (the source only reported it); one outside is reported with a simpler solution;
- a larger problem or a refactoring is returned as a follow-up, and the team flows carry follow-ups into
  their final report;
- comments are kept few and short, and a reviewer reports superfluous ones.

**Why.** The rules hold in every language, and `python` and `typescript` share no layer below them. A skill
the agent has to choose to load is used about half the time (D15), and `python-reviewer` had no Skill
tool (it got one in D35). Agents work from the SKILL.md rather than from `references/` (D30), hence `inline: medium`.

**Rejected.** Placing them in `code-quality`: a team would install three repository maintenance skills
with them. A copy per language plugin: two skills with one name when both are installed. Preloading
them in testers, architects, QA and `performance-analyzer`: they neither write production code nor
review it.

**Cost.** About 2.5k (reviewer) to 3.4k tokens (developer) more at every start of those agents.
`principles/implementation/keep-comments-to-a-minimum` overlaps
`typescript/documentation/comment-only-a-non-obvious-why`; it adds the length limit and covers Python.

**Revisit when** an eval shows the rules ignored or not worth their tokens, or diffs grow from
improvements nobody asked for.

## D35 Agents are self-contained; a caller extends them through the brief

**Decision.** A team agent names no orchestrator and looks for none of its files. It has a complete
default behaviour and report, and a **brief** section that says what the caller can add (criteria,
files that count as project rules, commands, protected paths, budget, commit instructions, extra
report lines) or narrow. Knowledge of a caller's layout (`specs/`, a constitution, a task list) lives
in the adapter skills `run-frontend-task` and `run-python-task`, which put it into each prompt; what
belongs to a flow (passing hand-offs on, pass numbers, port ranges, round limits) lives in the flows'
`references/`. The body says what the agent does and in what order, and does not restate loaded rules.
`python-reviewer` and `python-tester` load the FastAPI and factory rules from a trigger table, like
the frontend agents, and got the `Skill` tool for it.

**Why.** The agents are used on their own and by more than one framework. SDD paths and an `SDD:` line
in an agent body made it behave differently only there and read as noise everywhere else. Restated
rules had drifted from their notes: a route "maps errors" where `fastapi-rules` leaves that to a
registered handler, "read every `.claude/rules` file" where `implementation-rules` says to open only
those that do not load on their own.

**Rejected.** An optional `SDD:` line in the reviewer: it is the caller's format, and the caller can
ask for it in the brief. Removing SDD from the task flows too: a task id alone would stop working.

**Cost.** A caller that relied on the `SDD: PASS/FAIL/SKIPPED` line, or on an agent finding the
constitution by itself, has to say so in its brief. `python-reviewer` and `python-tester` can now skip
a rule skill they used to have preloaded (D32 measured how often an on-demand load is missed).

**Revisit when** a case that grades a FastAPI rule shows the reviewer missing it, or callers keep
pasting the same text into briefs.

## D36 LogTape is the logging standard; env and logging belong to typescript

**Decision.** TypeScript projects log through LogTape: services, CLIs, workers, Next.js apps, libraries
and, when it logs, the browser. The LogLayer and Pino notes are deleted, not kept beside it. General
logging and env notes live in `typescript/logtape/` and `typescript/t3-env/` and are rendered into the
`typescript` plugin (`logtape-rules`, `env-rules`, `setup-env-and-logging`, `devlogs`). What only Next.js
has (the request id across `proxy.ts`, server and client env files, `NEXT_PUBLIC_`) stays under
`typescript/react/nextjs/` and in `nextjs-rules`. The agents load the two skills by what the task
touches, not by a dependency on `next`.

**Why.** A Node service could not get the env or logging rules without the `nextjs` plugin, though only
three of 21 notes needed Next.js. One library covers a server, a library and a browser: it has no
dependencies, a library that logs through it is silent until the app configures it, and
`AsyncLocalStorage` context puts the request id on lines of modules that know nothing of the request.

**Evidence.** Two migrations (2026-12-29, LogTape 2.4.3), on branches of a Next.js 16 template (LogLayer +
Pino before) and an agent CLI (own JSONL logger before). All project checks passed in both. In the
production build of the template every handler line now carries the request id. That gain comes from
forwarding the header, which the old rules also asked for and the template had missed; what LogTape adds
is that the lines get it without each handler passing it on.
With the old Pino config `accessToken` and a token three levels deep were written; now both are
dropped. The lockfile lost about 300 lines. Per line, with redaction: 9 µs against 5.7 µs; a disabled `debug` call: 88 ns against 432 ns.
What the probes found and the docs do not stress became rules: `redactByField` drops an error's stack,
the default redaction list misses cookies and drops `authMethod`, flattened properties can overwrite
`level`, the level is `warning`.

**Rejected.** LogLayer over Pino: a facade plus a writer plus transports, for one writer that never
changed. Pino alone: the fastest and by far the most used, but its redaction needs every path listed, context is
yours to build, and it is awkward in the browser and in a library. Keeping the LogLayer notes for old
projects: two logging standards in one plugin would both be loaded. The agents follow a project's
existing logger, and `setup-env-and-logging migrate` moves it.

**Cost.** Redacted lines are slower, which matters only at thousands of lines per request. LogTape is
young and mostly one maintainer's work. `LOG_LEVEL=warn` is invalid after a migration.

**Revisit when** LogTape goes a year without a release, a service shows logging in its CPU profile, or
the setup file needs more than redaction and error serialization on top of the library.

## Open questions

Verified neither in the PoC nor in the docs. Settle before relying on them:

- ~~Does a subagent receive a project's path-scoped `.claude/rules` files?~~ Settled 2026-12-17: yes.
  A probe subagent read `src/a.ts` and had the text of a rule whose `paths:` matched it, without
  reading the rule file. D32 makes the developer skip a skill when a stamped file carries its notes.

- ~~Does `skills:` in a plugin agent resolve a skill from another plugin by bare name, or does it need
  `plugin:skill`?~~ Settled 2026-11-16 for plugins loaded together: yes. `nextjs:code-reviewer` named
  `typescript-rules`, `react-rules`, `component-test-rules` and `storybook-rules` from the `typescript`
  and `react` plugins by bare name, and a live run listed their headings.
- ~~Does `skills:` really load a generated knowledge skill in a live session? The A/B simulated the
  preload with an appended system prompt.~~ Settled 2026-11-30: yes. A live `nextjs-developer` run
  had all six preloaded skills in context, about 91k characters, before its first tool call.
- ~~Can an agent that preloads a knowledge skill open the `references/rules.md` its injected SKILL.md
  links to?~~ Settled 2026-12-17: yes. A probe plugin (Claude Code 2.1.309, Haiku) preloaded a skill
  whose only path to a codeword was `references/rules.md`; the injected content carried "Base
  directory for this skill: <absolute path>", and the agent, with `Read` as its only tool, opened
  the file by that path and answered. The medium and low rules are one file away, as D11 assumes.
- ~~Is CSF Next supported by the Vue renderer?~~ Settled 2026-11-05: yes, Storybook's docs show
  `preview.meta` and `meta.story` for Vue single-file components. The Vue note
  `testing/storybook/vue/story-file-setup` implements the principle; no skill receives it until a
  Vue plugin exists. `.test()` on Vue was not checked.
