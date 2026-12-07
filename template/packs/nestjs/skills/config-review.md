# Config Review — Mandatory

Review configuration and environment changes. Report language follows
`.ai-code-review/config/ai-review.yaml`; technical terms in English.

## Check list
1. **Secrets** — hardcoded tokens/keys/DB passwords in code, `.env` committed to
   git, secrets baked into the Docker image → critical.
2. **ConfigModule** — config read through `ConfigService` (not scattered
   `process.env`); env schema validated at startup (`validationSchema` with Joi
   or `validate` with class-validator); sane defaults only for non-secrets.
3. **Bootstrap (`main.ts`)** — global `ValidationPipe`, CORS origin list (not
   `*` with credentials), `helmet`, `enableShutdownHooks`, trusted proxy, body
   size limits; Swagger not exposed publicly in prod.
4. **Dependencies** — package.json: known vulnerable versions (CVE), all
   `@nestjs/*` packages on the same major, dev vs prod deps correct, Node
   version supported.
5. **Build config** — `nest-cli.json`/tsconfig: `strict` off without reason,
   assets copied, `sourceMap` in prod images intentional.
6. **Docker** — multi-stage build, `npm ci --omit=dev`, pinned base image,
   non-root user, healthcheck.

## Severity
- critical: secret committed/exposed.
- high: vulnerable dependency in prod, prod bootstrap misconfigured (no
  validation, open CORS with credentials).
- medium: missing env validation, wrong profile.

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
