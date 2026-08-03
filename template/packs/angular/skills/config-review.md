# Config Review — Mandatory

Review configuration and environment changes. Report language follows
`.ai-code-review/config/ai-review.yaml`; technical terms in English.

## Check list
1. **Secrets** — hardcoded tokens/keys in code or `environment*.ts` committed to
   git, secrets in Docker image → critical.
2. **Environments** — `environment.prod.ts` vs dev: no prod values in dev-only
   files; env vars injected at build/runtime, not baked in.
3. **Dependencies** — package.json: known vulnerable versions (CVE), unnecessary
   deps, dev vs prod deps correct; Angular version supported (not EOL).
4. **Build config** — angular.json: budgets (initial/chunk sizes), optimization
   in prod, source maps in prod, named chunks; tsconfig strict mode off without
   reason.
5. **Lint rules** — eslint config gaps; template lint disabled.
6. **Docker** — no secrets in image, pinned base images, non-root user.

## Severity
- critical: secret committed/exposed.
- high: vulnerable dependency in prod, prod build misconfigured.
- medium: wrong env profile, missing budgets.

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
