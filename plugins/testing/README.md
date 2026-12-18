# testing

Technology-agnostic testing core — Playwright browser automation, accessibility-tree DOM test generation and WCAG 2.2 AA accessibility audits. Everything here works whatever language or framework the project uses; technology-specific testing lives in the technology's plugin (Vitest and `mimicry-js` builders in **typescript**, Storybook in **react**, API route tests in **nextjs**). The QA agents that use these skills live in [**qa-team**](../qa-team/).

## Contents

### Skills

| Skill                   | Invoke with            | Description                                                                                                                          |
| ----------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| **playwright-cli**      | `/playwright-cli`      | Browser automation — web testing, screenshots, form filling, request mocking, tracing, video recording                               |
| **true-dom-tester**     | `/true-dom-tester`     | Accessibility-tree-based Playwright test generation — semantic locators, faster/cheaper than screenshots, optional Firecrawl          |
| **accessibility-audit** | `/accessibility-audit` | WCAG 2.2 AA audit of a page or component: axe scans through Playwright (and the Storybook a11y addon when there are stories) plus a manual keyboard, focus, label, contrast and screen reader check |

## Installation

```bash
/plugin install testing@szum-tech
```

The **typescript**, **react**, **nextjs** and **qa-team** plugins depend on this one and install it automatically.

## Usage

> `/playwright-cli` — browser automation commands and patterns
> `/true-dom-tester` — generate and run DOM-snapshot-based browser tests for a page
> `/accessibility-audit` — "check the checkout page for accessibility problems"

## Troubleshooting

| Problem                              | Solution                                                                                       |
| ------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Playwright tests timeout             | Increase timeout in config or check that the dev server is running before tests                |

## Related Plugins

- [**qa-team**](../qa-team/) — `qa-engineer` and `ui-qa-engineer` agents
- [**typescript**](../typescript/) — Vitest unit tests, `mimicry-js` builders, coverage gaps
- [**react**](../react/) — Storybook stories and interaction tests
- [**nextjs**](../nextjs/) — API route tests
- [**frontend-team**](../frontend-team/) — `frontend-tester` agent
- [**python**](../python/) — `factory_boy` rules for Python tests
