# NestJS Review — Mandatory

Apply when reviewing NestJS code (modules, providers, controllers, DI, lifecycle).
Report language follows `.ai-code-review/config/ai-review.yaml`; technical terms
in English.

## Check list
1. **Modules & DI** — providers registered in the right module and `exports`ed
   only when needed; no circular dependencies (or `forwardRef` justified);
   global modules (`@Global`) used sparingly; constructor injection only.
2. **Provider scope** — `REQUEST`/`TRANSIENT` scope only when required (it
   bubbles up the injection chain and costs performance); no per-request state
   stored in singleton providers.
3. **Controllers** — thin: no business logic or data access; correct HTTP verbs
   and `@HttpCode`; `@Param`/`@Query` parsed with pipes (`ParseIntPipe`,
   `ParseUUIDPipe`); consistent response shape.
4. **Async & errors** — every promise awaited/returned; no swallowed errors;
   throw Nest `HttpException` subclasses (not raw `Error`) for client errors;
   no `res` manipulation that bypasses interceptors unless `passthrough: true`.
5. **Lifecycle** — `onModuleInit`/`onApplicationBootstrap` do not block startup
   with long work; `onModuleDestroy`/`enableShutdownHooks` close connections.
6. **Microservices / events / queues** — message patterns idempotent, retries
   and dead-letter handled, `@OnEvent`/processors catch errors.
7. **Performance** — no blocking sync work in request path, no unbounded
   in-memory caches, pagination on list endpoints.

## Severity
- critical: crashes main flow, data corruption, or leaks data.
- high: wrong behavior on a common endpoint, unhandled rejection, DI bug that
  breaks module bootstrap.
- medium: edge-case bug, wrong scope causing perf issues, missing pagination.
- low: naming, docs, structure.

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
