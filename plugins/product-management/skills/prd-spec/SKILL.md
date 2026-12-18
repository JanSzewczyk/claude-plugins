---
name: prd-spec
description: >
  Defines the standard PRD (Product Requirements Document) and TDD (Technical Design Document)
  formats and the rules for mapping document content to specialist agents. Use when writing,
  reviewing, or parsing a PRD/TDD, breaking a feature spec into agent tasks, or handing
  the tasks to the frontend-team, python-team or qa-team agents.
allowed-tools: Read, Write, Edit
---

# PRD Spec Skill

Defines standard document formats for Product Requirements Documents (PRD) and Technical Design Documents (TDD), and provides mapping rules from document content to specialist agents.

---

## Document Formats

### PRD — Product Requirements Document

```markdown
# Feature: [name]

## Overview

[Business goal, 2-3 sentences. Why are we building this?]

## User Stories

- As a [role], I can [action] so that [benefit]
- As a [role], I can [action] so that [benefit]

## Acceptance Criteria

- [ ] Story 1: [specific, testable condition]
- [ ] Story 2: [specific, testable condition]

## Out of Scope

- [What is explicitly NOT included in this feature]
- [Deferred items for future iterations]

## Technical Constraints

- [Auth required: e.g., user must be authenticated]
- [Existing schema: e.g., must use current Firestore collections]
- [Performance: e.g., page load < 2s]
- [Integration: e.g., must work with existing error handling pattern]
```

### TDD — Technical Design Document

````markdown
# Technical Design: [name]

## Architecture

[Which files/folders are involved or need to be created]

- `src/features/[feature]/` — feature module
- `src/components/[component]/` — shared components

## Data Model

[Firestore collections, TypeScript types]

```typescript
type ExampleEntity = {
  id: string;
  // ...fields
};
```
````

## API Contracts

[Server Actions + Route Handler signatures]

```typescript
// Server Action
async function createEntity(input: CreateEntityInput): ActionResponse<Entity>

// Route Handler
GET /api/entities → Array<Entity>
```

## Security

[Auth/authz rules per operation]

- Read: authenticated users only
- Write: owner only

## Error Handling

[How errors are handled per layer]

- Server Actions: return ServiceError with typed code
- UI: display via toast notification
- Validation: Zod schema at action boundary

```

---

## Agent Mapping

Use this table to determine which specialist agent handles each type of task extracted from PRD/TDD:

| Signal in PRD/TDD | Agent |
|---|---|
| Feature structure, folders, server/client split, data model, indexes, migrations | `frontend-team:frontend-architect` |
| UI components, forms, styling, client-side state, Server Actions, Route Handlers, API endpoints, middleware | `frontend-team:frontend-developer` |
| Independent tests from the criteria: unit, component, Storybook stories, E2E | `frontend-team:frontend-tester` |
| Performance, bundle analysis, Core Web Vitals | `frontend-team:performance-analyzer` |
| Code review checkpoint, quality gate | `frontend-team:frontend-reviewer` |
| Flows against the running app | `qa-team:qa-engineer` |
| Look against the design, responsive layout, WCAG 2.2 AA | `qa-team:ui-qa-engineer` |
| Python (FastAPI) services | the `python-team` agents |

To run a whole breakdown, hand it to the `frontend-team` or `python-team` flow; subagents cannot
call each other, so the main session routes the tasks.

### Mapping Examples

**PRD signal → agent:**
- "Users can submit a form with name and email" → `frontend-developer` (form UI and Server Action, as two tasks)
- "Data must persist across sessions" → `frontend-architect` (schema)
- "Must load in under 2 seconds" → `performance-analyzer`
- "All form states must be documented" → `frontend-tester`

**TDD signal → agent:**
- `## Data Model` section with new types → `frontend-architect`
- `## API Contracts` section → `frontend-developer`
- `## Architecture` with new components → `frontend-developer`
- `## Security` rules → `frontend-developer` (middleware/guards)

---

## Task Priority Rules

When building the breakdown table, apply these defaults:

1. **Data model / schema** tasks come first (other tasks depend on types)
2. **Backend (Server Actions / API)** comes after schema
3. **Frontend (UI components)** comes after API contracts are defined
4. **Tests** come after implementation
5. **Code review** is always last

Dependencies should be explicit in the breakdown: `Depends on: #N`.

---

## Breakdown Table Format

When you generate a task breakdown, use this format:

| # | Task | Agent | Depends on | Priority |
|---|---|---|---|---|
| 1 | Define Firestore schema for `[entity]` | `frontend-architect` | — | P0 |
| 2 | Implement Server Action `create[Entity]` | `frontend-developer` | #1 | P0 |
| 3 | Build `[EntityForm]` component | `frontend-developer` | #2 | P1 |
| 4 | Write Storybook stories for `[EntityForm]` | `frontend-tester` | #3 | P1 |
| 5 | Plan test strategy | `frontend-tester` | #3 | P2 |
| 6 | Final code review | `frontend-reviewer` | All | P2 |
```
