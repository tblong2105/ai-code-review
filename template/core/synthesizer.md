# Review Synthesizer — Mandatory

Read this before writing `.ai-code-review/out/review-report.md`.

## 1. Merge and dedupe

- Group findings by root cause. Same bug pattern in 3 places → 1 finding that
  lists all locations.
- If two findings are the same severity and same area, keep the one with the
  clearest evidence; mention the duplicate locations inside it.
- Do NOT merge findings of different severity.

## 2. Sort

- Sort findings by severity: critical → high → medium → low.
- Within a severity, sort by risk to the user (business/security first), then by
  file path.

## 3. Verify before writing

- Every `file:line` must exist verbatim in `.ai-code-review/out/context.md`.
- Every finding has all 5 parts: **Area**, **Finding**, **Suggestion**,
  **Solution**, **Tests**.
- No finding references code that was not in the diff (context.md).

## 4. Exit gate

- `>=1 critical` OR `>=2 high` → verdict **"Request changes"**
- otherwise, any medium/low → **"Approve with comments"**
- otherwise → **"Approve"**

## 5. Language

- Follow `.ai-code-review/config/ai-review.yaml` → `reportLanguage` (`en` | `vi`).
- Technical terms stay in English (file/class/method names, paths, CLI commands,
  severity labels, C0/C1, JaCoCo, GitNexus, CodeGraph).

## 6. Structure

Follow `.ai-code-review/core/report-template.md` exactly. Fill every section —
write "N/A" or explain in Limitations when data is unavailable. Never leave a
section empty without a reason.
