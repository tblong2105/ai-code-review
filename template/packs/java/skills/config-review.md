# Config Review — Mandatory

Review configuration and environment changes. Report language follows
`.ai-code-review/config/ai-review.yaml`; technical terms in English.

## Check list
1. **Secrets** — hardcoded passwords/tokens/keys/API keys in any file (code, yml,
   properties, env) → critical. Should be env vars / a secret store.
2. **Profiles** — environment-specific values (dev/uat/prod) not mixed; no prod
   values in dev-only files.
3. **External services** — URLs, ports, timeouts, retries, pool sizes sane; no
   localhost/placeholder left pointing to prod.
4. **Datasource** — connection strings, credentials via env, no disabled validation.
5. **Logging** — no logging of secrets/PII; log levels correct; no unbounded logging.
6. **Build dependencies** — pom.xml/build.gradle: known vulnerable versions (CVE),
   duplicated dependencies, wrong scopes, SNAPSHOT left in prod.
7. **Docker** — no secrets in image, pinned base images, non-root user, .dockerignore.

## Severity
- critical: secret committed / in image.
- high: prod config wrong, vulnerable dependency.
- medium: wrong profile, missing timeout.

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
