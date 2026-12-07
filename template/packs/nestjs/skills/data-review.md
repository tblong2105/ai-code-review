# Data Review — Mandatory

Review persistence changes (entities, repositories, schemas, migrations;
TypeORM / Prisma / Mongoose / Sequelize). Report language follows
`.ai-code-review/config/ai-review.yaml`; technical terms in English.

## Check list
1. **Transactions** — multi-write operations wrapped in a transaction
   (`DataSource.transaction`, `QueryRunner`, `prisma.$transaction`, Mongoose
   session); rollback on error; no external calls inside long transactions.
2. **Queries** — no N+1 (use relations/joins/`include`); selected columns
   limited; indexes exist for new filters/sorts; raw queries parameterized.
3. **Migrations** — every entity/schema change has a migration; migrations are
   reversible and safe on large tables (no blocking full rewrites without
   note); `synchronize: true` never enabled outside local dev → critical.
4. **Entities / schemas** — nullable/default values match the DTO; cascade
   options intentional; soft-delete handled in queries; unique constraints
   enforced at DB level, not only in code.
5. **Concurrency** — optimistic locking (`@VersionColumn`) or atomic updates for
   counters/balances; race conditions on check-then-write.
6. **Connections** — pool size configured; connections released
   (`queryRunner.release()` in `finally`).

## Severity
- critical: data loss/corruption, `synchronize: true` in prod, wrong money.
- high: missing transaction on multi-write, migration missing for schema change,
  race condition on a hot path.
- medium: N+1 on a list endpoint, missing index.
- low: naming, minor query optimisation.

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
