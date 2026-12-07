# Security Review — Mandatory (Backend)

Review the changed code for backend security issues. Report language follows
`.ai-code-review/config/ai-review.yaml`; technical terms in English.

## Check list
1. **AuthN** — protected routes covered by a guard (global `APP_GUARD` or
   `@UseGuards`); `@Public()`-style bypass decorators only on truly public
   endpoints; JWT verified with algorithm pinned, expiry checked, secret from
   config; passport strategies validate the user still exists/is active.
2. **AuthZ** — role/permission guards read metadata via `Reflector`; ownership
   checked on resource ids (IDOR); admin endpoints restricted.
3. **Injection** — SQL via raw queries/`query()`/string-built `where`;
   NoSQL operator injection (`$where`, `$ne` from user input); command
   injection (`child_process`); path traversal on file access; SSRF on
   user-controlled URLs.
4. **Input & output** — DTO validation with `whitelist` (mass assignment);
   sensitive fields excluded from responses; file uploads validated
   (type, size, storage path).
5. **Secrets & crypto** — passwords hashed with bcrypt/argon2; no secrets or
   tokens logged; random values via `crypto`, not `Math.random`.
6. **Hardening** — rate limiting (`@nestjs/throttler`) on auth endpoints,
   `helmet`, CORS restricted, CSRF for cookie auth.
7. **Dependencies** — known CVEs in package.json.

## Severity table
| Severity | Examples |
| --- | --- |
| critical | SQL/NoSQL injection, auth bypass, secret leak, plaintext passwords |
| high | IDOR, missing guard on sensitive endpoint, CVE in prod dependency |
| medium | missing rate limit, verbose errors, weak CORS |
| low | outdated dependency without known CVE, missing security headers |

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
