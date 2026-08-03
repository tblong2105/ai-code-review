# Java Code Review — Mandatory

Apply when reviewing Java/Spring code. Report language follows
`.ai-code-review/config/ai-review.yaml` (`reportLanguage`); technical terms in English.

## 1. Correctness
- Null safety: every dereference must be provably non-null or guarded. Flag NPE risks.
- `Optional` used consistently (returned, not passed, not `.get()` without isPresent).
- Resource handling: try-with-resources for streams/connections; close in finally.
- Concurrency: shared state protected; correct visibility; no deadlocks in
  synchronized/transactional code; `ConcurrentModificationException` risks.
- Equals/hashCode/toString consistent when used in collections.

## 2. Exceptions
- Catch the narrowest exception; rethrow with context (cause preserved).
- No empty catches / swallowed exceptions. No `Exception`/`Throwable` catch in business code.
- Custom exceptions extend the right base; error codes/messages meaningful.

## 3. Transactions & data
- `@Transactional` on the right scope (service, not controller); read-only tx for queries.
- No long-running work (HTTP calls, loops) inside a transaction.
- Batch/N+1: flag N+1 queries in loops; suggest batch/joint fetch.
- Pagination and limits on unbounded queries.

## 4. Spring patterns
- DI via constructor; no field injection (especially static).
- Bean scopes correct; no state in singletons.
- Circular dependencies flagged. Profiles used for environment-specific config.
- MVC: controllers thin; validation via annotations; no business logic in controllers.
- Async: `@Async` self-invocation trap; proper executors; error handling.

## 5. Performance
- O(n^2) loops over collections → suggest hash map/set.
- Object/string building in loops → StringBuilder. Regex compiled once.
- Avoid repeated DB calls / remote calls inside loops; cache where appropriate.

## 6. Security (see security-review.md for the full list)
- SQL injection (JPA native query, JdbcTemplate, criteria concatenation).
- IDOR: object access without ownership check. Secrets in code or logs.

## Severity cheat
- critical: data loss, wrong money, security breach, breaks the main feature.
- high: main-flow bug, clear regression, exploitable risk.
- medium: edge case, missing validation, maintainability.
- low: style, naming, docs, missing tests.

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
