# Security Review — Mandatory (Web)

Review the changed code for web security issues. Report language follows
`.ai-code-review/config/ai-review.yaml`; technical terms in English.

## Check list
1. **XSS** — `dangerouslySetInnerHTML`, `v-html`, innerHTML with user data,
   href/src from user input (`javascript:`), unescaped interpolation in unsafe
   spots. User data rendered as HTML → critical.
2. **Secrets in client** — API keys/tokens in client bundle, localStorage
   sensitive data, tokens in URL params.
3. **AuthN/AuthZ** — missing token checks on API/service calls, hardcoded
   credentials, route guards missing, admin actions unguarded.
4. **API calls** — SSRF (fetch to user-controlled URLs), missing timeout,
   no input validation before sending, IDOR by id in params.
5. **Injection** — SQL via server endpoints, command injection, template
   injection in client-rendered markdown.
6. **Dependencies** — known CVEs in package.json.

## Severity table
| Severity | Examples |
| --- | --- |
| critical | XSS with user data, secret in client bundle, auth bypass |
| high | IDOR, missing auth on sensitive endpoint, CVE in prod dependency |
| medium | missing input validation, verbose errors, weak CSP |
| low | outdated dependency without known CVE, missing security headers |

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
