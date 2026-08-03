# Config Review — Mandatory

Review configuration and environment changes. Report language follows
`.ai-code-review/config/ai-review.yaml`; technical terms in English.

## Check list
1. **Secrets** — hardcoded tokens/keys in code, env files committed to git,
   `.env` in Docker image → critical.
2. **Client-exposed env** — `NEXT_PUBLIC_*`/`VITE_*` vars are public: no secrets
   there; no server-only values pushed to the client bundle.
3. **Dependencies** — package.json: known vulnerable versions (CVE), unnecessary
   deps, dev vs prod deps correct, pinned vs floating versions for stability.
4. **Build config** — vite/next/webpack: source maps in prod, minification,
   tree-shaking, bundle budgets; tsconfig strict mode off without reason.
5. **Lint rules** — eslint config gaps that let real bugs through (no-unused,
   exhaustive-deps off).
6. **Docker** — no secrets in image, pinned base images, non-root user.

## Severity
- critical: secret committed/exposed.
- high: vulnerable dependency in prod, prod build misconfigured.
- medium: wrong env profile, missing budgets.

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
