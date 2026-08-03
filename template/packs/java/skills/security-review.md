# Security Review — Mandatory

Review the changed code for security issues. Report language follows
`.ai-code-review/config/ai-review.yaml`; technical terms in English.

## Check list
1. **Injection** — SQL (JdbcTemplate, native query, concatenation), NoSQL, OS
   command, LDAP, XPath. Any user input concatenated into a query → critical.
2. **AuthN/AuthZ** — endpoints without authentication/authorization, missing
   role/permission checks, hardcoded credentials, weak password logic.
3. **IDOR / access control** — object access by id without ownership check.
4. **Data protection** — PII/secret in logs, responses, or URLs; missing encryption
   for sensitive data at rest/in transit; token in URL.
5. **Input validation** — missing validation of length/format/range on user input;
   path traversal; file upload without type/size limits.
6. **Dependencies** — known CVEs in pom.xml/build.gradle (check versions).
7. **Session/token** — token storage, expiry, revocation, CSRF protection.

## Severity table
| Severity | Examples |
| --- | --- |
| critical | SQL injection, auth bypass, secret leak, path traversal with write access |
| high | IDOR, missing auth on sensitive endpoint, CVE in prod dependency, XXE |
| medium | missing input validation, verbose errors leaking internals, weak CSP |
| low | outdated dependency without known CVE, missing security headers |

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
