# Business Review — Mandatory

Review the changed code against the business domain rules it touches. Report
language follows `.ai-code-review/config/ai-review.yaml`; technical terms in English.

## Check list
1. **Domain rules** — the change must not violate known business rules (amounts,
   dates, status, limits, tax/VAT, discounts). When in doubt, flag as an assumption.
2. **Permissions & authorization** — every operation checks the right permission;
   admin-only actions are guarded; per-record ownership (IDOR).
3. **Status transitions** — order/workflow states follow the allowed transitions;
   rejected/cancelled states handled; no double-processing.
4. **Money** — no float for money; rounding rules; currency handling; price/quantity
   calculations verified against the rule.
5. **Business side effects** — external notifications, emails, messages, ledger
   entries: triggered at the right point and exactly once (idempotency).
6. **Multi-tenant / org scope** — data isolation not broken by the change.

## Severity
- critical: breaks a business rule, wrong money, unauthorized data access.
- high: main flow of a feature is wrong for common cases.
- medium: rule handled only for the happy path.

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
