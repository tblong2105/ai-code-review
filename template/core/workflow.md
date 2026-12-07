# AI Review Workflow — Mandatory Instructions

> The `/ai-review*` skill instructs the agent to read this file first and follow it
> exactly. It lives inside `.ai-code-review/` so the workflow travels with the repo.
> `.ai-code-review/` may be gitignored — always read it with `includeIgnoredFiles: true`.

## Mandatory workflow (follow in this exact order)

### Step 0 — Collect context

1. Delete previous outputs (fresh start): remove `.ai-code-review/out/review-report.md`
   and `.ai-code-review/out/context.md` if they exist.
2. If `.ai-code-review/out/context.md` is missing or stale, generate it:
   `npx @tabilo/ai-code-review context --target <target> [--source <source>] [--scope <scope>]`
   (`target`/`source`/`scope` come from the slash-command tokens or from
   `.ai-code-review/config/ai-review.yaml`; default `target` is `develop`).
3. Read `.ai-code-review/out/context.md` — this is the ONLY diff source to review.
4. If the user's environment has the GitKraken MCP tools, you may re-fetch the diff
   via MCP (e.g. `git diff origin/develop...HEAD`) and cross-check it against
   context.md. DO NOT review if the two sources do not match — re-run the context
   command first.

### Step 1 — Routing / classification

- Active packs come from `.ai-code-review/config/ai-review.yaml` (`activePacks`)
  or from a forced `pack:` token.
- For each changed file, match the routing globs of the active pack
  (`.ai-code-review/packs/<pack>/pack.yaml` → `routing`) to review areas.
- A file matching multiple areas (e.g. a payment service) must be reviewed for ALL
  matching areas.
- Review in the priority order declared in `pack.yaml` → `priority`
  (e.g. java: business > security > logic > java > config).

### Step 2 — Review code using the pack skills

- Before reviewing an area, read its skill in `.ai-code-review/packs/<pack>/skills/`
  (e.g. `security-review.md`) and apply it.
- Every finding MUST have: severity, `file:line` quoted exactly from context.md,
  finding, suggestion, solution, tests.

### Step 3 — Impact analysis (mandatory)

- Check `context.md` → "CodeGraph index: yes/no | GitNexus index: yes/no".
- If GitNexus is available: refresh the index and use its impact tools
  (`mcp_gitnexus_detect_changes`, `mcp_gitnexus_impact` with depth 1, then 2/3 for
  hot paths) — see `.ai-code-review/core/impact-analysis.md`.
- If CodeGraph is available: `codegraph explore "<changed symbol>"`.
- Otherwise fall back to manual grep — see `core/impact-analysis.md`.
- Always report which index was used; if none, list it in Limitations.

### Step 4 — Check / generate unit tests

1. If changed code has no test → generate tests per the pack's
   `unit-test-generation.md` skill (JUnit 5 + Mockito for java, Vitest/Jest for
   frontend packs, Jest + `@nestjs/testing` for nestjs).
2. Run the pack's test command (`pack.yaml` → `test.command`), e.g.
   `mvn -q test`, `npx vitest run`, `npx jest`.
3. Record the outcome in the report (pass/fail, counts). Do NOT fake results.

### Step 5 — Coverage gate (pack-defined tool)

1. Run the pack's coverage command (`pack.yaml` → `coverage.command`), e.g.
   `mvn test jacoco:report`, `npx vitest run --coverage`.
2. Read the coverage report (`pack.yaml` → `coverage.reportPath`) and verify the
   changed classes/files meet the `c0`/`c1` thresholds declared in `pack.yaml`.
3. Below threshold → add a finding with the exact % quoted and suggest the missing
   tests.
4. If coverage cannot be run → state it in Limitations; NEVER invent numbers.

### Step 6 — Synthesize results

- Read `.ai-code-review/core/synthesizer.md` and `.ai-code-review/core/report-template.md`.
- Write the final report to `.ai-code-review/out/review-report.md` (overwrite).
- Also fill in `.ai-code-review/core/pr-comment.md` for the PR comment.
- **Language:** follow `.ai-code-review/config/ai-review.yaml` → `reportLanguage`
  (`en` | `vi`). Keep technical terms in English: file/class/method names, paths,
  CLI commands, severity labels (critical/high/medium/low), C0/C1, JaCoCo,
  GitNexus, CodeGraph, NPE...

## Guardrails (must comply)

1. **Never hallucinate.** Every finding must be traceable to a concrete line in
   context.md. If you are not sure, say so instead of inventing.
2. **Use the repo context.** Read the relevant source files around each finding
   (imports, callers, tests) before writing it.
3. **Merge findings.** Findings with the same root cause are ONE finding.
4. **Severity.** Use the definitions in `.ai-code-review/config/ai-review.yaml`
   (critical/high/medium/low comment block).
5. **Exit gate.** `>=1 critical OR >=2 high` → verdict **"Request changes"**;
   only medium/low → **"Approve with comments"**; none → **"Approve"**.
6. **Large diff.** More than 30 files or 1500 LOC → review in priority order,
   note the truncation in Limitations, and still cover every critical/high risk.
7. **Never edit the package.** `.ai-code-review/` (core, packs, config, templates,
   docs) is READ-ONLY. Reports go ONLY in `.ai-code-review/out/`.
8. **Report honestly.** Broken build, missing dependency, skipped coverage — all
   go in Limitations/Test Results with the real command output.
