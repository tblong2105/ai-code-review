# API Review — Mandatory

Review HTTP/API surface changes (controllers, DTOs, pipes, filters,
interceptors, middleware). Report language follows
`.ai-code-review/config/ai-review.yaml`; technical terms in English.

## Check list
1. **Validation** — every body/query DTO uses `class-validator` decorators;
   global `ValidationPipe` with `whitelist: true` (and ideally
   `forbidNonWhitelisted`, `transform`); nested objects use `@ValidateNested`
   + `@Type`. Missing validation on a write endpoint → high.
2. **Contract** — breaking changes to routes, DTO fields, status codes or
   response shape are flagged; versioning used when breaking; Swagger
   decorators (`@ApiProperty`, `@ApiResponse`) updated if the repo uses them.
3. **Errors** — exception filters map errors to a consistent body; no stack
   traces or internal messages leaked to clients; correct status codes
   (400/401/403/404/409/422).
4. **Interceptors / middleware** — order of guards → interceptors → pipes
   respected; serialization (`ClassSerializerInterceptor`, `@Exclude`) hides
   sensitive fields (password, tokens).
5. **Pagination & limits** — list endpoints paginated with bounded `limit`;
   upload size limits set.
6. **Idempotency** — retries on POST/PUT do not create duplicates where the
   business requires idempotency.

## Severity
- critical: sensitive field exposed in responses, unvalidated input reaching
  a dangerous sink.
- high: missing validation on write endpoint, breaking API change unversioned.
- medium: inconsistent error shape, missing pagination.
- low: docs/Swagger drift.

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
