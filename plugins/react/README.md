# react

React development — the rules and procedures for building modern React 19 user interfaces: the `react-rules` knowledge skill, enabling the React Compiler, Storybook stories with interaction tests in CSF 4, and component test rules. Builds on the **typescript** layer; the **nextjs** layer builds on this one. The agents that load these skills live in [**frontend-team**](../frontend-team/).

## Contents

### Skills

| Skill                    | Invoke with            | Description                                                                                                                              |
| ------------------------ | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **react-rules**          | — (on demand)          | Generated background knowledge: React component and hook rules (namespace import, ternary rendering, keys, no manual memoization under the Compiler, hooks, context and hooks folders, stories) |
| **react-19-compiler**    | `/react-19-compiler`   | Enable and verify the React Compiler, migrate a module off manual memoization, answer "is this useMemo still needed"                    |
| **create-stories**       | `/create-stories`      | Create or update a component's `.stories.tsx` — Storybook check, CSF 4 stories per state, `.test()` interaction tests, mocking            |
| **ui-test-rules**        | — (on demand)          | Generated background knowledge: the rules every UI test follows, loaded with `storybook-rules` or `component-test-rules` |
| **storybook-rules**      | — (on demand)          | Generated background knowledge: the Storybook story and interaction-test rules, loaded by the frontend-team agents when they touch a story |
| **component-test-rules** | — (on demand)          | Generated background knowledge: test strategy and React Testing Library, Vitest and MSW rules, loaded by the frontend-team agents when they touch a component test |

`react-rules`, `ui-test-rules`, `storybook-rules`, `component-test-rules`, the `references/rules.md` file and the `BEGIN:knowledge` block in
`create-stories` are generated from `knowledge/` at the repo root. Edit the notes there and run the
`knowledge-dev` build; never edit the generated files.

## Installation

```bash
/plugin install react@szum-tech
```

This also installs **typescript**, **testing** and **design**.

## Usage

**Frontend work** — install [**frontend-team**](../frontend-team/): its agents detect React in the project and load `react-rules`, `ui-test-rules`, `component-test-rules` and `storybook-rules` from here; `frontend-tester` runs `create-stories` for a component's stories.

**Skills** — invoke directly:

> `/react-19-compiler` — enable and verify the React Compiler, migrate off manual memoization
> `/create-stories` — create or update the stories and interaction tests for a component

`accessibility-audit` moved to [**testing**](../testing/) (D33).

## Tech Stack Compatibility

| Technology | Minimum Version |
| ---------- | --------------- |
| React      | 19+             |
| TypeScript | 5.7+            |
| Storybook  | 11+ (CSF 4)     |

## Troubleshooting

| Problem                                         | Solution                                                                                                              |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Rules don't match project conventions           | Ensure `CLAUDE.md` describes your design system and component layout                                                  |
| The developer agent does not know Server Actions | Server Action patterns live in the **nextjs** plugin — install it in Next.js projects |
| React Compiler guidance assumes a Next.js setup | The patterns apply to any React 19 toolchain; adapt the build config to your bundler                                  |
| `npm run test:storybook` fails                  | Verify Storybook 11+ is installed and `experimentalTestSyntax: true` is set in `.storybook/main.ts`                   |
| `userEvent` interactions don't work             | **Never import `userEvent`** — destructure it from the test function parameter: `async ({ canvas, userEvent }) => {}` |

## Related Plugins

- [**frontend-team**](../frontend-team/) — the agents that load these skills
- [**typescript**](../typescript/) — language layer: Vitest, builder rules
- [**design**](../design/) — Szum-Tech design system, Tailwind CSS v4, component conventions
- [**nextjs**](../nextjs/) — App Router, Server Actions, performance
- [**testing**](../testing/) — Playwright and accessibility audits
