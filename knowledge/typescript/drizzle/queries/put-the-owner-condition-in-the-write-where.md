---
title: Put the owner condition in the WHERE of every update and delete
summary: Write with and(eq(id), eq(ownerId)) and treat zero rows as not found, instead of reading, comparing, then writing by id.
impact: high
applies: [typescript, drizzle@<1]
implements: principles/database/make-a-check-then-write-rule-hold-inside-the-database
sources: [https://orm.drizzle.team/docs/update, https://orm.drizzle.team/docs/delete, https://www.postgresql.org/docs/current/transaction-iso.html]
---

## Rule

Give every update and delete of a row that belongs to an owner `.where(and(eq(table.id, id), eq(table.ownerId, ownerId)))` and `.returning()`, and return not found when no row comes back. A read-and-compare before it may stay for a clearer message, never as the guard.

## Why

A write by `id` alone trusts every caller to have checked the owner, so one service that skips the check, or a row that changes between the check and the write, lets a user change another owner's data; with no RLS on the server's connection, the `WHERE` is the only guard.

## Incorrect

```ts
const [, project] = await getProjectById({ id });
if (project?.contractorId !== contractorId) return [ServiceError.notFound("Project"), null];
return updateProjectById({ id, data }); // .where(eq(projects.id, id))
```

## Correct

```ts
export async function updateProject({ id, contractorId, data, tx = db }: UpdateProjectInput) {
  try {
    const [row] = await tx.update(projects).set(data)
      .where(and(eq(projects.id, id), eq(projects.contractorId, contractorId)))
      .returning();
    return row ? [null, row] : [ServiceError.notFound("Project"), null];
  } catch (error) {
    return [categorizeServiceError(error, "Project"), null];
  }
}
```
