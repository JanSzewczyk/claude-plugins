---
title: Add an index().on() entry to the pgTable config for each .references() column
summary: .references() creates no index; add index().on(column) in the table's third argument for each foreign key.
impact: high
applies: [typescript, drizzle@<1]
implements: principles/database/index-every-foreign-key-column
sources: [https://orm.drizzle.team/docs/indexes-constraints, https://www.postgresql.org/docs/current/ddl-constraints.html]
---

## Rule

For every column declared with `.references()`, add `index("<table>_<column>_idx").on(t.<column>)` to the table's third argument and generate the migration with it.

## Why

`.references()` emits only the foreign key constraint, so the schema looks complete while lists filtered by the parent and deletes of a parent row scan the whole table.

## Incorrect

```ts
export const projects = pgTable("projects", {
  id: uuid().primaryKey().defaultRandom(),
  contractorId: uuid("contractor_id").notNull().references(() => contractors.id, { onDelete: "cascade" }),
});
```

## Correct

```ts
export const projects = pgTable(
  "projects",
  {
    id: uuid().primaryKey().defaultRandom(),
    contractorId: uuid("contractor_id").notNull().references(() => contractors.id, { onDelete: "cascade" }),
  },
  (t) => [index("projects_contractor_id_idx").on(t.contractorId)],
);
```

## Exceptions

Skip it when a composite `index()` or `unique()` on the table already starts with the foreign key column.
