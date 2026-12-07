---
name: ai-review
description: "Review the code change on the current branch/PR with the @tabilo/ai-code-review workflow: collect the git diff vs a base branch, route changed files to language review packs, run impact analysis, tests and a coverage gate, then write a structured report to .ai-code-review/out/review-report.md. Use when the user asks to review this branch, review my changes, review this PR, 'review giúp', 'code review', 'ai-review', or types /ai-review."
argument-hint: "[target:<branch>] [scope:<branch|staged|working|commit:a..b>] [report-lang:<en|vi>] [severity:<level>] [pack:<name>]"
---

# AI Code Review

Run the full code-review workflow for the current repository.

## 1. Parse command tokens

The trailing text after `/ai-review` is a list of space-separated `key:value` tokens
(split each token on the FIRST `:`). Supported keys:

- `target:<branch>` — base branch to diff against (default: `develop` or the config `defaultTarget`)
- `source:<branch>` — branch to review (default: current branch / HEAD)
- `scope:<mode>` — `branch` (default) | `staged` | `working` | `commit:<a>..<b>`
- `report-lang:<code>` — `en` | `vi` (default from config, fallback `en`)
- `severity:<level>` — exit-gate override: `critical` | `high` | `medium`
- `pack:<name>` — force a pack (`java`|`react`|`vue`|`angular`|`nestjs`); otherwise auto-detect from changed files

Warn (do not fail) on unknown tokens. Precedence: **token > repo config > built-in default**.

## 2. Verify the repo payload

`.ai-code-review/` must exist in the repo root. If missing, STOP and tell the user:

> Run `npx @tabilo/ai-code-review setup` at the repo root, reload VS Code, then run this again.

> **IMPORTANT — `.ai-code-review/` may be gitignored.** Your default search/read tools skip
> ignored files, so always read anything inside `.ai-code-review/` with
> `includeIgnoredFiles: true` (or read the absolute path). Never report "file not found"
> for an `.ai-code-review/...` path until you have retried with `includeIgnoredFiles: true`.

## 3. Read config and apply overrides

1. Read `.ai-code-review/config/ai-review.yaml` (includeIgnoredFiles: true) to resolve
   `reportLanguage`, `defaultTarget`, `activePacks`.
2. Apply the token overrides from step 1.

## 4. Run the workflow

Read `.ai-code-review/core/workflow.md` (includeIgnoredFiles: true) and follow it exactly:
context → routing → review via pack skills → impact analysis → tests → coverage gate → synthesize.

## 5. Output

- Write the report ONLY inside `.ai-code-review/out/` (e.g. `.ai-code-review/out/review-report.md`).
  Everything else in `.ai-code-review/` (core, packs, config, templates, docs) is READ-ONLY.
- After writing, open the report in the default browser, or run
  `npx @tabilo/ai-code-review open-report --dir <repoRoot>`:
  - Windows: `start "" "<abs path>"`
  - macOS: `open "<abs path>"`
  - Linux: `xdg-open "<abs path>"`
