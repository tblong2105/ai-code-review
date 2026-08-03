---
name: ai-review-java
description: "Run the @tabilo/ai-code-review workflow forced on the JAVA pack: collect the git diff vs a base branch, route changed files (Spring/Java code, services, business logic, config, security), run impact analysis, unit tests and the JaCoCo C0/C1 coverage gate, then write a structured report. Use when the user asks to review Java/Spring code, review a Java change, 'review Java', or types /ai-review-java."
argument-hint: "[target:<branch>] [scope:<branch|staged|working|commit:a..b>] [report-lang:<en|vi>] [severity:<level>]"
---

# AI Code Review — Java

Same workflow as `/ai-review`, with the pack FORCED to `java`.

## 1. Parse command tokens

The trailing text after `/ai-review-java` is a list of space-separated `key:value` tokens
(split each token on the FIRST `:`). Supported keys:

- `target:<branch>` — base branch to diff against (default: `develop` or the config `defaultTarget`)
- `source:<branch>` — branch to review (default: current branch / HEAD)
- `scope:<mode>` — `branch` (default) | `staged` | `working` | `commit:<a>..<b>`
- `report-lang:<code>` — `en` | `vi` (default from config, fallback `en`)
- `severity:<level>` — exit-gate override: `critical` | `high` | `medium`

Warn (do not fail) on unknown tokens. Precedence: **token > repo config > built-in default**.

## 2. Verify the repo payload

`.ai-code-review/` must exist in the repo root. If missing, STOP and tell the user:

> Run `npx @tabilo/ai-code-review setup` at the repo root, reload VS Code, then run this again.

> **IMPORTANT — `.ai-code-review/` may be gitignored.** Always read anything inside
> `.ai-code-review/` with `includeIgnoredFiles: true` (or read the absolute path).
> Never report "file not found" until you have retried with `includeIgnoredFiles: true`.

## 3. Read config and apply overrides

1. Read `.ai-code-review/config/ai-review.yaml` (includeIgnoredFiles: true) to resolve
   `reportLanguage`, `defaultTarget`, `activePacks`.
2. Apply the token overrides from step 1.

## 4. Run the workflow with the java pack

Read `.ai-code-review/core/workflow.md` (includeIgnoredFiles: true) and follow it exactly.
The active pack is `java` — read its config at
`.ai-code-review/packs/java/pack.yaml` and its skills under `.ai-code-review/packs/java/skills/`.

## 5. Output

- Write the report ONLY inside `.ai-code-review/out/` (e.g. `.ai-code-review/out/review-report.md`).
  Everything else in `.ai-code-review/` is READ-ONLY.
- After writing, open the report in the default browser, or run
  `npx @tabilo/ai-code-review open-report --dir <repoRoot>`:
  - Windows: `start "" "<abs path>"` | macOS: `open "<abs path>"` | Linux: `xdg-open "<abs path>"`
