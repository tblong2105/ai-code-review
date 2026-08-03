# Code Review Report

> **Report output language: follow `.ai-code-review/config/ai-review.yaml` →
> `reportLanguage` (`en` | `vi`).** This template is written in English for
> maintenance; the generated report MUST use the configured language. Keep only
> mandatory items in English: file names, class/method names, paths, CLI commands,
> severity labels (critical/high/medium/low), technical terms (C0/C1, JaCoCo,
> GitNexus, CodeGraph, NPE...).

## Summary
- Branch: {{branch}}
- Base branch: {{baseBranch}}
- Changed files: {{changedFiles}}
- Diff size: {{addedLines}} added / {{removedLines}} removed
- Review scope: {{scope}}
- **Verdict: {{verdict}}** (Approve / Approve with comments / Request changes)

## Findings

> Each finding is a separate block, sorted by severity (critical → low).
> Severity follows the definitions in `.ai-code-review/config/ai-review.yaml`.
> Each `file:line` must be quoted exactly from `.ai-code-review/out/context.md`.

### 🔴 critical — `{{file:line}}`
- **Area:** {{area}}
- **Finding:** {{finding}}
- **Suggestion:** {{suggestion}}
- **Solution:** {{solution}}
- **Tests:** {{tests}}

### 🟠 high — `{{file:line}}`
- **Area:** {{area}}
- **Finding:** {{finding}}
- **Suggestion:** {{suggestion}}
- **Solution:** {{solution}}
- **Tests:** {{tests}}

### 🟡 medium — `{{file:line}}`
- **Area:** {{area}}
- **Finding:** {{finding}}
- **Suggestion:** {{suggestion}}
- **Solution:** {{solution}}
- **Tests:** {{tests}}

### 🔵 low — `{{file:line}}`
- **Area:** {{area}}
- **Finding:** {{finding}}
- **Suggestion:** {{suggestion}}
- **Solution:** {{solution}}
- **Tests:** {{tests}}

## Impact Assessment
- Index used: GitNexus (yes/no) / CodeGraph (yes/no) / manual grep
- Changed symbols: {{changedSymbols}}
- Affected processes: {{affectedProcesses}} (depth d=1/2/3)
- Risk level: {{riskLevel}} (LOW/MEDIUM/HIGH/CRITICAL)
- Callers to check: {{callersToCheck}}

## Test Results
- Test files changed/added: {{testFiles}}
- New branches covered: {{newBranchCoverage}}
- Test outcome: {{testOutcome}} (e.g. 5/5 PASS — `mvn test -Dtest=...`)
- Pending tests: {{pendingTests}}

## Coverage Results — C0/C1 threshold per pack.yaml
- Tool: {{coverageTool}} (e.g. JaCoCo for java, Istanbul for frontend)
- Report path: {{coverageReportPath}} (e.g. `target/site/jacoco/index.html`)
- Changed classes/files in the diff:

| Class | C0 (line) | C1 (branch) | Status |
| --- | --- | --- | --- |
| {{className}} | {{c0}}% | {{c1}}% | {{pass/fail}} |

- Below threshold: {{coverageGaps}} (exact missed lines/branches, taken from the report)
- Action: {{coverageAction}} (test cases to add)

## Limitations
- {{limitation1}} (e.g. no GitNexus/CodeGraph index → impact based on manual grep)
- {{limitation2}} (e.g. build failed due to missing dependency)
- {{limitation3}} (e.g. coverage could not be run → not verified)

## Next Actions
- {{nextAction1}}
- {{nextAction2}}

## Review Metadata
- Skills applied: {{skillsApplied}}
- Routing decisions: {{routingDecisions}}
- Assumptions: {{assumptions}}
