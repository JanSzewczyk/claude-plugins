# firebase

Firebase Firestore database patterns and safe data migrations for TypeScript apps. The frontend-team agents (`frontend-architect`, `frontend-developer`, `frontend-reviewer`) load `firebase-firestore` when the project depends on `firebase` or `firebase-admin`.

## Contents

### Skills

| Skill                  | Invoke with           | Description                                                                                     |
| ---------------------- | --------------------- | ----------------------------------------------------------------------------------------------- |
| **firebase-firestore** | `/firebase-firestore` | Firestore query patterns, type lifecycle, Firestore error codes mapped onto ServiceError, config, seeding |
| **db-migration**       | `/db-migration`       | Migration scripts — lazy, batch, dual-write strategies, rollback plans                          |

## Installation

```bash
/plugin install firebase@szum-tech
```

This also installs **nextjs** and **typescript**, whose rules these skills build on.

## Usage

**Design a data model** — "Use frontend-architect to design the data model for a multi-tenant SaaS app" ([**frontend-team**](../frontend-team/); `database-architect` was removed in D33).

**Invoke skills directly:**

> `/firebase-firestore` — Firestore patterns, type lifecycle, error handling
> `/db-migration` — Generate migration scripts for schema changes

## Prerequisites

These skills document patterns for specific technologies. Install them in your project first:

| Skill              | Requires         |
| ------------------ | ---------------- |
| firebase-firestore | `firebase-admin` |
| db-migration       | `firebase-admin` |

Skills work as reference documentation even before installing the dependencies — useful for planning and architecture decisions.

## Troubleshooting

| Problem                                    | Solution                                                                                                                                   |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Firebase Admin SDK not initializing        | Check `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` in `.env.local`. Handle newlines: `key.replace(/\\n/g, "\n")` |
| `categorizeServiceError` returns "unknown" | Verify you're catching `FirebaseError` (from `firebase-admin`). See error code reference in `errors.md`                                    |
| Migration script processes 0 documents     | Verify collection name and field names in `shouldSkip()`. Run with `--dry-run` first                                                       |
| Type lifecycle confusing                   | Start with `types.md` in firebase-firestore — it has a visual diagram of Base / Firestore / App / CreateDTO / UpdateDTO                    |

## Related Plugins

- [**frontend-team**](../frontend-team/) — the agents that load these skills
- [**nextjs**](../nextjs/) — Server Actions and error handling patterns used with database operations
